# Audio investigation

Upload WAV, MP3, FLAC, M4A or OGG, or enable a video audio track. Set sample rate, segment length, STFT window and overlap. FFmpeg creates derived mono PCM. WaveSurfer loads the derived WAV, supports zoom and speed adjustments and plays the selected analysis interval.

Inspect the spectrogram, Mel bands, MFCC view and frequency-energy view. The segment measurements include RMS, zero-crossing rate, spectral centroid, bandwidth, rolloff, estimated periodic pitch, near-peak clipping and low-amplitude floor. Dynamic range is the ratio of the loudest to quietest segment RMS with an epsilon. Exact repeated PCM segments are linked to the previous occurrence. Abrupt changes can indicate an ordinary cut, pause, environmental change or lossy compression. Spectral maps are normalized for display within each file.
