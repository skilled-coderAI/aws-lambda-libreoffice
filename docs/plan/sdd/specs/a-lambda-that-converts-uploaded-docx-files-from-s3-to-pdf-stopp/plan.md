# Implementation Plan

> **How** the system meets `spec.md`. The downstream coding agent treats this document as binding.

## 1. Stack

- **Language**: JavaScript (Node.js, ES module handler.mjs)
- **Frameworks**: @shelf/aws-lambda-libreoffice 7.3.0, AWS SDK for JavaScript (S3 client)
- **Storage**: AWS S3
- **Runtime target**: AWS Lambda (Node.js runtime) with the LibreOffice layer or package used by @shelf/aws-lambda-libreoffice

**Rationale**: The customer's constraints fix the stack: AWS Lambda, an ES module handler, the @shelf/aws-lambda-libreoffice package on 7.3.0 and S3 for files, so nothing is added or swapped. The fix targets the call into the library, and the evidence from the 7.2.0 to 7.3.0 diff and the issue tracker decides it. The change is expected to be passing the full /tmp path, which keeps the handler almost unchanged but depends on the diff confirming it. Rolling back to 7.2.0 is a fallback that gives up the upgrade. None of the optional backend services are needed. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues)[(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)

## 2. Architecture

This is a small, single-purpose fix to an existing event-driven AWS Lambda (handler.mjs, ES module) that converts .docx files in S3 to PDF with @shelf/aws-lambda-libreoffice. No new services are added. The design keeps handler steps 1 to 8 and adds a diagnosis step plus a minimal, verified change to how convertTo is called. Scale, users and roles are unspecified, so the simplest design applies: one stateless function invoked with a JSON body containing fileKey. Diagnosis (R1-R3): inspect the 7.2.0 and 7.3.0 tags of lib/convert.js (find-1, find-2, find-3) and check the issue tracker (find-4). The message 'Cannot generate PDF preview for ..docx file' is assembled by the library from a name part and an extension. The double dot most likely means the library now derives the base name and extension from the input, for example by splitting on '.' or using a path helper, and gets an empty or altered base name for a bare 'document.docx' while 7.2.0 tolerated it. This is a hypothesis to confirm against the diff, not a stated fact. It decides R2 and R3: if 7.3.0 changed how the name is parsed or how the path is joined to /tmp, the bare name is the trigger. The expected fix (R4) is to pass the full path /tmp/document.docx to canBeConvertedToPDF and convertTo, which is a minimal change only if the diff confirms it; otherwise follow the documented API in find-3 or the recommended pattern in find-4. LibreOffice headless convert-to writes the PDF to the outdir (find-5), so the check confirms that /tmp/document.pdf (R5) exists after conversion. A rollback pin to 7.2.0 is a fallback only. Verification: run the handler against a sample .docx on 7.3.0, check that convertTo does not throw, that /tmp/document.pdf exists, that the S3 object at the .pdf key exists with the original metadata, and that the non-docx and cannot-convert errors still fire.

```mermaid
flowchart TD
  Msg[Incoming message with JSON body fileKey] --> H[handler.mjs]
  H -->|download, upload with metadata| S3[(S3 bucket UPLOAD_BUCKET_NAME)]
  H -->|stream /tmp/document.docx| T[/tmp workspace/]
  H -->|canBeConvertedToPDF, convertTo pdf| L[aws-lambda-libreoffice 7.3.0]
  L -->|writes /tmp/document.pdf| T
  D[Regression diagnosis] -.compares 7.2.0 vs 7.3.0.-> L
  D -.verifies fix.-> H
```

### Components

- **Lambda handler (handler.mjs)** (`handler`) — Orchestrates steps 1 to 8: parses fileKey from the JSON body, rejects non-.docx keys, downloads from S3, streams to /tmp/document.docx, checks convertibility, converts, uploads the PDF with the original metadata, and cleans up /tmp. The only change allowed is the file-name or path argument passed to the library, if the diagnosis shows it is needed. [(1)](https://github.com/shelfio/aws-lambda-libreoffice) *(depends on: s3_io, converter_wrapper, tmp_workspace)*
- **LibreOffice conversion library (@shelf/aws-lambda-libreoffice 7.3.0)** (`converter_wrapper`) — Provides canBeConvertedToPDF and convertTo, which run headless LibreOffice to produce the PDF in /tmp. The cause of the regression lies in how 7.3.0 builds or reads the file name or path. It stays on 7.3.0 and is pinned to the exact version. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html) *(depends on: tmp_workspace)*
- **S3 input/output access** (`s3_io`) — Reads the original object and its metadata from the bucket in UPLOAD_BUCKET_NAME, and writes the PDF to the key with .docx replaced by .pdf, carrying over the original metadata. *(depends on: —)*
- **Lambda /tmp workspace** (`tmp_workspace`) — Holds /tmp/document.docx and /tmp/document.pdf during one invocation. Both files are deleted at the end of the run. *(depends on: —)*
- **Regression diagnosis and verification** (`regression_diagnosis`) — A one-off investigation, not a runtime component. It compares 7.2.0 and 7.3.0 convert.js, explains the double dot, decides whether the bare file name is related, and then verifies the fix with a sample .docx on 7.3.0. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues) *(depends on: converter_wrapper, handler)*

## 3. Cross-References

- See `data-model.md` for entity definitions.
- See `contracts/` for binding API contracts.
- See `tasks.md` for the ordered execution plan.
- See `research.md` for citations and decision evidence.
