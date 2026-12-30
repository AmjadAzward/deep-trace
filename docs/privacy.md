# Privacy and retention

The selected DeepTrace server receives uploads, notes and analysis settings. Running both services on loopback keeps those inputs on the workstation. Hosted mode transfers them to that server. Media analysis does not call external inference services. Installation and optional checkpoint downloads contact package hosts. Next.js tooling can collect framework telemetry unless NEXT_TELEMETRY_DISABLED=1 is set.

Original media can include invisible metadata. Location-related keys are filtered from the ordinary inspector. Names, notes, frame content and unconventional tags can still contain personal information. Check exported material manually. The application stores original files, hashes, analyses, report snapshots and activity until you delete them or case retention expires. One-hour cases expire from creation, with a periodic sweep that defers deletion while jobs are active.

Deletion removes application records and associated files. Database pages, filesystem snapshots, downloads and backups can persist. Camera analysis is local-only in keyless mode. It requires starting the camera, processes temporary JPEGs and discards them after inference. Stop the camera or leave the page to release the stream. No training occurs automatically.

## Public browser lab

The browser lab reads local files and computes findings in the tab. Running the optional image detector contacts Hugging Face for a pinned model and loads the ONNX runtime from the site. Normal web request metadata, including IP address, is visible to the serving hosts. The worker receives resized pixel data locally. Neither the source nor pixels are sent to the model host. The model checkpoint may persist in Cache Storage separately from investigation history.

Save locally stores a snapshot of the filename, type, size, creation time, SHA-256, measurements, any completed detector output and optionally notes. It excludes original files, frame images and audio samples. IndexedDB belongs to the current browser profile and site origin. There is no account sync or application-level encryption. Other users of that profile can read snapshots. Use Delete snapshot to remove an entry and Clear model cache to remove the checkpoint. Clearing site data can erase both. Downloads are independent copies.
