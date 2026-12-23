from __future__ import annotations

import sys
import unittest
from pathlib import Path


APP_DIR = Path(__file__).resolve().parents[1] / "app"

if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

from services.crop_validation import (  # noqa: E402
    CROP_CLASS_GROUPS,
    CROP_IDENTITIES,
    CropExistenceValidator,
    CropPresenceAccumulator,
    get_crop_class_config,
    resolve_crop_label,
)


def accumulate(
    total_frames: int,
    detections_by_frame: dict[int, list[dict]],
    fps: float = 10.0,
) -> CropPresenceAccumulator:
    accumulator = CropPresenceAccumulator()

    for frame_index in range(total_frames):
        accumulator.record_sampled_frame(
            frame_index,
            frame_index / fps,
            detections_by_frame.get(frame_index, []),
        )

    return accumulator


def detection(
    label: str,
    confidence: float = 0.85,
) -> dict:
    return {
        "label": label,
        "confidence": confidence,
        "bbox": (10, 10, 90, 90),
    }


class CropClassGroupingTests(unittest.TestCase):
    def test_all_eight_yolo_classes_map_to_four_crop_identities(self) -> None:
        self.assertEqual(
            set(CROP_IDENTITIES),
            {"Chili", "Potato", "Tomato", "Eggplant"},
        )
        self.assertEqual(len(CROP_CLASS_GROUPS), 8)

        expected = {
            "Chili Leaf": ("Chili", "leaf"),
            "Potato Leaf": ("Potato", "leaf"),
            "Tomato Leaf": ("Tomato", "leaf"),
            "Eggplant Leaf": ("Eggplant", "leaf"),
            "Chili Fruit": ("Chili", "fruit"),
            "Eggplant Fruit": ("Eggplant", "fruit"),
            "Potato Fruit": ("Potato", "fruit"),
            "Tomato Fruit": ("Tomato", "fruit"),
        }

        for label, (crop, evidence_type) in expected.items():
            config = get_crop_class_config(label)
            self.assertIsNotNone(config)
            self.assertEqual(config.crop, crop)
            self.assertEqual(config.evidence_type, evidence_type)

    def test_unknown_class_is_ignored(self) -> None:
        self.assertIsNone(get_crop_class_config("Unknown Crop Leaf"))


class CropExistenceValidatorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.validator = CropExistenceValidator()

    def test_valid_leaf_supported_crop(self) -> None:
        accumulator = accumulate(
            20,
            {
                frame: [detection("Chili Leaf", 0.85)]
                for frame in (0, 5, 10, 15, 19)
            },
        )

        report = self.validator.validate(accumulator)
        chili = report.crops["Chili"]

        self.assertTrue(chili.leaf.validated)
        self.assertFalse(chili.fruit.validated)
        self.assertTrue(chili.exists)
        self.assertEqual(chili.leaf.positive_frames, 5)
        self.assertGreaterEqual(chili.leaf.temporal_span, 1.0)
        self.assertAlmostEqual(
            chili.leaf.average_confidence,
            0.85,
        )
        self.assertEqual(report.validated_crops, {"Chili"})

    def test_valid_fruit_supported_crop_without_leaf_detection(self) -> None:
        accumulator = accumulate(
            20,
            {
                frame: [detection("Tomato Fruit", 0.80)]
                for frame in (0, 3, 6)
            },
        )

        report = self.validator.validate(accumulator)
        tomato = report.crops["Tomato"]

        self.assertFalse(tomato.leaf.validated)
        self.assertTrue(tomato.fruit.validated)
        self.assertTrue(tomato.exists)
        self.assertEqual(tomato.fruit.positive_frames, 3)
        self.assertGreaterEqual(tomato.fruit.temporal_span, 0.5)
        self.assertEqual(report.validated_crops, {"Tomato"})

    def test_insufficient_presence_ratio_fails_validation(self) -> None:
        # Five frames over a 100-frame video gives 5% presence,
        # below the 15% leaf threshold.
        accumulator = accumulate(
            100,
            {
                frame: [detection("Potato Leaf", 0.90)]
                for frame in (0, 20, 40, 60, 80)
            },
        )

        report = self.validator.validate(accumulator)
        potato = report.crops["Potato"]

        self.assertEqual(potato.leaf.positive_frames, 5)
        self.assertEqual(potato.leaf.presence_ratio, 0.05)
        self.assertGreaterEqual(potato.leaf.temporal_span, 1.0)
        self.assertFalse(potato.leaf.validated)
        self.assertFalse(potato.exists)

    def test_insufficient_average_confidence_fails_validation(self) -> None:
        accumulator = accumulate(
            20,
            {
                frame: [detection("Eggplant Leaf", 0.65)]
                for frame in (0, 5, 10, 15, 19)
            },
        )

        report = self.validator.validate(accumulator)
        eggplant = report.crops["Eggplant"]

        self.assertEqual(eggplant.leaf.positive_frames, 5)
        self.assertAlmostEqual(
            eggplant.leaf.average_confidence,
            0.65,
        )
        self.assertFalse(eggplant.leaf.validated)
        self.assertFalse(eggplant.exists)

    def test_duplicate_detections_in_one_frame_count_once_with_max_confidence(
        self,
    ) -> None:
        accumulator = accumulate(
            5,
            {
                0: [
                    detection("Chili Leaf", 0.75),
                    detection("Chili Leaf", 0.95),
                    detection("Chili Leaf", 0.80),
                    detection("Chili Fruit", 0.82),
                ],
            },
        )

        report = self.validator.validate(accumulator)
        chili = report.crops["Chili"]

        self.assertEqual(chili.leaf.positive_frames, 1)
        self.assertEqual(chili.fruit.positive_frames, 1)
        self.assertAlmostEqual(
            chili.leaf.average_confidence,
            0.95,
        )
        self.assertAlmostEqual(
            chili.fruit.average_confidence,
            0.82,
        )

    def test_separate_calls_for_same_frame_do_not_duplicate_evidence(
        self,
    ) -> None:
        accumulator = CropPresenceAccumulator()
        accumulator.record_sampled_frame(0, 0.0, [])
        accumulator.add_detection(0, 0.0, "Chili Leaf", 0.70)
        accumulator.add_detection(0, 0.0, "Chili Leaf", 0.90)
        accumulator.add_detection(0, 0.0, "Chili Leaf", 0.80)

        report = self.validator.validate(accumulator)
        chili = report.crops["Chili"]

        self.assertEqual(chili.leaf.positive_frames, 1)
        self.assertAlmostEqual(
            chili.leaf.average_confidence,
            0.90,
        )

    def test_multiple_crops_can_be_validated_simultaneously(self) -> None:
        detections_by_frame: dict[int, list[dict]] = {}
        for frame in (0, 5, 10, 15, 19):
            detections_by_frame[frame] = [
                detection("Chili Leaf", 0.85),
                detection("Tomato Leaf", 0.88),
            ]
        for frame in (0, 3, 6):
            detections_by_frame.setdefault(frame, []).append(
                detection("Potato Fruit", 0.80)
            )

        accumulator = accumulate(20, detections_by_frame)
        report = self.validator.validate(accumulator)

        self.assertEqual(
            report.validated_crops,
            {"Chili", "Tomato", "Potato"},
        )

    def test_short_video_with_few_frames_fails_validation(self) -> None:
        accumulator = accumulate(
            2,
            {
                0: [detection("Chili Leaf", 0.95)],
                1: [detection("Chili Leaf", 0.95)],
            },
        )

        report = self.validator.validate(accumulator)
        chili = report.crops["Chili"]

        self.assertEqual(chili.leaf.positive_frames, 2)
        self.assertFalse(chili.leaf.validated)
        self.assertFalse(chili.exists)
        self.assertEqual(report.validated_crops, set())

    def test_no_crop_detections_produces_empty_validated_set(self) -> None:
        accumulator = accumulate(10, {})
        report = self.validator.validate(accumulator)

        self.assertEqual(report.validated_crops, set())

        for crop in CROP_IDENTITIES:
            result = report.crops[crop]
            self.assertFalse(result.exists)
            self.assertEqual(result.leaf.positive_frames, 0)
            self.assertEqual(result.fruit.positive_frames, 0)
            self.assertEqual(result.leaf.presence_ratio, 0.0)
            self.assertEqual(result.leaf.average_confidence, 0.0)
            self.assertEqual(result.leaf.temporal_span, 0.0)

    def test_temporary_detection_gaps_are_tolerated(self) -> None:
        # Positive frames are non-contiguous but still meet aggregate
        # requirements.
        accumulator = accumulate(
            20,
            {
                frame: [detection("Tomato Leaf", 0.84)]
                for frame in (0, 6, 10, 16, 19)
            },
        )

        report = self.validator.validate(accumulator)
        tomato = report.crops["Tomato"]

        self.assertTrue(tomato.leaf.validated)
        self.assertTrue(tomato.exists)


class ResolveCropLabelTests(unittest.TestCase):
    def test_original_association_validated_is_preserved(self) -> None:
        self.assertEqual(
            resolve_crop_label("Chili", {"Chili", "Tomato"}),
            "Chili",
        )
        self.assertEqual(
            resolve_crop_label("Tomato", {"Chili", "Tomato"}),
            "Tomato",
        )

    def test_invalid_association_replaced_when_exactly_one_crop_validated(
        self,
    ) -> None:
        self.assertEqual(
            resolve_crop_label("Potato", {"Chili"}),
            "Chili",
        )
        self.assertEqual(
            resolve_crop_label("Tomato", {"Chili"}),
            "Chili",
        )
        self.assertEqual(
            resolve_crop_label(None, {"Chili"}),
            "Chili",
        )

    def test_invalid_association_marked_unknown_when_multiple_crops_validated(
        self,
    ) -> None:
        self.assertEqual(
            resolve_crop_label("Potato", {"Chili", "Tomato"}),
            "unknown",
        )
        self.assertEqual(
            resolve_crop_label(None, {"Chili", "Tomato"}),
            "unknown",
        )

    def test_no_validated_crops_resolves_unknown(self) -> None:
        self.assertEqual(
            resolve_crop_label("Chili", set()),
            "unknown",
        )
        self.assertEqual(
            resolve_crop_label(None, set()),
            "unknown",
        )

    def test_expected_resolution_table(self) -> None:
        cases = [
            ("Potato", {"Chili"}, "Chili"),
            ("Tomato", {"Chili"}, "Chili"),
            ("Chili", {"Chili", "Tomato"}, "Chili"),
            ("Potato", {"Chili", "Tomato"}, "unknown"),
            ("Tomato", {"Chili", "Tomato"}, "Tomato"),
            ("Chili", set(), "unknown"),
        ]

        for detected_crop, validated_crops, expected in cases:
            with self.subTest(
                detected_crop=detected_crop,
                validated_crops=validated_crops,
            ):
                self.assertEqual(
                    resolve_crop_label(
                        detected_crop,
                        validated_crops,
                    ),
                    expected,
                )


if __name__ == "__main__":
    unittest.main()
