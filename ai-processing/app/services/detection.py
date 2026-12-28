from __future__ import annotations
from integrations.storage.r2 import R2Storage
from pathlib import PurePosixPath

import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import cv2
import requests

from models.ai import AIModels
from services.crop_validation import (
    CropExistenceValidator,
    CropPresenceAccumulator,
    get_crop_class_config,
    resolve_crop_label,
)


# ============================================================
# CONFIGURATION
# ============================================================

SAMPLE_FPS = 20

# Rough amount of evidence required before reporting.
PERSISTENCE_SECONDS = 1.0

# Observations expected per second at the sampling rate above.
MIN_OBSERVATIONS = 10

# How many sampled frames a track can disappear before
# we consider the object gone.
MAX_MISSED_FRAMES = 5

CROP_CONFIDENCE = 0.70

DISEASE_CONFIDENCE = 0.50

# Minimum percentage of the disease bounding box that
# should overlap the crop bounding box.
CROP_OVERLAP_THRESHOLD = 0.10


# ============================================================
# TRACK STATE
# ============================================================

@dataclass
class TrackState:

    track_id: int

    condition: str

    first_seen: float

    last_seen: float

    observations: int = 0

    best_confidence: float = 0.0

    missed_frames: int = 0

    best_frame: object | None = None
    best_bbox: tuple[int, int, int, int] | None = None
    best_crop_bbox: tuple[int, int, int, int] | None = None


    # Crop predictions observed while this disease track
    # was alive.
    crop_votes: dict[str, int] = field(
        default_factory=dict
    )

    crop_confidences: dict[str, float] = field(
        default_factory=dict
    )


# ============================================================
# SERVICE
# ============================================================

class DetectionService:

    def __init__(
        self
    ):
        
        self.models = AIModels(
                "app/models/crop_identification/v4.pt",
                "app/models/pest_disease_identification/v5.pt"
            )
        
        self.storage = R2Storage()



    # ========================================================
    # PUBLIC
    # ========================================================

    async def process_video(
        self,
        video_url: str,
        storage_key:str
    ) -> dict:

        video_path = await self._download_video(
            video_url
        )

        try:

            return self._process_video(
                video_path,
                storage_key
                )

        finally:

            self._delete_file(
                video_path
            )

    # ========================================================
    # VIDEO
    # ========================================================

    def _process_video(
        self,
        video_path: str,
        storage_key:str,
    ) -> dict:

        capture = cv2.VideoCapture(
            video_path
        )

        if not capture.isOpened():
            raise RuntimeError(
                "Unable to open video"
            )

        fps = capture.get(
            cv2.CAP_PROP_FPS
        )

        if fps <= 0:
            fps = 30.0

        total_frames = int(
            capture.get(
                cv2.CAP_PROP_FRAME_COUNT
            )
        )

        duration = (
            total_frames / fps
            if total_frames > 0
            else 0
        )

        sample_interval = max(
            1,
            round(fps / SAMPLE_FPS)
        )

        tracks: dict[int, TrackState] = {}

        completed_results = []

        crop_evidence = CropPresenceAccumulator()

        frame_index = 0

        while True:

            success, frame = capture.read()

            if not success:
                break

            if frame_index % sample_interval != 0:

                frame_index += 1

                continue

            timestamp = frame_index / fps

            active_track_ids = set()

            # ------------------------------------------------
            # Disease/Pest tracking
            # ------------------------------------------------

            disease_results = (
                self.models.disease_model.track(
                    frame,
                    persist=True,
                    tracker="bytetrack.yaml",
                    conf=DISEASE_CONFIDENCE,
                    verbose=False,
                )
            )

            # ------------------------------------------------
            # Crop detection
            #
            # We don't necessarily need crop tracking here.
            # We only need to know what crop is associated
            # with the current disease detection.
            # ------------------------------------------------

            crop_results = (
                self.models.crop_model.predict(
                    frame,
                    conf=CROP_CONFIDENCE,
                    verbose=False,
                )
            )

            crop_detections = (
                self._parse_crop_results(
                    crop_results
                )
            )

            # Crop evidence is accumulated independently of disease
            # tracking so existence validation never depends on whether
            # a pest/disease track survives persistence rules.
            crop_evidence.record_sampled_frame(
                frame_index,
                timestamp,
                crop_detections,
            )

            # ------------------------------------------------
            # Process disease tracks
            # ------------------------------------------------

            detections = (
                self._parse_disease_tracks(
                    disease_results
                )
            )

            for detection in detections:

                track_id = detection["track_id"]

                active_track_ids.add(
                    track_id
                )

                crop = (
                    self._find_crop_for_detection(
                        detection["bbox"],
                        crop_detections,
                    )
                )

                if track_id not in tracks:

                    tracks[track_id] = TrackState(
                        track_id=track_id,
                        condition=detection["label"],
                        first_seen=timestamp,
                        last_seen=timestamp,
                    )

                track = tracks[track_id]

                track.last_seen = timestamp

                track.missed_frames = 0

                track.observations += 1

                # Provisional spatial crop association is recorded for
                # every observation, not only when a new best disease
                # detection is found.
                if crop is not None:

                    crop_identity = crop["crop"]

                    track.crop_votes[
                        crop_identity
                    ] = (
                        track.crop_votes.get(
                            crop_identity,
                            0,
                        )
                        + 1
                    )

                    track.crop_confidences[
                        crop_identity
                    ] = max(
                        track.crop_confidences.get(
                            crop_identity,
                            0.0,
                        ),
                        crop["confidence"],
                    )

                if detection["confidence"] > track.best_confidence:

                    track.best_confidence = detection["confidence"]

                    track.best_frame = frame.copy()

                    track.best_bbox = detection["bbox"]

                    track.best_crop_bbox = (
                        crop["bbox"]
                        if crop is not None
                        else None
                    )

            # ------------------------------------------------
            # Handle tracks that weren't detected this frame
            # ------------------------------------------------

            finished_track_ids = []

            for track_id, track in tracks.items():

                if track_id in active_track_ids:

                    continue

                track.missed_frames += 1

                if (
                    track.missed_frames
                    > MAX_MISSED_FRAMES
                ):

                    result = (
                        self._finalize_track(
                            track,
                            storage_key
                        )
                    )

                    if result is not None:

                        completed_results.append(
                            result
                        )

                    finished_track_ids.append(
                        track_id
                    )

            for track_id in finished_track_ids:

                del tracks[track_id]

            frame_index += 1

        capture.release()

        # ----------------------------------------------------
        # Finalize tracks still alive at end of video.
        # ----------------------------------------------------

        for track in tracks.values():

            result = self._finalize_track(
                track,
               storage_key
            )

            if result is not None:

                completed_results.append(
                    result
                )

        # ----------------------------------------------------
        # Validate crop existence using the whole recording,
        # then resolve every finalized track's crop label.
        # ----------------------------------------------------

        crop_validation = CropExistenceValidator().validate(
            crop_evidence
        )

        validated_crops = crop_validation.validated_crops

        for result in completed_results:

            result["crop"] = resolve_crop_label(
                result["crop"],
                validated_crops,
            )

        return {
            "success": True,
            "video_duration": round(
                duration,
                2,
            ),
            "validated_crops": sorted(
                validated_crops
            ),
            "crop_validation": crop_validation.to_dict(),
            "results": completed_results,
        }

    # ========================================================
    # DISEASE TRACK PARSING
    # ========================================================

    def _parse_disease_tracks(
        self,
        results,
    ) -> list[dict]:

        detections = []

        for result in results:

            if result.boxes is None:
                continue

            if result.boxes.id is None:
                continue

            track_ids = (
                result.boxes.id.int().cpu().tolist()
            )

            boxes = (
                result.boxes.xyxy.cpu().tolist()
            )

            confidences = (
                result.boxes.conf.cpu().tolist()
            )

            class_ids = (
                result.boxes.cls.int().cpu().tolist()
            )

            for (
                track_id,
                bbox,
                confidence,
                class_id,
            ) in zip(
                track_ids,
                boxes,
                confidences,
                class_ids,
            ):

                label = (
                    self.models
                    .disease_model
                    .names[class_id]
                )

                detections.append({
                    "track_id": track_id,

                    "label": label,

                    "confidence": float(
                        confidence
                    ),

                    "bbox": tuple(
                        map(
                            int,
                            bbox,
                        )
                    ),
                })

        return detections

    # ========================================================
    # CROP PARSING
    # ========================================================

    def _parse_crop_results(
        self,
        results,
    ) -> list[dict]:

        detections = []

        for result in results:

            if result.boxes is None:
                continue

            boxes = (
                result.boxes.xyxy.cpu().tolist()
            )

            confidences = (
                result.boxes.conf.cpu().tolist()
            )

            class_ids = (
                result.boxes.cls.int().cpu().tolist()
            )

            for (
                bbox,
                confidence,
                class_id,
            ) in zip(
                boxes,
                confidences,
                class_ids,
            ):

                label = (
                    self.models
                    .crop_model
                    .names[class_id]
                )

                crop_config = get_crop_class_config(label)

                if crop_config is None:
                    continue

                detections.append({
                    "label": label,

                    "crop": crop_config.crop,

                    "evidence_type": crop_config.evidence_type,

                    "confidence": float(
                        confidence
                    ),

                    "bbox": tuple(
                        map(
                            int,
                            bbox,
                        )
                    ),
                })

        return detections

    # ========================================================
    # CROP ASSOCIATION
    # ========================================================

    def _find_crop_for_detection(
        self,
        disease_bbox,
        crop_detections,
    ) -> dict | None:

        best_crop = None

        best_overlap = 0.0

        for crop in crop_detections:

            overlap = (
                self._intersection_over_disease_area(
                    disease_bbox,
                    crop["bbox"],
                )
            )

            if overlap > best_overlap:

                best_overlap = overlap

                best_crop = crop

        if (
            best_crop is None
            or best_overlap < CROP_OVERLAP_THRESHOLD
        ):

            return None

        return best_crop

    # ========================================================
    # FINALIZE TRACK
    # ========================================================

    def _finalize_track(
        self,
        track: TrackState,
        storage_key:str
    ) -> dict | None:

        duration = (
            track.last_seen
            - track.first_seen
        )

        # ----------------------------------------------------
        # Persistence requirement
        # ----------------------------------------------------

        if (
            duration < PERSISTENCE_SECONDS
            and track.observations < MIN_OBSERVATIONS
        ):

            return None

        # ----------------------------------------------------
        # Determine crop
        # ----------------------------------------------------

        crop_label = self._get_best_crop(
            track
        )
        video_path = PurePosixPath(storage_key)

        evidence_key = self._create_and_upload_evidence(track,video_path.parent)
      
        return {
            "track_id": track.track_id,

            # Provisional crop identity from spatial association.
            # Resolved against video-level validated crops later.
            "crop": crop_label,

            "condition": track.condition,

            "confidence": round(
                track.best_confidence,
                4,
            ),

            "duration": round(
                duration,
                2,
            ),

            "observations": (
                track.observations
            ),
            
            "evidence_key": evidence_key,
        }

    def _create_and_upload_evidence(
            self,
            track: TrackState,
           evidence_prefix:str
        ) -> str | None:

        if (
            track.best_frame is None
            or track.best_bbox is None
            ):
                return None

        frame = track.best_frame

        evidence_bbox = (
            track.best_crop_bbox
            if track.best_crop_bbox is not None
            else track.best_bbox
        )

        x1, y1, x2, y2 = evidence_bbox

        height, width = frame.shape[:2]

        # --------------------------------------------------------
        # Add padding around the detection.
        # --------------------------------------------------------

        padding_x = int(
            (x2 - x1) * 0.25
        )

        padding_y = int(
            (y2 - y1) * 0.25
        )

        x1 = max(
            0,
            x1 - padding_x,
        )

        y1 = max(
            0,
            y1 - padding_y,
        )

        x2 = min(
            width,
            x2 + padding_x,
        )

        y2 = min(
            height,
            y2 + padding_y,
        )

        cropped = frame[
            y1:y2,
            x1:x2,
        ]

        if cropped.size == 0:
            return None

        # --------------------------------------------------------
        # Create temporary JPG.
        # --------------------------------------------------------

        temporary_file = tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".jpg",
        )

        temporary_path = temporary_file.name

        temporary_file.close()

        try:

            success = cv2.imwrite(
                temporary_path,
                cropped,
            )

            if not success:
                raise RuntimeError(
                    "Failed to create evidence image"
                )

            # ----------------------------------------------------
            # R2 object key
            # ----------------------------------------------------

            object_key = (
                f"{str(evidence_prefix) + "/evidence/"}"
                f"track-{track.track_id}.jpg"
            )

            # ----------------------------------------------------
            # Upload to R2
            # ----------------------------------------------------

            return self.storage.upload_file(
                file_path=temporary_path,
                object_key=object_key,
                content_type="image/jpeg",
            )

        finally:

            Path(
                temporary_path
            ).unlink(
                missing_ok=True
            )

    # ========================================================
    # BEST CROP
    # ========================================================

    def _get_best_crop(
        self,
        track: TrackState,
    ) -> str | None:

        if not track.crop_votes:
            return None

        return max(
            track.crop_votes,
            key=track.crop_votes.get,
        )

    # ========================================================
    # INTERSECTION
    # ========================================================

    def _intersection_over_disease_area(
        self,
        disease_bbox,
        crop_bbox,
    ) -> float:

        dx1, dy1, dx2, dy2 = disease_bbox

        cx1, cy1, cx2, cy2 = crop_bbox

        x1 = max(dx1, cx1)

        y1 = max(dy1, cy1)

        x2 = min(dx2, cx2)

        y2 = min(dy2, cy2)

        width = max(
            0,
            x2 - x1,
        )

        height = max(
            0,
            y2 - y1,
        )

        intersection_area = (
            width * height
        )

        disease_area = (
            max(0, dx2 - dx1)
            * max(0, dy2 - dy1)
        )

        if disease_area <= 0:
            return 0.0

        return (
            intersection_area
            / disease_area
        )

    # ========================================================
    # DOWNLOAD
    # ========================================================

    async def _download_video(
        self,
        video_url: str,
    ) -> str:

        response = requests.get(
            video_url,
            stream=True,
            timeout=60,
        )

        response.raise_for_status()

        temporary_file = tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".mp4",
        )

        try:

            for chunk in response.iter_content(
                chunk_size=1024 * 1024
            ):

                if chunk:
                    temporary_file.write(
                        chunk
                    )

            temporary_file.close()

            return temporary_file.name

        except Exception:

            temporary_file.close()

            Path(
                temporary_file.name
            ).unlink(
                missing_ok=True
            )

            raise

    # ========================================================
    # DELETE TEMP VIDEO
    # ========================================================

    def _delete_file(
        self,
        file_path: str,
    ):

        Path(
            file_path
        ).unlink(
            missing_ok=True
        )