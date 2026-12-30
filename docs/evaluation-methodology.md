# Evaluation

In Research lab select the model, threshold and labeled test samples. Use face crops for the face model and pre-screened speech for the audio model. The evaluation adapter uses the first four seconds of each eligible recording and bypasses the interactive VAD. Short and very quiet recordings are rejected. A run accepts at most 64 samples. Both classes must be present.

Export the JSON to preserve IDs, labels, source groups, model revisions, scores, errors and timings. The confusion matrix is [[TN, FP], [FN, TP]]. Raw output includes class rates, F1, balanced accuracy, ROC area, trapezoidal PR area, a nearest-operating-point EER approximation, Brier loss and ten-bin calibration error. Compare experiments only on the same held-out examples. A small convenience set is unlikely to represent deployment conditions.
