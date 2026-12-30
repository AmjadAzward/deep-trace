# Benign transformations

Use Research lab → robustness on a labeled image or pre-cropped face test set. Choose one transform. The worker evaluates the original inputs and derived copies with the same graph and threshold. Options include JPEG quality 60, 128-pixel resize, brightness ×1.12, contrast ×0.85, a central 80% crop or seeded low-amplitude noise.

Export paired scores and compare false-positive and false-negative rates. Cropping may remove part of a face. Review applicability before drawing conclusions. This lab does not optimize transformations or support video or audio robustness sweeps.
