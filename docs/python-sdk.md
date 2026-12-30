# Python client

The development environment installs the SDK. For a separate virtual environment use pip install ./sdk/python. Set DEEPTRACE_KEY only when the target server requires a key.

```python
import os
from deeptrace import DeepTraceClient

with DeepTraceClient(api_key=os.getenv("DEEPTRACE_KEY")) as client:
    case = client.investigations.create(name="Review")
    item = client.evidence.upload(case.id, "frontend/public/range.png")
    print(client.evidence.metadata(item.id))
    job = client.analyze.image(evidence_id=item.id, explain=True)
    result = client.jobs.wait(job.id)
    if result.status == "Completed":
        report = client.reports.generate(case.id)
        with open(report.id + ".pdf", "xb") as stream:
            stream.write(client.reports.download(report.id))
```

Use client.analyze.video or client.analyze.audio with the corresponding evidence IDs. A wait timeout does not cancel server processing. Delete a case with client.investigations.delete(case.id) only after checking retention requirements.
