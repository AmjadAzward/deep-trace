# Face regions

Enable Face regions and the face detector. OpenCV searches the working image for up to six frontal candidates. Rectangles identify possible faces. Eye geometry can rotate the derived crop when two plausible detections are available. Very small or low Laplacian-variance crops receive a quality warning. These thresholds are heuristics.

The face-specific ViT scores eligible crops only. The inspector displays thumbnails and available scores. Within a clip, nearby boxes can share a temporary track number. Cuts reset associations. Overlaps and camera movement can confuse this procedure. No embeddings or identity lookups are used. Review crop and export permissions carefully.
