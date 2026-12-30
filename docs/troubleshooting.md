# Troubleshooting

| Symptom | Check |
|---|---|
| Connection failed | Visit http://127.0.0.1:8000/api/v1/health directly. Verify API_ORIGIN at frontend build time. |
| 401 or 403 | Use the assigned key. Check SITE_URL, browser origin and secure-cookie settings. Clear the session before switching owners. |
| Upload rejected | Verify the extension, MIME declaration, byte signature, duration, pixel count and Content-Length. Animated or multipage images are rejected. |
| Video or audio will not play | Browser support varies by codec. Use derived frame downloads or the mono analysis track. Preserve the original when creating a compatible review copy. |
| Detector absent | Run make models-list, review the license and install explicitly. Verify the digest and runtime provider. |
| Slow analysis | Reduce frame count and resolution, disable occlusion and check memory in Settings. |
| Queued indefinitely | Check docker compose ps and docker compose logs worker. Confirm REDIS_URL and shared storage match both services. |
| Report missing | Evidence deletion invalidates case reports. Downloaded copies persist separately. |
| Incorrect or inconsistent scores | Recheck input quality, training domain, configuration, thresholds and coverage. Document contradictory observations. |
