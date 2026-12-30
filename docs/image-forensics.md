# Image laboratory

1. Add a static JPEG, PNG, WebP, BMP or TIFF to an investigation. Record original dimensions in Metadata. TIFF preview may require finishing the analysis first.
2. Set resolution, JPEG quality and match similarity in Parameters. Run analysis. Resizing, RGB conversion and EXIF orientation affect all working layers. Compare the original download when pixel geometry matters.
3. Select a layer, adjust opacity, toggle side-by-side mode and pan with the pointer. Hover values refer to RGB on the working image under the overlay. The histogram counts each channel independently.
4. Export the selected layer and record settings in the notes. Avoid comparing auto-scaled colors across separate runs as absolute quantities.

ELA recompresses the working image and amplifies absolute channel differences by 12. Noise uses the grayscale residual after Gaussian smoothing. Variance uses a 15×15 neighborhood. FFT and DCT show log magnitudes. The Laplacian energy and eight-pixel grid highlight edges, which can occur naturally. ORB searches for similar descriptors at least 32 pixels apart and draws up to 100 candidate pairs. Repeating patterns, text, resizing and ordinary compression can all produce strong responses.
