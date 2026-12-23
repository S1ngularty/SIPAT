from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Iterable, Mapping


# ============================================================
# CONFIGURATION
# ============================================================

CROP_IDENTITIES: tuple[str, ...] = (
    "Chili",
    "Potato",
    "Tomato",
    "Eggplant",
)

EVIDENCE_TYPES: tuple[str, ...] = (
    "leaf",
    "fruit",
)

UNKNOWN_CROP = "unknown"


@dataclass(frozen=True)
class CropClassConfig:
    crop: str
    evidence_type: str


# Central mapping from YOLO crop class names to crop identity and
# evidence category. Leaf and fruit classes of the same species share
# a crop identity but are accumulated separately.
CROP_CLASS_GROUPS: dict[str, CropClassConfig] = {
    "Chili Leaf": CropClassConfig("Chili", "leaf"),
    "Potato Leaf": CropClassConfig("Potato", "leaf"),
    "Tomato Leaf": CropClassConfig("Tomato", "leaf"),
    "Eggplant Leaf": CropClassConfig("Eggplant", "leaf"),
    "Chili Fruit": CropClassConfig("Chili", "fruit"),
    "Eggplant Fruit": CropClassConfig("Eggplant", "fruit"),
    "Potato Fruit": CropClassConfig("Potato", "fruit"),
    "Tomato Fruit": CropClassConfig("Tomato", "fruit"),
}

# Tolerate legacy detector labels without changing the canonical mapping.
_CROP_CLASS_ALIASES: dict[str, str] = {
    "chili leaves": "chili leaf",
    "chili leaf": "chili leaf",
    "eggplant leaves": "eggplant leaf",
    "potato leaves": "potato leaf",
    "tomato leaves": "tomato leaf",
}


def _normalize_class_name(label: str) -> str:
    return " ".join(
        label.strip()
        .lower()
        .replace("_", " ")
        .replace("-", " ")
        .split()
    )


_NORMALIZED_CROP_CLASS_GROUPS: dict[str, CropClassConfig] = {
    _normalize_class_name(label): config
    for label, config in CROP_CLASS_GROUPS.items()
}


def get_crop_class_config(label: str) -> CropClassConfig | None:
    """Resolve a detector class label to its crop identity and evidence type."""

    if not isinstance(label, str):
        return None

    normalized = _normalize_class_name(label)

    normalized = _CROP_CLASS_ALIASES.get(normalized, normalized)

    return _NORMALIZED_CROP_CLASS_GROUPS.get(normalized)


LEAF_THRESHOLDS = {
    "min_frames": 5,
    "min_presence_ratio": 0.15,
    "min_average_confidence": 0.70,
    "min_temporal_span": 1.0,
}

FRUIT_THRESHOLDS = {
    "min_frames": 3,
    "min_presence_ratio": 0.10,
    "min_average_confidence": 0.75,
    "min_temporal_span": 0.5,
}

# Keep the individual constants configurable and easy to tune after
# evaluating real recorded videos.
MIN_LEAF_FRAMES = LEAF_THRESHOLDS["min_frames"]
MIN_LEAF_PRESENCE_RATIO = LEAF_THRESHOLDS["min_presence_ratio"]
MIN_LEAF_AVERAGE_CONFIDENCE = LEAF_THRESHOLDS["min_average_confidence"]
MIN_LEAF_TEMPORAL_SPAN = LEAF_THRESHOLDS["min_temporal_span"]

MIN_FRUIT_FRAMES = FRUIT_THRESHOLDS["min_frames"]
MIN_FRUIT_PRESENCE_RATIO = FRUIT_THRESHOLDS["min_presence_ratio"]
MIN_FRUIT_AVERAGE_CONFIDENCE = FRUIT_THRESHOLDS[
    "min_average_confidence"
]
MIN_FRUIT_TEMPORAL_SPAN = FRUIT_THRESHOLDS["min_temporal_span"]


@dataclass(frozen=True)
class EvidenceThresholds:
    min_frames: int
    min_presence_ratio: float
    min_average_confidence: float
    min_temporal_span: float


LEAF_VALIDATION_THRESHOLDS = EvidenceThresholds(
    min_frames=MIN_LEAF_FRAMES,
    min_presence_ratio=MIN_LEAF_PRESENCE_RATIO,
    min_average_confidence=MIN_LEAF_AVERAGE_CONFIDENCE,
    min_temporal_span=MIN_LEAF_TEMPORAL_SPAN,
)

FRUIT_VALIDATION_THRESHOLDS = EvidenceThresholds(
    min_frames=MIN_FRUIT_FRAMES,
    min_presence_ratio=MIN_FRUIT_PRESENCE_RATIO,
    min_average_confidence=MIN_FRUIT_AVERAGE_CONFIDENCE,
    min_temporal_span=MIN_FRUIT_TEMPORAL_SPAN,
)


# ============================================================
# EVIDENCE DATA
# ============================================================

@dataclass(frozen=True)
class CropFrameEvidence:
    frame_index: int
    timestamp: float
    crop: str
    detection_class: str
    evidence_type: str
    confidence: float
    bbox: tuple[int, int, int, int] | None = None


@dataclass(frozen=True)
class EvidenceMetrics:
    positive_frames: int
    presence_ratio: float
    average_confidence: float
    temporal_span: float
    validated: bool

    def to_dict(self) -> dict[str, Any]:
        return {
            "positive_frames": self.positive_frames,
            "presence_ratio": round(self.presence_ratio, 4),
            "average_confidence": round(
                self.average_confidence,
                4,
            ),
            "temporal_span": round(self.temporal_span, 2),
            "validated": self.validated,
        }


@dataclass(frozen=True)
class CropValidationResult:
    crop: str
    leaf: EvidenceMetrics
    fruit: EvidenceMetrics

    @property
    def exists(self) -> bool:
        return self.leaf.validated or self.fruit.validated

    def to_dict(self) -> dict[str, Any]:
        return {
            "leaf": self.leaf.to_dict(),
            "fruit": self.fruit.to_dict(),
            "exists": self.exists,
        }


@dataclass(frozen=True)
class CropValidationReport:
    total_sampled_frames: int
    crops: dict[str, CropValidationResult]

    @property
    def validated_crops(self) -> set[str]:
        return {
            crop
            for crop, result in self.crops.items()
            if result.exists
        }

    def to_dict(self) -> dict[str, dict[str, Any]]:
        return {
            crop: result.to_dict()
            for crop, result in self.crops.items()
        }


# ============================================================
# ACCUMULATION
# ============================================================

class CropPresenceAccumulator:
    """Accumulates video-level crop evidence across sampled frames.

    Evidence is keyed by frame index for each crop identity and evidence
    type. Multiple detections of the same crop/evidence type within one
    frame count as a single positive frame; the highest-confidence
    detection is retained for that frame.
    """

    def __init__(self) -> None:
        self.total_sampled_frames = 0
        self.crop_presence: dict[
            str,
            dict[str, dict[int, CropFrameEvidence]],
        ] = {
            crop: {
                evidence_type: {}
                for evidence_type in EVIDENCE_TYPES
            }
            for crop in CROP_IDENTITIES
        }

    def record_sampled_frame(
        self,
        frame_index: int,
        timestamp: float,
        crop_detections: Iterable[Mapping[str, Any]] = (),
    ) -> None:
        """Register a sampled frame and all crop detections within it."""

        self.total_sampled_frames += 1

        self.record_crop_detections(
            frame_index,
            timestamp,
            crop_detections,
        )

    def record_crop_detections(
        self,
        frame_index: int,
        timestamp: float,
        crop_detections: Iterable[Mapping[str, Any]],
    ) -> None:
        for detection in crop_detections:
            self.add_detection(
                frame_index=frame_index,
                timestamp=timestamp,
                detection_class=detection.get("label"),
                confidence=detection.get("confidence"),
                bbox=detection.get("bbox"),
            )

    def add_detection(
        self,
        frame_index: int,
        timestamp: float,
        detection_class: str | None,
        confidence: float | int | None,
        bbox: tuple[int, int, int, int] | None = None,
    ) -> None:
        if detection_class is None or confidence is None:
            return

        config = get_crop_class_config(detection_class)

        if config is None:
            return

        confidence_value = float(confidence)

        bucket = self.crop_presence[config.crop][
            config.evidence_type
        ]

        existing = bucket.get(frame_index)

        # The same frame contributes at most one observation per
        # crop identity and evidence type.
        if (
            existing is not None
            and existing.confidence >= confidence_value
        ):
            return

        bucket[frame_index] = CropFrameEvidence(
            frame_index=frame_index,
            timestamp=float(timestamp),
            crop=config.crop,
            detection_class=detection_class,
            evidence_type=config.evidence_type,
            confidence=confidence_value,
            bbox=bbox,
        )


# ============================================================
# VALIDATION
# ============================================================

class CropExistenceValidator:
    """Validates crop existence from accumulated video-level evidence."""

    def __init__(
        self,
        leaf_thresholds: EvidenceThresholds = LEAF_VALIDATION_THRESHOLDS,
        fruit_thresholds: EvidenceThresholds = FRUIT_VALIDATION_THRESHOLDS,
    ) -> None:
        self.leaf_thresholds = leaf_thresholds
        self.fruit_thresholds = fruit_thresholds

    def validate(
        self,
        accumulator: CropPresenceAccumulator,
    ) -> CropValidationReport:
        total_frames = accumulator.total_sampled_frames
        crop_results: dict[str, CropValidationResult] = {}

        for crop in CROP_IDENTITIES:
            leaf_metrics = self._evaluate_evidence(
                accumulator.crop_presence[crop]["leaf"],
                total_frames,
                self.leaf_thresholds,
            )
            fruit_metrics = self._evaluate_evidence(
                accumulator.crop_presence[crop]["fruit"],
                total_frames,
                self.fruit_thresholds,
            )

            crop_results[crop] = CropValidationResult(
                crop=crop,
                leaf=leaf_metrics,
                fruit=fruit_metrics,
            )

        return CropValidationReport(
            total_sampled_frames=total_frames,
            crops=crop_results,
        )

    def _evaluate_evidence(
        self,
        evidence: Mapping[int, CropFrameEvidence],
        total_sampled_frames: int,
        thresholds: EvidenceThresholds,
    ) -> EvidenceMetrics:
        positive_frames = len(evidence)

        if positive_frames == 0:
            return EvidenceMetrics(
                positive_frames=0,
                presence_ratio=0.0,
                average_confidence=0.0,
                temporal_span=0.0,
                validated=False,
            )

        presence_ratio = (
            positive_frames / total_sampled_frames
            if total_sampled_frames > 0
            else 0.0
        )

        # Average the single highest-confidence observation retained
        # per positive frame, not every bounding box.
        average_confidence = sum(
            item.confidence for item in evidence.values()
        ) / positive_frames

        timestamps = [
            item.timestamp for item in evidence.values()
        ]
        temporal_span = max(timestamps) - min(timestamps)

        # Gaps between detections are tolerated; validation relies on
        # aggregate presence, confidence, and temporal span rather than
        # contiguous frame-by-frame detection.
        validated = (
            positive_frames >= thresholds.min_frames
            and presence_ratio >= thresholds.min_presence_ratio
            and average_confidence
            >= thresholds.min_average_confidence
            and temporal_span >= thresholds.min_temporal_span
        )

        return EvidenceMetrics(
            positive_frames=positive_frames,
            presence_ratio=presence_ratio,
            average_confidence=average_confidence,
            temporal_span=temporal_span,
            validated=validated,
        )


# ============================================================
# CROP ASSOCIATION RESOLUTION
# ============================================================

def resolve_crop_label(
    detected_crop: str | None,
    validated_crops: set[str],
) -> str:
    """Resolve a detection's crop label using video-validated crops."""

    if (
        detected_crop is not None
        and detected_crop in validated_crops
    ):
        return detected_crop

    if len(validated_crops) == 1:
        return next(iter(validated_crops))

    return UNKNOWN_CROP
