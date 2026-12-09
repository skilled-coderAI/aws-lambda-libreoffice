# Quickstart

Smallest path from a fresh clone to seeing the feature work end-to-end. Use this to verify the implementation matches `spec.md` before declaring tasks complete. Every command below MUST succeed on a clean machine.

## 1. Prerequisites

- Language toolchain for **JavaScript (Node.js, ES module handler.mjs)** installed.
- Framework(s) available: @shelf/aws-lambda-libreoffice 7.3.0, AWS SDK for JavaScript (S3 client).
- Storage backend ready: **AWS S3**.
- `.env` populated from `.env.example` (no real secrets committed).

## 2. One-Command Bootstrap

```bash
npm install && npm run bootstrap
```

This MUST install all dependencies, run database migrations, and load the seed dataset described below. If it does not, add a top-level `bootstrap` script that wires those steps together.

## 3. Seed Data

The bootstrap step loads a minimal fixture set covering every entity in `data-model.md`. At minimum, seed at least one row for each of:

- `upload_message` — UploadMessage
- `s3_object` — S3Object
- `tmp_file` — TmpFile

Fixtures live under `tests/fixtures/` and are loaded by the bootstrap script.

## 4. Run in Development

```bash
npm run dev
```

## 5. Smoke Test

Run the project's test command — it MUST exit zero before any task is considered done:

```bash
npm test
```

Then walk through each primary workflow manually:

### Diagnose the 7.3.0 regression (`wf-diagnose`)

**Trigger**: The convertTo error 'Cannot generate PDF preview for ..docx file' is reported after the upgrade from 7.2.0 to 7.3.0.

1. **Engineer** → Open lib/convert.js at the 7.2.0 and 7.3.0 tags and compare how the file name, extension and path are built, especially near line 46. *(system: The differences are listed.)*
2. **Engineer** → Check the library's issue tracker and release notes for 7.3.0. *(system: Related reports or the documented usage are noted.)*
3. **Engineer** → Explain where the second dot comes from and whether a bare name triggers it. *(system: The written cause answers R1, R2 and R3 and is confirmed or rejected against the diff.)*

### Convert a .docx to a PDF in S3 (`wf-convert`)

**Trigger**: The Lambda receives a message whose JSON body contains fileKey.

1. **Lambda** → Read fileKey from the JSON body and check that it ends with '.docx'. *(system: If it does not, throw the not-a-docx error and stop.)*
2. **Lambda** → Download the object from the UPLOAD_BUCKET_NAME bucket and stream it to /tmp/document.docx. *(system: The file is on disk and the original metadata is held.)*
3. **Lambda** → Run canBeConvertedToPDF on the input. *(system: If false, throw the cannot-convert error and stop.)*
4. **Lambda** → Call convertTo with the input in the form confirmed by the diagnosis and target format 'pdf'. *(system: convertTo no longer throws, and /tmp/document.pdf is written.)*
5. **Lambda** → Check that /tmp/document.pdf exists, then upload it under the fileKey with '.docx' replaced by '.pdf', with the original metadata. *(system: The PDF object exists in S3 with the same metadata.)*
6. **Lambda** → Delete /tmp/document.docx and /tmp/document.pdf. *(system: The temporary directory is clean.)*

### Verify the fix (`wf-verify`)

**Trigger**: The handler change is ready.

1. **Engineer** → Run the handler on 7.3.0 with a sample .docx key. *(system: convertTo does not throw and /tmp/document.pdf exists.)*
2. **Engineer** → Look at the bucket for the .pdf key and compare its metadata with the original. *(system: The PDF exists and the metadata matches.)*
3. **Engineer** → Run the handler with a key that is not .docx, and with a file that cannot be converted. *(system: The not-a-docx error and the cannot-convert error still fire.)*
4. **Engineer** → Check that both temporary files are gone after the run. *(system: The cleanup is confirmed.)*

## 6. Verification Checklist

- [ ] The cause of the error "Cannot generate PDF preview for ..docx file" is identified and explained as appearing with 7.3.0 and not with 7.2.0.
- [ ] It is stated whether the double dot in the message points to a change in how the library builds or reads the file name or path between 7.2.0 and 7.3.0.
- [ ] It is stated whether passing the bare name 'document.docx' (rather than a full path such as /tmp/document.docx) to convertTo is related to the change between 7.2.0 and 7.3.0.
- [ ] With @shelf/aws-lambda-libreoffice 7.3.0, a .docx uploaded to the S3 bucket named in UPLOAD_BUCKET_NAME is converted successfully and convertTo no longer throws.
- [ ] The PDF is produced at /tmp/document.pdf and uploaded to S3 under the fileKey with '.docx' replaced by '.pdf'.
- [ ] The uploaded PDF carries over the metadata of the original object.
- [ ] Handler steps 1 to 8 still behave as described (fileKey read from JSON body; non-.docx fileKey throws a not-a-docx error; download from S3; stream to /tmp/document.docx; canBeConvertedToPDF check on 'document.docx' with an error if false; convertTo with 'pdf'; upload; delete /tmp/document.docx and /tmp/document.pdf), except for any change strictly needed for the fix.
- [ ] The solution still runs on AWS Lambda as an ES module (handler.mjs) and uses S3 for input and output.

## 7. Related Documents

- `spec.md` — WHAT the system does and WHY.
- `plan.md` — HOW it is built (architecture, stack).
- `data-model.md` — authoritative entity schema.
- `contracts/` — binding API contracts (one file per endpoint).
- `tasks.md` — ordered execution plan.
- `../../../tests/acceptance_tests.md` — per-task acceptance tests.
- `../../../tests/contract_tests.md` — per-endpoint contract tests.
- `../../../AGENTS.md` — coding-agent conventions and commands.
- `../../../COST_ESTIMATE.md` — projected AI-credit cost to build.
