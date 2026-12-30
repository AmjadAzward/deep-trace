# Contributing

Run make setup, make test and make build before requesting review. For UI changes, start the app, install the Playwright Chromium shell and run make e2e. Describe the original issue, proposed behavior and verification. Keep commits focused.

Use deterministic synthetic fixtures. Exclude private datasets, recordings, model binaries, investigation exports, machine paths and credentials. Detector changes require source, license, digest, label mapping, preprocessing checks and known limitations. Distinguish software integration from evaluation on held-out data. Report security issues privately.
