# CLI

Start the local service and run make seed. Activate the virtual environment. To select another trusted service configure DEEPTRACE_URL and DEEPTRACE_KEY in your environment. The CLI stores uploads on the selected server. Each file command creates a new case unless --case is supplied.

```sh
source .venv/bin/activate
deeptrace models list
deeptrace analyze image artifacts/samples/range.png
deeptrace analyze video artifacts/samples/pattern.mp4
deeptrace analyze audio artifacts/samples/silence.wav
deeptrace metadata artifacts/samples/range.png
deeptrace provenance artifacts/samples/range.png
deeptrace jobs status JOB_ID
deeptrace report generate CASE_ID --output review.pdf
```

Replace JOB_ID and CASE_ID with IDs from a preceding response. The PDF writer refuses to overwrite an existing path. Check the returned job status before using results.
