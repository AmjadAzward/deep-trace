# Calibration

Label a validation split disjoint from the final test groups. Select temperature scaling, Platt scaling or isotonic regression. The first minimizes binary log loss over a positive temperature. The second fits logistic regression on clipped logits. The third fits a monotone function of score and clips outside the fitted support.

Compare test Brier score and ten equal-width bin ECE with raw outputs. The reliability plot shows mean score and observed positive fraction in occupied bins. Low sample counts and dataset shift can invalidate calibration. Fits are confined to the experiment. They never silently change investigation outputs. See [Guo et al., On Calibration of Modern Neural Networks](https://arxiv.org/abs/1706.04599).
