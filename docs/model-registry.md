# Registry workflow

The [catalog](../backend/app/registry.py) fixes the publisher path, immutable revision, size and SHA-256 for each ONNX graph. The client cannot supply a repository, local path or URL. Downloads use a temporary file, reject oversized streams, check the digest, then replace the installed graph. The worker lazily constructs up to three cached sessions using two intra-op threads. The Verify button clears the digest cache. Disabled graphs stay on disk.

For a new model, document its training objective, license, training population, output order, preprocessing and conversion. Confirm shapes and scores against the publisher implementation on representative authorized inputs before relying on it. A matching digest alone cannot establish scientific suitability.
