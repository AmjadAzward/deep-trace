# Video investigation

Choose MP4, MOV, AVI, MKV or WebM. Set an interval and sample cap before starting. The worker advances a decoder sequentially and retains sampled frames on disk. Times come from the decoder with a nominal frame-rate fallback. The first frame and later samples are listed in the timeline. All skipped frames and content beyond the cap remain unexamined.

Select a timestamp to seek, compare movement and review model output. The download arrow exports the selected working frame. The JSON export records timestamps, scene indices, face regions, scores and available changes. Step controls use nominal frame duration, which is approximate on variable-rate recordings. Browser playback depends on codec support.

The difference indicator uses mean absolute grayscale change at 320×180. A change above 0.32 starts a candidate scene. Motion maps show Farnebäck flow magnitude. Near duplicates, camera pans, lighting and compression can all trigger these measures. Scene summaries use maximum sampled image scores. No trained temporal or lip-sync model is active.

## Prioritize samples

Expand Highest image scores to jump to one of the five highest-scoring sampled frames. The viewer pauses playback and selects the corresponding frame and motion map. Ranking uses only the image classifier. It excludes face and audio scores and does not classify the clip as a whole. The list is absent if the run contains no scored image samples.
