# DEEPTRACE — Multimodal AI Media Forensics & Deepfake Detection Platform

**Tagline: Investigate the digital. Understand the authentic.**

## 1. Your role

Act as a senior AI engineer, deep learning researcher, computer vision engineer, audio machine learning specialist, digital forensics engineer, cybersecurity engineer, software architect, full-stack developer, UI/UX designer and DevOps engineer.

Build a complete, functional, open-source application named DeepTrace.

DeepTrace is a multimodal AI-powered digital media investigation platform designed to analyze potentially manipulated, synthetic or AI-generated images, videos and audio recordings.

The platform must combine machine learning inference, digital forensic techniques, metadata analysis, content provenance verification and explainable AI.

Build an independent and original application.

Create the entire project inside a single Git repository.

Do not stop at planning, scaffolding, mock interfaces or placeholder implementations.

Implement, integrate, test and document the application.

## 2. Project vision

Digital media manipulation and generative AI make it increasingly difficult to evaluate the authenticity of online content.

DeepTrace should help users investigate digital media through multiple independent forms of evidence.

The platform should support:

- AI-generated image detection
- Facial deepfake detection
- Image manipulation analysis
- Video deepfake detection
- Temporal inconsistency analysis
- Synthetic speech detection
- Voice cloning detection
- Audio manipulation analysis
- Metadata inspection
- Content provenance verification
- Explainable AI
- Multimodal evidence analysis
- Forensic investigation reports
- Detection model evaluation
- Research-oriented experimentation

Target users:

- Digital forensic researchers
- Journalists
- Cybersecurity researchers
- Content verification teams
- AI researchers
- Students
- Educators
- General users investigating digital media

DeepTrace is an investigative assistance tool.

It must not claim to establish authenticity conclusively or provide legally certified forensic findings.

## 3. Core principles

Follow these principles throughout development:

- Evidence over assumptions.
- Real model inference over simulated predictions.
- Explainability over unexplained classifications.
- Transparency over exaggerated confidence.
- Privacy-first media processing.
- Reproducible scientific evaluation.
- Responsible use of AI.
- Clear documentation of limitations.

Never fabricate:

- Detection scores
- Model confidence
- Accuracy statistics
- Manipulation heatmaps
- Metadata
- Content credentials
- Benchmark results
- Forensic evidence
- Model evaluation results

A detector score is not definitive proof that media is authentic or manipulated.

Use uncertainty-aware reporting.

## 4. Technology stack

### Frontend

- Next.js with App Router
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- Plotly.js
- WaveSurfer.js
- TanStack Query
- Zustand
- Framer Motion for restrained animations

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLAlchemy
- Alembic
- WebSockets or Server-Sent Events
- Pytest

### Deep learning

- PyTorch
- Torchvision
- Hugging Face Transformers
- Timm
- ONNX
- ONNX Runtime

### Computer vision

- OpenCV
- Pillow
- Scikit-image
- NumPy
- SciPy
- MediaPipe where appropriate

### Video processing

- FFmpeg
- FFprobe
- OpenCV

### Audio processing

- Librosa
- SoundFile
- Torchaudio where compatible
- SciPy signal processing
- FFmpeg

### Explainable AI

- Grad-CAM
- Integrated Gradients
- Captum
- Occlusion sensitivity
- Compatible attention visualization methods

### Digital forensics

- ExifTool
- Pillow EXIF utilities
- Cryptographic hashing
- Supported C2PA verification libraries or official tools

### Data and infrastructure

- SQLite
- PostgreSQL
- Redis
- Celery
- Local filesystem storage
- Optional S3-compatible storage
- Docker
- Docker Compose
- GitHub Actions

Select mutually compatible dependency versions.

Verify current official library documentation.

Pin dependencies and maintain lockfiles.

Do not require every optional dependency for the lightweight installation.

## 5. Hardware compatibility

The development environment may be an older Intel-based MacBook Air with limited RAM and no dedicated GPU.

Design DeepTrace to support:

- CPU-only inference
- Lightweight local models
- ONNX Runtime inference
- Optional GPU inference
- Optional remote GPU training
- Configurable processing limits
- Sequential analysis jobs
- Memory-aware video processing
- Audio duration limits
- Image resolution limits

Detect:

- Operating system
- CPU architecture
- Available memory
- Python version
- GPU availability
- CUDA availability
- Supported PyTorch devices
- Available ONNX execution providers

Use CPU inference by default.

Provide three installation profiles:

1. Lightweight CPU inference.
2. Full forensic analysis.
3. Optional GPU training and inference.

Do not require CUDA for basic functionality.

Do not automatically download multi-gigabyte model checkpoints.

Display model download size and requirements before installation.

## 6. System architecture

Implement a modular architecture:

```text
DeepTrace Web Application
            |
            v
       FastAPI API
            |
            v
    Media Validation Layer
            |
            v
       Analysis Queue
            |
    +-------+-------+
    |       |       |
    v       v       v
  Image   Video    Audio
 Engine   Engine   Engine
    |       |       |
    +-------+-------+
            |
    +-------+-------+
    |               |
    v               v
AI Detection    Digital Forensics
    |               |
    +-------+-------+
            |
            v
 Metadata & Provenance Analysis
            |
            v
 Explainability & Evidence Fusion
            |
            v
 Investigation Report Generator
```

Separate:

- Media ingestion
- Media validation
- Preprocessing
- Model inference
- Digital forensic algorithms
- Metadata inspection
- Content provenance verification
- Explainability
- Evidence aggregation
- Investigation persistence
- Report generation

Long-running analysis must not block API request handling.

Use background workers and bounded processing queues.

Provide a lightweight local worker mode without Redis.

Use Celery and Redis for full deployments.

## 7. Media ingestion system

Support the following file formats.

### Images

- JPEG
- PNG
- WebP
- BMP
- TIFF

### Videos

- MP4
- MOV
- AVI
- MKV
- WebM

### Audio

- WAV
- MP3
- FLAC
- M4A
- OGG

Implement:

- Drag-and-drop upload
- File selection
- Upload progress
- Media preview
- File type validation
- MIME type verification
- File signature validation
- File size validation
- Resolution validation
- Duration validation
- Duplicate detection
- SHA-256 hashing
- Analysis configuration
- Secure temporary storage

Generate a unique evidence identifier for every uploaded file.

Preserve the original uploaded media without modification.

Store derived images, extracted frames and processed audio separately.

Never overwrite the original evidence file.

Do not support arbitrary executable uploads.

## 8. Image forensics laboratory

Build a complete image analysis workspace.

Features:

- Original image preview
- Zoom and pan
- Pixel inspection
- Image dimensions
- Color channel inspection
- Histogram visualization
- AI-generated image detection
- Facial manipulation detection
- Image tampering analysis
- Metadata inspection
- Explainability overlays
- Side-by-side comparisons

Provide independent analysis categories:

1. AI-generated image detection.
2. Facial deepfake detection.
3. Traditional image manipulation indicators.
4. Metadata and provenance analysis.

Do not combine these categories into an unexplained universal authenticity score.

An AI-generated image is not necessarily malicious or deceptive.

## 9. AI-generated image detection

Implement actual machine learning inference using verified detection models.

Candidate architectures:

- EfficientNet
- ResNet
- ConvNeXt
- Vision Transformer
- CLIP-based classifiers with trained detection heads

Use only checkpoints genuinely trained or fine-tuned for synthetic image detection.

Do not use an ordinary image classification model and reinterpret its output as deepfake probability.

Support:

- Model selection
- Image preprocessing
- Input normalization
- Configurable inference resolution
- Prediction score
- Model decision threshold
- Inference latency
- Model version
- Model documentation
- Supported input types

Where available, distinguish between:

- Camera-origin imagery
- AI-generated imagery
- Manipulated imagery
- Inconclusive results

Only expose categories that the selected model was trained to predict.

Do not attempt to identify a specific image generator unless a validated attribution model supports that capability.

## 10. Facial deepfake detection

Implement facial manipulation detection.

Pipeline:

```text
Input Image or Video Frame
            |
            v
       Face Detection
            |
            v
      Face Extraction
            |
            v
      Face Alignment
            |
            v
   Detection Model Inference
            |
            v
     Explanation Generation
            |
            v
       Evidence Results
```

Support:

- Face detection
- Multiple-face detection
- Face bounding boxes
- Face crop previews
- Per-face analysis
- Face alignment where appropriate
- Face quality assessment
- Detection score visualization

Candidate detector architectures:

- Xception
- EfficientNet
- ResNet
- Vision Transformer

Use verified deepfake detection checkpoints.

If no suitable face is detected, report that facial manipulation analysis is unavailable.

Do not return an artificial authenticity score.

Do not implement face identification, identity matching or biometric surveillance.

The module must analyze potential manipulation, not identify individuals.

## 11. Traditional image forensics

Implement independent digital forensic analysis methods.

### Error Level Analysis

Provide:

- Configurable JPEG recompression quality
- Difference image generation
- Amplified difference visualization
- Side-by-side comparison

Explain that ELA highlights compression differences and is not reliable proof of manipulation.

### Noise analysis

Implement:

- Noise residual extraction
- Local noise variance visualization
- High-frequency residual visualization
- Regional noise consistency analysis

### Frequency analysis

Implement:

- Fast Fourier Transform
- Frequency magnitude spectrum
- Discrete Cosine Transform analysis
- High-frequency energy visualization

### Color analysis

Implement:

- RGB channel separation
- HSV channel visualization
- YCbCr channel visualization
- Color histograms
- Local color consistency inspection

### Copy-move investigation

Implement a lightweight duplicate-region investigation method using suitable feature matching.

Support:

- Candidate region matching
- Visual match overlays
- Configurable similarity thresholds

Treat repeated textures and naturally similar regions as possible false positives.

### Compression analysis

Inspect:

- JPEG quantization information where available
- Compression artifacts
- Block-level differences
- Potential recompression indicators

Do not claim that recompression alone proves manipulation.

## 12. Manipulation heatmaps

Implement explainable AI visualization.

Support compatible methods:

- Grad-CAM
- Grad-CAM++
- Integrated Gradients
- Occlusion sensitivity
- Attention visualization where scientifically appropriate

Features:

- Original image
- Explanation heatmap
- Overlay view
- Opacity adjustment
- Color palette selection
- Region zoom
- Download explanation image

Generate explanations using the actual selected detection model.

If an architecture does not support a particular explanation method, disable that method.

Do not generate random heatmaps.

Clearly explain that model attribution highlights regions influencing predictions and does not necessarily localize edited pixels.

Keep forensic localization results separate from model attribution maps.

## 13. Video forensics laboratory

Build an interactive video analysis workspace.

Features:

- Video player
- Playback controls
- Frame stepping
- Timeline navigation
- Frame extraction
- Face detection
- Frame-level inference
- Temporal analysis
- Scene detection
- Suspicious interval review
- Video metadata
- Audio track extraction
- Downloadable frame analysis results

Allow users to configure:

- Frame sampling interval
- Maximum analyzed frames
- Analysis resolution
- Face detection mode
- Detection model
- Temporal analysis mode

Use efficient frame sampling.

Do not decode entire large videos into memory.

Use FFmpeg or OpenCV streaming extraction.

Display actual analyzed frame counts.

Clearly identify unexamined portions of the video.

## 14. Video deepfake detection

Implement a video analysis pipeline:

```text
Uploaded Video
      |
      v
Media Validation
      |
      v
Frame Sampling
      |
      v
Face Detection & Tracking
      |
      v
Frame-Level Detection
      |
      v
Optional Temporal Model
      |
      v
Evidence Aggregation
      |
      v
Video Investigation Timeline
```

Support:

- Frame-level classification
- Per-face detection results
- Face tracking within the video without identifying individuals
- Detection score timeline
- Highest-scoring analyzed frames
- Temporal score variation
- Scene-level aggregation
- Video-level summary

Candidate temporal architectures:

- CNN-LSTM
- GRU
- Temporal convolutional networks
- Video transformers

Only enable temporal deepfake detection when a verified temporal model is available.

If the application uses only frame-level detectors, label the result as frame-based analysis.

Do not represent frame averaging as a trained temporal model.

## 15. Video temporal consistency analysis

Implement research-oriented indicators such as:

- Frame-to-frame visual differences
- Face landmark movement consistency
- Optical flow visualization
- Local motion inconsistencies
- Scene transition detection
- Frame duplication indicators
- Temporal detection score changes

Optional advanced features:

- Lip movement consistency
- Audio-visual synchronization analysis
- Temporal facial artifact detection

Only report audio-visual synchronization findings when supported by a validated method.

Do not use blinking frequency or facial movements alone as definitive evidence of deepfakes.

Account for:

- Video compression
- Frame rate changes
- Motion blur
- Lighting changes
- Camera movement
- Editing transitions

## 16. Video investigation timeline

Create an interactive timeline.

Display:

- Video duration
- Analyzed frames
- Unanalyzed intervals
- Scene boundaries
- Face detection events
- Frame-level model scores
- Audio analysis intervals
- Forensic indicators

Allow users to:

- Select timeline regions
- Jump to analyzed frames
- Inspect individual frame evidence
- Compare neighboring frames
- Filter by model score
- Export selected frames
- Add investigation notes

Do not visually label every high-scoring frame as confirmed manipulation.

Use language such as:

- Elevated detector score
- Requires review
- Potential anomaly
- Insufficient evidence

## 17. Audio forensics laboratory

Build a complete audio investigation workspace.

Features:

- Audio player
- Interactive waveform
- Zoomable waveform
- Playback speed control
- Audio segment selection
- Spectrogram
- Mel spectrogram
- MFCC visualization
- Frequency spectrum
- Audio metadata
- Synthetic speech detection
- Audio anomaly indicators
- Segment-level analysis

Allow users to configure:

- Sample rate
- Segment duration
- Analysis window
- Overlap
- Detection model
- Spectrogram parameters

Preserve the original audio file.

Perform resampling and normalization on derived analysis copies.

## 18. Synthetic speech and voice cloning detection

Implement real audio anti-spoofing inference.

Candidate architectures:

- AASIST
- LCNN
- RawNet2
- Wav2Vec2-based anti-spoofing classifiers
- Other verified speech spoofing detectors

Use only models trained for relevant synthetic speech or audio spoofing tasks.

Support:

- Whole-file analysis
- Segment-level inference
- Speech activity detection
- Audio quality assessment
- Detection score timeline
- Model decision thresholds
- Model limitations

Handle:

- Background noise
- Silence
- Music
- Multiple speakers
- Short audio clips
- Low-quality recordings
- Compressed audio

If speech is insufficient for the selected detector, report an inconclusive result.

Do not identify the speaker or compare their voice against a person's biometric identity.

Do not claim to identify a specific voice cloning service without validated attribution capabilities.

## 19. Audio signal analysis

Implement:

- Waveform statistics
- RMS energy
- Zero-crossing rate
- Spectral centroid
- Spectral bandwidth
- Spectral rolloff
- MFCC extraction
- Mel spectrogram
- Short-time Fourier Transform
- Pitch estimation where appropriate
- Silence detection
- Clipping detection
- Dynamic range analysis

Provide research-oriented visualizations for:

- Frequency discontinuities
- Abrupt signal transitions
- Potential splice indicators
- Repeated signal segments
- Noise floor variation

These indicators may also arise from normal audio editing, compression or recording conditions.

Do not present them as definitive evidence of malicious manipulation.

## 20. Metadata inspector

Create a comprehensive metadata analysis module.

### Image metadata

Inspect available:

- EXIF
- XMP
- IPTC
- Camera manufacturer
- Camera model
- Software information
- Capture timestamp
- Modification timestamp
- Image dimensions
- Orientation
- Color profile
- GPS metadata

### Video metadata

Inspect:

- Container format
- Codec
- Duration
- Frame rate
- Resolution
- Bitrate
- Audio streams
- Creation timestamp
- Encoder information

### Audio metadata

Inspect:

- Codec
- Sample rate
- Bit depth where available
- Channels
- Duration
- Bitrate
- Encoder information
- Embedded tags

Use ExifTool, FFprobe and supported libraries.

Display raw and interpreted metadata.

Highlight possible inconsistencies without treating them as proof.

Missing metadata is common and does not establish AI generation.

Metadata can be modified or removed.

Treat embedded GPS information as sensitive.

Hide precise location information by default and exclude it from shared reports unless explicitly selected.

## 21. Content provenance inspector

Implement content credential verification using supported C2PA tools.

Where compatible, inspect:

- Embedded content credentials
- Signed manifests
- Claim information
- Assertion information
- Recorded editing actions
- Ingredient references
- Signature validity
- Certificate trust status
- Verification errors

Distinguish:

- Valid signature
- Invalid signature
- Untrusted signer
- Missing manifest
- Unsupported manifest
- Verification unavailable

Do not confuse signature validity with factual authenticity.

A valid content credential can document a media history without proving that the depicted event occurred.

Missing content credentials must not be treated as evidence of manipulation.

Use actual supported verification tools.

Do not fabricate signed manifests or verification results.

Do not upload private media to external verification services without explicit consent.

## 22. Cryptographic evidence integrity

Implement evidence integrity tracking.

Calculate:

- SHA-256
- SHA-512 where requested
- Optional perceptual image hash for similarity comparison

Store:

- Evidence ID
- Original filename
- File size
- Media type
- Cryptographic hash
- Upload timestamp
- Analysis timestamp
- Derived artifact references
- Analysis configuration
- Model versions

Provide an integrity verification feature.

Allow users to verify that an original evidence file has not changed.

Maintain an application-level evidence activity log.

Clearly distinguish this feature from legally certified chain-of-custody systems.

Do not claim legal admissibility.

## 23. Detection model registry

Create a dedicated detection model management system.

Each model must contain:

- Model ID
- Model name
- Model architecture
- Supported media type
- Detection task
- Model version
- Checkpoint source
- Checkpoint hash
- License
- Training dataset information where available
- Input dimensions
- Preprocessing requirements
- Supported output labels
- Decision threshold
- Calibration information
- Hardware requirements
- Model limitations
- Installation status

Model statuses:

- Available
- Not installed
- Downloading
- Installed
- Verified
- Unsupported
- Failed
- Disabled

Provide:

- Model discovery through a curated manifest
- Model installation
- Model removal
- Model activation
- Model selection
- Checkpoint integrity verification
- Model compatibility checks

Use official repositories or trustworthy published checkpoints.

Verify licensing and redistribution permissions.

Do not automatically execute arbitrary model repository code.

Avoid unsafe pickle-based model loading from untrusted sources.

Prefer SafeTensors, ONNX or other safer supported formats.

## 24. Model consensus and evidence fusion

Implement a transparent multimodel analysis system.

Display independent results from:

- Image generation detectors
- Facial manipulation detectors
- Video detectors
- Audio anti-spoofing detectors
- Traditional forensic methods
- Metadata analysis
- Content provenance verification

Allow compatible detection models to be compared side by side.

Do not directly average incompatible model outputs.

For compatible models, support:

- Individual model scores
- Model agreement
- Model disagreement
- Validation-based ensemble weighting
- Calibrated probability aggregation where justified

If models have not been calibrated on a relevant validation dataset, display their raw scores independently.

Do not label arbitrary normalized scores as probabilities.

Use conservative investigation outcomes:

- Elevated manipulation indicators
- Limited manipulation indicators
- Conflicting evidence
- Insufficient evidence
- Analysis unavailable

Avoid declaring media authentic solely because detectors did not flag it.

## 25. Confidence calibration and uncertainty

Implement model calibration where labeled validation data is available.

Support:

- Reliability diagrams
- Expected calibration error
- Brier score
- Temperature scaling
- Platt scaling
- Isotonic regression where appropriate

Use separate calibration and test datasets.

Display:

- Raw detector score
- Calibrated probability when supported
- Decision threshold
- Calibration dataset
- Calibration limitations
- Model applicability warnings

Provide an inconclusive outcome for:

- Poor media quality
- Unsupported media type
- Insufficient speech
- No detectable face
- Model disagreement
- Out-of-distribution inputs where a validated method detects them

Do not invent uncertainty estimates.

## 26. Investigation workspace

Create a case-based investigation system.

Each investigation should contain:

- Investigation ID
- Case name
- Description
- Uploaded evidence files
- Analysis results
- Model configurations
- Investigation notes
- Evidence bookmarks
- Report versions
- Creation date
- Last modified date

Features:

- Create investigation
- Rename investigation
- Add media
- Remove media
- Run analysis
- Re-run analysis
- Compare analysis results
- Add notes
- Bookmark evidence
- Generate report
- Archive investigation
- Delete investigation

Provide single-user local mode.

For hosted deployments, enforce authenticated investigation ownership.

Do not allow users to access other users' evidence.

## 27. Side-by-side comparison laboratory

Allow users to compare two or more media files.

### Image comparison

- Synchronized zoom
- Side-by-side preview
- Pixel difference visualization
- Histogram comparison
- Metadata comparison
- Detection score comparison
- Explanation overlay comparison

### Video comparison

- Synchronized playback where practical
- Frame comparison
- Timeline comparison
- Detection score comparison
- Metadata comparison

### Audio comparison

- Synchronized playback where practical
- Waveform comparison
- Spectrogram comparison
- Signal statistics comparison
- Detection score comparison

Clearly identify whether files have been aligned or normalized before comparison.

Do not interpret differences between unrelated media as manipulation evidence.

## 28. Live camera analysis

Implement an optional browser-based webcam analysis mode.

Features:

- Explicit camera permission
- Live camera preview
- Configurable frame sampling
- Face detection
- Compatible image detector inference
- Frame quality indicators
- Processing latency
- Active model information
- Start and stop controls

Prefer local browser or local backend processing.

Do not continuously record webcam footage by default.

Do not retain camera frames unless explicitly requested.

Do not implement identity recognition, person tracking across sessions or covert surveillance.

Clearly label live camera analysis as experimental.

A conventional webcam feed is not sufficient to guarantee liveness or detect all real-time manipulation.

## 29. Detection research laboratory

Build a model evaluation workspace.

Allow researchers to:

- Select a detector
- Select a labeled dataset
- Configure preprocessing
- Configure decision thresholds
- Run evaluation
- Compare detectors
- Inspect false positives
- Inspect false negatives
- Export evaluation results

Calculate:

- Accuracy
- Balanced accuracy
- Precision
- Recall
- F1-score
- ROC-AUC
- PR-AUC
- False positive rate
- False negative rate
- Equal error rate for suitable audio anti-spoofing tasks
- Inference latency
- Calibration error

Visualizations:

- Confusion matrix
- ROC curve
- Precision-recall curve
- Score distributions
- Threshold analysis
- Reliability diagram
- Per-dataset performance

Use actual labeled evaluation data.

Do not fabricate evaluation metrics.

## 30. Robustness testing

Implement research-oriented detector robustness evaluation.

Evaluate detection performance under common benign media transformations:

- JPEG compression
- Image resizing
- Video recompression
- Audio compression
- Moderate noise
- Brightness adjustment
- Contrast adjustment
- Cropping
- Different input resolutions

Measure how detector performance changes.

Clearly separate original and transformed evaluation results.

Use this module to document model limitations and improve reliability.

Do not provide automated adversarial optimization, detector bypass generation or tools designed to conceal media manipulation.

## 31. Training and fine-tuning laboratory

Provide an optional research module for training DeepTrace-specific detection models.

Support:

- Binary image detection classification
- Facial manipulation classification
- Lightweight audio spoofing classification
- Transfer learning
- Frozen feature extractors
- Configurable classification heads

Training configuration:

- Dataset selection
- Architecture selection
- Batch size
- Learning rate
- Number of epochs
- Optimizer
- Weight decay
- Early stopping
- Random seed
- Training device

Display:

- Training loss
- Validation loss
- Training accuracy
- Validation accuracy
- Epoch progression
- Checkpoint status
- Training duration

Implement:

- Checkpointing
- Training cancellation
- Best-model restoration
- Model evaluation
- Model registration
- Training configuration export

Prevent leakage between training and evaluation datasets.

For facial and video datasets, split by source video, identity or other appropriate grouping when available.

Avoid placing near-duplicate frames from the same source in training and test sets.

Keep this module specific to media forensics.

Do not recreate the general-purpose AutoML functionality of ModelForge.

## 32. Training and evaluation datasets

Support integration with appropriately licensed datasets such as:

### Image detection

- GenImage
- CASIA image tampering datasets
- Other verified synthetic image detection datasets

### Video and facial manipulation

- FaceForensics++
- Celeb-DF
- Deepfake Detection Challenge datasets
- Other verified research datasets

### Audio spoofing

- ASVspoof
- WaveFake
- Other verified synthetic speech datasets

Before integrating any dataset:

1. Verify its official source.
2. Verify licensing and usage restrictions.
3. Verify access requirements.
4. Verify dataset size.
5. Verify labeling conventions.
6. Verify redistribution permissions.
7. Document ethical and privacy considerations.

Do not automatically download restricted or extremely large datasets.

Provide dataset import instructions.

Do not redistribute personal media without appropriate permissions.

Use small, appropriately licensed demonstration datasets for local testing.

Clearly label synthetic test fixtures.

## 33. Forensic report generator

Generate professional investigation reports.

Supported formats:

- PDF
- HTML
- JSON
- CSV evidence summaries

Each report should include:

- DeepTrace branding
- Investigation ID
- Report ID
- Report creation date
- Investigator name if supplied
- Evidence summary
- File information
- Cryptographic hashes
- Analysis methods
- Detection models and versions
- Analysis configuration
- Individual detection results
- Metadata findings
- Content provenance findings
- Forensic visualizations
- Explanation heatmaps
- Relevant video frames
- Audio spectrograms
- Model disagreement
- Investigation notes
- Limitations
- Evidence summary
- Disclaimer

Generate reports from actual stored analysis results.

Allow users to exclude:

- Original media
- Face crops
- GPS metadata
- Sensitive metadata
- Personal investigation notes

Include a clear statement that the report is AI-assisted and does not constitute definitive proof of authenticity or legally certified forensic evidence.

Use professional typography and consistent report formatting.

## 34. Main dashboard

Create a professional digital investigation dashboard.

Display actual application statistics:

- Total investigations
- Total analyzed files
- Image analyses
- Video analyses
- Audio analyses
- Completed analysis jobs
- Running analysis jobs
- Installed detection models
- Generated reports

Dashboard sections:

- Recent investigations
- Recent media analyses
- Analysis activity
- Model availability
- Processing queue
- Recent reports
- Evidence review shortcuts
- System health

Do not populate fabricated detection statistics.

Provide meaningful empty states for new installations.

## 35. Analysis job management

Create a background analysis system.

Job statuses:

- Queued
- Validating
- Preprocessing
- Analyzing
- Generating explanations
- Aggregating results
- Generating report
- Completed
- Failed
- Cancelling
- Cancelled
- Interrupted

Display:

- Job ID
- Evidence filename
- Media type
- Selected analysis modules
- Current stage
- Actual progress where measurable
- Processed frames or segments
- Elapsed time
- Worker status
- Error messages

Allow users to:

- Start analysis
- Cancel analysis
- Retry failed jobs
- Inspect logs
- View completed results

Use stage-based progress indicators when numerical progress cannot be measured.

Clean up temporary files after failed or cancelled jobs.

## 36. Application routes

Create the following routes:

```text
/
/dashboard
/investigations
/investigations/[id]
/analyze
/analyze/image
/analyze/video
/analyze/audio
/results/[id]
/forensics/image
/forensics/video
/forensics/audio
/metadata
/provenance
/compare
/live
/models
/models/[id]
/research
/research/evaluation
/research/robustness
/research/training
/datasets
/reports
/reports/[id]
/jobs
/api-playground
/settings
/docs
/about
```

Use contextual navigation.

Avoid creating separate pages that duplicate identical functionality.

## 37. UI/UX design system

Design DeepTrace as a premium digital forensic investigation workstation.

Visual direction:

- Dark forensic laboratory
- Professional cybersecurity aesthetic
- Media-focused workspace
- Compact evidence panels
- Technical typography
- Minimalistic controls
- Clear analytical visualizations
- Responsive interface
- Optional light theme

Do not create a generic SaaS dashboard or AI chatbot interface.

Use the following color palette:

```text
Background:       #080B12
Workspace:        #0D111A
Surface:          #131A26
Card:             #192231
Border:           #293548
Primary:          #06B6D4
Secondary:        #6366F1
Accent:           #F43F5E
Success:          #22C55E
Warning:          #F59E0B
Error:            #EF4444
Primary Text:     #F1F5F9
Secondary Text:   #94A3B8
```

Use red and amber for meaningful warnings, not to imply guilt or confirmed manipulation.

Typography:

- Geist or Inter for interface text
- JetBrains Mono for hashes, timestamps and technical values

Include:

- Collapsible navigation
- Investigation selector
- Command palette
- Breadcrumbs
- Resizable panels
- Evidence inspector
- Media preview controls
- Interactive timelines
- Accessible tooltips
- Loading indicators
- Error boundaries
- Empty states
- Toast notifications
- Keyboard navigation

Use Lucide icons.

Do not use emojis as interface icons.

Avoid excessive gradients, glassmorphism, hacker-style decorations and unnecessary animations.

## 38. Investigation interface layout

Create a professional media investigation workspace.

```text
+-----------------------------------------------------------+
| DeepTrace | Investigation | Evidence ID | Analysis Status |
+-------------+----------------------------+----------------+
|             |                            |                |
| Evidence    |       Media Viewer         | Findings       |
| Files       |                            |                |
|             |   Image / Video / Audio    | Model Scores   |
| Analysis    |                            |                |
| Modules     |    Forensic Overlays       | Metadata       |
|             |                            |                |
| Bookmarks   |                            | Provenance     |
+-------------+----------------------------+----------------+
| Timeline | Analysis Results | Evidence Notes | Export     |
+-----------------------------------------------------------+
```

The central media viewer should be the main experience.

Allow users to expand the media viewer to fullscreen.

Use resizable inspector panels.

For mobile devices, collapse secondary panels into accessible drawers.

## 39. Landing page

Create a polished public landing page.

Include:

- DeepTrace branding
- Product tagline
- Interactive investigation preview
- Image analysis capabilities
- Video analysis capabilities
- Audio analysis capabilities
- Explainable AI
- Content provenance
- Privacy-first processing
- Open-source information
- Technology stack
- Getting started
- Documentation links
- GitHub repository link when configured

Use actual application screenshots after implementation.

Do not advertise fabricated detection accuracy.

Do not claim universal deepfake detection.

## 40. REST API

Implement versioned REST endpoints.

```text
GET    /api/v1/health
GET    /api/v1/system
GET    /api/v1/stats
GET    /api/v1/capabilities

GET    /api/v1/investigations
POST   /api/v1/investigations
GET    /api/v1/investigations/{id}
PATCH  /api/v1/investigations/{id}
DELETE /api/v1/investigations/{id}

POST   /api/v1/evidence/upload
GET    /api/v1/evidence
GET    /api/v1/evidence/{id}
DELETE /api/v1/evidence/{id}
GET    /api/v1/evidence/{id}/metadata
POST   /api/v1/evidence/{id}/verify-integrity

POST   /api/v1/analyze/image
POST   /api/v1/analyze/video
POST   /api/v1/analyze/audio
POST   /api/v1/analyze/metadata
POST   /api/v1/analyze/provenance
POST   /api/v1/analyze/forensics

GET    /api/v1/analyses
GET    /api/v1/analyses/{id}
GET    /api/v1/analyses/{id}/explanations
GET    /api/v1/analyses/{id}/frames
GET    /api/v1/analyses/{id}/segments

GET    /api/v1/models
GET    /api/v1/models/{id}
POST   /api/v1/models/{id}/install
POST   /api/v1/models/{id}/verify
POST   /api/v1/models/{id}/activate

GET    /api/v1/jobs
GET    /api/v1/jobs/{id}
POST   /api/v1/jobs/{id}/cancel
POST   /api/v1/jobs/{id}/retry

POST   /api/v1/compare
POST   /api/v1/research/evaluate
POST   /api/v1/research/robustness
POST   /api/v1/research/train

GET    /api/v1/reports
POST   /api/v1/reports
GET    /api/v1/reports/{id}
GET    /api/v1/reports/{id}/download
DELETE /api/v1/reports/{id}

GET    /api/v1/settings
PATCH  /api/v1/settings
```

Provide real-time job updates through WebSockets or Server-Sent Events.

Implement:

- OpenAPI documentation
- Pagination
- Authentication
- Authorization
- Input validation
- Structured errors
- Request identifiers
- Rate limiting

## 41. API playground

Create an integrated developer API playground.

Features:

- Endpoint selection
- Request configuration
- JSON editor
- Media file selection
- API key configuration
- Execute request
- Response status
- Response time
- Formatted JSON results
- Copy request
- Copy response
- Generated cURL examples
- Generated Python examples
- Generated JavaScript examples

Restrict requests to configured DeepTrace API endpoints.

Do not provide unrestricted server-side URL fetching.

## 42. Python SDK and CLI

Create an optional Python SDK.

Example:

```python
from deeptrace import DeepTraceClient

client = DeepTraceClient(
    base_url="http://localhost:8000",
    api_key="YOUR_API_KEY"
)

case = client.investigations.create(
    name="Media Investigation"
)

evidence = client.evidence.upload(
    investigation_id=case.id,
    path="sample.jpg"
)

job = client.analyze.image(
    evidence_id=evidence.id
)

result = client.jobs.wait(job.id)

print(result)
```

Support:

- Investigation creation
- Evidence upload
- Image analysis
- Video analysis
- Audio analysis
- Job monitoring
- Metadata inspection
- Report generation

Create a CLI with commands such as:

```bash
deeptrace analyze image sample.jpg
deeptrace analyze video sample.mp4
deeptrace analyze audio sample.wav
deeptrace metadata sample.jpg
deeptrace provenance sample.jpg
deeptrace models list
deeptrace jobs status JOB_ID
deeptrace report generate CASE_ID
```

Only document implemented commands.

## 43. Database design

Create database models for:

- Users where authentication is enabled
- Investigations
- Evidence files
- Evidence hashes
- Derived artifacts
- Analysis jobs
- Analysis configurations
- Analysis results
- Detection models
- Model versions
- Model predictions
- Video frames
- Audio segments
- Metadata findings
- Provenance findings
- Forensic indicators
- Explanation artifacts
- Investigation notes
- Evidence bookmarks
- Research datasets
- Evaluation runs
- Training runs
- Reports
- Activity logs
- Application settings

Use:

- Primary keys
- Foreign keys
- Indexes
- Transactions
- Unique constraints
- Database migrations

Store large media files outside the relational database.

Store artifact references and integrity hashes in the database.

Support SQLite for local development and PostgreSQL for full deployments.

## 44. Privacy and security

Implement:

- Secure file uploads
- Media format validation
- MIME type verification
- File signature verification
- File size restrictions
- Image decompression limits
- Video duration limits
- Audio duration limits
- Safe temporary directories
- Path traversal prevention
- Safe subprocess execution
- Authentication
- Investigation ownership validation
- Rate limiting
- Request timeouts
- Worker resource limits
- Secure environment configuration
- Artifact access controls

Treat uploaded media as untrusted.

Run FFmpeg and ExifTool with bounded resources and safe arguments.

Do not construct shell commands from untrusted filenames.

Do not execute embedded scripts or active content.

Prevent unsafe model deserialization.

Do not log private media contents by default.

Do not transmit media to external AI services without explicit consent.

Provide:

- Delete evidence
- Delete investigation
- Delete generated artifacts
- Configurable retention periods
- Temporary analysis mode
- Local-only processing mode

Do not use uploaded media for model training unless users explicitly authorize it.

## 45. Responsible AI requirements

DeepTrace must communicate its limitations clearly.

Include warnings concerning:

- False positives
- False negatives
- Previously unseen generation techniques
- Dataset bias
- Compression artifacts
- Low-quality media
- Domain shift
- Model disagreement
- Calibration limitations
- Missing metadata
- Incomplete provenance

Do not use the application to automatically accuse individuals of wrongdoing.

Do not infer criminal intent from model scores.

Do not claim to establish a person's identity.

Do not classify personal characteristics from uploaded media.

Do not implement facial recognition databases or voice identification.

Do not automatically publish analysis results.

Do not make consequential decisions based solely on detector outputs.

Provide educational explanations for interpreting results.

## 46. Repository structure

Create a monorepo similar to:

```text
DeepTrace/
├── frontend/
│   ├── app/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── investigations/
│   │   ├── evidence/
│   │   ├── image-viewer/
│   │   ├── video-player/
│   │   ├── audio-player/
│   │   ├── forensics/
│   │   ├── explainability/
│   │   ├── timelines/
│   │   ├── reports/
│   │   └── ui/
│   ├── hooks/
│   ├── stores/
│   ├── lib/
│   ├── types/
│   ├── public/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── workers/
│   │   └── main.py
│   ├── migrations/
│   ├── tests/
│   └── requirements/
├── forensic-engine/
│   ├── image/
│   ├── video/
│   ├── audio/
│   ├── metadata/
│   ├── provenance/
│   ├── integrity/
│   ├── explainability/
│   ├── evidence_fusion/
│   └── tests/
├── detection-engine/
│   ├── image/
│   ├── facial/
│   ├── video/
│   ├── audio/
│   ├── preprocessing/
│   ├── inference/
│   ├── calibration/
│   ├── registry/
│   └── tests/
├── research/
│   ├── datasets/
│   ├── training/
│   ├── evaluation/
│   ├── robustness/
│   └── notebooks/
├── model-manifests/
├── sdk/
│   └── python/
├── cli/
├── sample-media/
├── artifacts/
├── scripts/
├── docs/
├── deployment/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── Makefile
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── MODEL_CARD.md
├── CHANGELOG.md
└── LICENSE
```

Use valid installable Python package names.

Adjust the repository structure when technically necessary.

Do not commit private media, restricted datasets, large checkpoints or credentials.

## 47. Testing requirements

Implement comprehensive automated tests.

### Media ingestion

- Valid image uploads
- Valid video uploads
- Valid audio uploads
- Invalid file formats
- MIME type mismatches
- Oversized files
- Duplicate detection
- Cryptographic hashing

### Image forensics

- ELA calculations
- Noise residual extraction
- FFT calculations
- Color channel separation
- Metadata extraction
- Image preprocessing

### Detection engine

- Model loading
- Checkpoint verification
- Input preprocessing
- Output interpretation
- Unsupported model handling
- CPU inference
- ONNX inference where supported
- Threshold handling
- Calibration calculations

### Video analysis

- Frame extraction
- Frame timestamps
- Frame sampling
- Face detection handling
- Timeline aggregation
- Cancellation
- Resource limits

### Audio analysis

- Audio loading
- Resampling
- Spectrogram generation
- Segment extraction
- Speech availability handling
- Detection result aggregation

### Provenance

- Valid manifest handling
- Missing manifest handling
- Invalid signature handling
- Unsupported verification handling

### Explainability

- Heatmap dimensions
- Model attribution calculations
- Overlay generation
- Unsupported architecture handling

### Security

- Unauthorized evidence access
- Path traversal
- Unsafe filenames
- Oversized media
- Invalid model artifacts
- Resource exhaustion prevention

### End-to-end testing

Verify:

```text
Create Investigation
→ Upload Image
→ Validate Evidence
→ Calculate Hash
→ Run Forensic Analysis
→ Execute Available Detector
→ Generate Explanation
→ Inspect Metadata
→ Review Results
→ Generate Report
→ Download Report
```

Also test video and audio workflows when compatible models are installed.

Use small, deterministic and appropriately licensed test fixtures.

Do not claim a detector is scientifically validated solely because its software integration tests pass.

## 48. Performance optimization

Implement:

- Lazy model loading
- Model caching
- ONNX inference where compatible
- Bounded worker concurrency
- Configurable batch sizes
- Efficient frame sampling
- Streaming video decoding
- Audio segmentation
- Memory-aware image processing
- Temporary artifact cleanup
- Background processing
- Analysis cancellation
- Progressive result delivery
- Frontend lazy loading

Measure actual:

- Model initialization time
- Inference latency
- Preprocessing duration
- Frame processing rate
- Audio processing duration
- Memory usage where measurable
- Report generation time

Do not promise real-time performance or specific throughput without measurements.

Provide conservative defaults for older computers.

## 49. Deployment modes

### Mode A — Lightweight local application

Run:

- Next.js frontend
- FastAPI backend
- SQLite
- Local worker
- Lightweight CPU detectors
- Local artifact storage

This mode should work without Redis, PostgreSQL or GPU hardware.

### Mode B — Full self-hosted platform

Run:

- Next.js
- FastAPI
- PostgreSQL
- Redis
- Celery
- Detection engine
- Forensic engine
- Persistent storage

Use Docker Compose.

### Mode C — Public web deployment

Deploy the frontend to Vercel or another compatible frontend hosting platform.

Deploy the backend and inference workers to a compatible persistent compute environment.

Do not assume Vercel can execute long-running video analysis, model training or persistent inference workers.

### Mode D — Optional GPU environment

Support compatible GPU inference and training environments.

Verify hardware and dependency compatibility.

Do not enable GPU execution unless supported.

### Public demonstration mode

Provide:

- Small licensed sample media
- Restricted upload sizes
- Restricted video durations
- Restricted audio durations
- Limited model selection
- Limited concurrent jobs
- Automatic temporary file cleanup

If no verified detector is available in the public environment, expose only the actual supported forensic tools and clearly label AI detection as unavailable.

Never substitute random detector results.

## 50. DevOps and CI/CD

Create:

- Frontend Dockerfile
- Backend Dockerfile
- Worker Dockerfile
- Optional GPU Docker configuration
- Docker Compose
- Environment variable templates
- Dependency lockfiles
- Database migrations
- Model installation scripts
- System verification scripts
- GitHub Actions workflows

Provide commands:

```bash
make setup
make dev
make test
make build
make verify-system
make models-list
make models-install
make seed
make docker-up
make docker-down
make clean
```

Provide equivalent manual commands.

CI should verify:

- Python linting
- Python formatting
- Backend tests
- TypeScript checks
- Frontend tests
- Frontend build
- Media processing smoke tests
- Forensic calculation tests
- Report generation tests

Run model-specific tests only when required checkpoints are available.

Clearly report skipped tests.

Do not include credentials or private datasets in CI.

## 51. Documentation

Create a professional GitHub README containing:

- DeepTrace branding
- Project introduction
- Problem statement
- Supported media types
- Forensic analysis capabilities
- Detection model architecture
- System architecture diagram
- Actual application screenshots
- Technology stack
- Installation instructions
- Hardware requirements
- Model installation guide
- Image analysis tutorial
- Video analysis tutorial
- Audio analysis tutorial
- Metadata inspection tutorial
- Content provenance tutorial
- Report generation tutorial
- API examples
- SDK examples
- CLI examples
- Privacy policy
- Responsible AI limitations
- Benchmark methodology
- Deployment instructions
- Troubleshooting
- Contribution guidelines
- Roadmap
- License

Create additional documentation:

```text
docs/
├── architecture.md
├── installation.md
├── hardware-requirements.md
├── model-registry.md
├── model-installation.md
├── image-forensics.md
├── image-detection.md
├── facial-deepfakes.md
├── video-forensics.md
├── audio-forensics.md
├── synthetic-speech.md
├── metadata-analysis.md
├── content-provenance.md
├── explainability.md
├── evidence-fusion.md
├── calibration.md
├── research-datasets.md
├── model-training.md
├── evaluation-methodology.md
├── robustness-testing.md
├── report-generation.md
├── api-reference.md
├── python-sdk.md
├── cli.md
├── privacy.md
├── responsible-ai.md
├── security.md
├── deployment.md
└── troubleshooting.md
```

Reference official documentation and genuine research publications.

Do not fabricate academic citations.

Use MIT as the default license for original project code.

Document third-party model, dependency and dataset licenses separately.

Project author: Amjad Azward.

## 52. Branding

Project name: DeepTrace

Tagline: Investigate the digital. Understand the authentic.

Category: Artificial Intelligence, Deep Learning, Digital Forensics and AI Security

Business model: Free and open source

Create:

- Original SVG logo
- Favicon
- Application icon
- Open Graph metadata
- Social sharing preview
- Consistent product branding

Logo inspiration:

- Fingerprint patterns
- Digital signal traces
- Magnifying glass geometry
- Pixel structures
- Layered evidence patterns

Create a minimalistic professional logo.

Avoid copying existing cybersecurity company branding.

## 53. Implementation phases

### Phase 1 — Foundation

- Inspect development environment
- Verify dependencies
- Configure repository
- Initialize frontend
- Initialize backend
- Configure database
- Implement investigation management

### Phase 2 — Evidence management

- Implement media uploads
- Implement media validation
- Implement cryptographic hashing
- Implement evidence storage
- Implement media previews
- Implement metadata extraction

### Phase 3 — Image forensics

- Implement ELA
- Implement noise analysis
- Implement frequency analysis
- Implement color analysis
- Implement image comparison
- Implement forensic visualizations

### Phase 4 — AI image detection

- Verify suitable detection models
- Implement model registry
- Implement CPU inference
- Implement image preprocessing
- Implement facial manipulation detection
- Implement model explanations

### Phase 5 — Video intelligence

- Implement video processing
- Implement frame extraction
- Implement frame-level detection
- Implement face analysis
- Implement video investigation timeline
- Implement supported temporal analysis

### Phase 6 — Audio intelligence

- Implement audio processing
- Implement waveform visualization
- Implement spectrograms
- Implement verified synthetic speech detection
- Implement segment-level analysis

### Phase 7 — Provenance and evidence fusion

- Implement C2PA verification
- Implement metadata interpretation
- Implement model comparison
- Implement uncertainty-aware evidence summaries
- Implement investigation notes

### Phase 8 — Reporting

- Implement PDF reports
- Implement HTML reports
- Implement JSON exports
- Implement evidence integrity verification
- Implement investigation comparison

### Phase 9 — Research laboratory

- Implement dataset integration
- Implement detector evaluation
- Implement robustness testing
- Implement calibration
- Implement optional detection-specific training

### Phase 10 — Integration and deployment

- Connect all frontend features to real backend services
- Run automated tests
- Resolve implementation errors
- Optimize resource usage
- Configure Docker
- Configure CI/CD
- Complete documentation
- Capture actual screenshots
- Prepare public deployment

Continue through the phases autonomously.

Maintain a working application after every phase.

Create an implementation status document and update it throughout development.

If a model checkpoint is unavailable, restricted or incompatible, explicitly mark the associated capability unavailable.

Do not substitute simulated predictions.

## 54. Code quality requirements

- Use modular architecture.
- Use meaningful names.
- Use Python type annotations.
- Use TypeScript strict mode.
- Avoid duplicated logic.
- Avoid unnecessary dependencies.
- Avoid excessive comments.
- Use reusable components.
- Validate inputs.
- Handle errors correctly.
- Use deterministic seeds where appropriate.
- Preserve original evidence.
- Protect user privacy.
- Avoid hardcoded credentials.
- Avoid fake detection results.
- Avoid fake heatmaps.
- Avoid fabricated metadata.
- Avoid nonfunctional buttons.
- Avoid mock APIs in the final application.
- Avoid placeholder core features.
- Do not overwrite unrelated existing files.

## 55. Final acceptance criteria

The project is complete when:

- The frontend builds successfully.
- The backend starts successfully.
- Investigations can be created and managed.
- Images can be uploaded and validated.
- Videos can be uploaded and validated.
- Audio files can be uploaded and validated.
- Original evidence is preserved.
- Cryptographic hashes are calculated correctly.
- Metadata extraction produces real results.
- Image forensic methods perform actual calculations.
- At least one verified image detector performs genuine inference, subject to checkpoint availability.
- Supported facial detection models perform genuine inference.
- Video frame extraction works correctly.
- Video analysis displays actual frame-level results.
- Audio processing produces actual waveforms and spectrograms.
- Supported audio detectors perform genuine inference.
- Explanation heatmaps originate from real model calculations.
- Content provenance verification reports actual verification status.
- Model disagreements and limitations are visible.
- Investigation reports contain real evidence.
- PDF reports can be downloaded.
- Evidence deletion works correctly.
- CPU-only mode works.
- Resource limits are enforced.
- Core automated tests pass.
- Documentation is complete.
- Deployment instructions are accurate.
- No core functionality relies on fabricated results.

Report unsupported and unverified modules separately.

## 56. Final delivery report

After implementation, provide:

1. Completed project summary.
2. Final repository structure.
3. Implemented forensic modules.
4. Supported media formats.
5. Installed detection models.
6. Model checkpoint sources.
7. Model licenses.
8. Hardware compatibility status.
9. CPU inference verification.
10. GPU inference status.
11. Actual detection evaluation results where available.
12. Actual inference performance measurements.
13. Metadata analysis verification.
14. Content provenance verification status.
15. Explainability verification.
16. Report generation verification.
17. Frontend and backend build results.
18. Automated test results.
19. Local startup commands.
20. Docker deployment instructions.
21. Public hosting instructions.
22. Known scientific limitations.
23. Unfinished or unverified functionality.

Clearly distinguish implemented, tested, untested and unavailable functionality.

Do not claim guaranteed authenticity detection, universal deepfake detection, legally certified forensic analysis or production readiness without appropriate independent validation.

Start building DeepTrace now.

Create the complete working repository, implement genuine forensic analysis and machine learning inference, execute available tests, resolve implementation errors and deliver a functional multimodal AI media investigation platform rather than returning only an implementation plan.