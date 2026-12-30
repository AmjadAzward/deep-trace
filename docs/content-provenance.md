# Content credentials

Open Content credentials after ingestion. The [C2PA SDK](https://opensource.contentauthenticity.org/docs/tasks/read/) reads the local file with remote manifest fetching disabled. Review the overall SDK state, claim signature, signer trust, validation codes, assertion labels, action identifiers and ingredient count separately. A valid signature can coexist with an untrusted credential. Local trust configuration does not establish a globally accepted signer list.

Missing manifest means the reader did not find embedded credentials. Unsupported or unavailable results can reflect a format, SDK or validation error. Do not infer that an event occurred from a signature or that absence means fabrication. Review the [validation code reference](https://opensource.contentauthenticity.org/docs/manifest/reading/manifest-validation/).

Optional integration tests use the [official c2pa-rs fixtures](https://github.com/contentauth/c2pa-rs/tree/main/sdk/tests/fixtures). Point C2PA_FIXTURES at the local directory containing C.jpg, CA.jpg, E-sig-CA.jpg and no_manifest.jpg. These files are not redistributed.
