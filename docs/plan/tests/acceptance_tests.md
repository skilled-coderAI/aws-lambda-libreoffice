# Acceptance Test Specifications

One test (or test group) per task. The coding agent implements these in the project's test framework before the task is closed.

## T01 — Diagnose the cause of the error: compare lib/convert.js between the 7.2.0 and 7.3.0 tags of @shelf/aws-lambda-libreoffice, find the code at line 46 that builds the 'Cannot generate PDF preview for ..docx file' message, and record how the file name and extension are derived in each version. Check the issue tracker for the same report. (`T1`)

- **Files under test**: docs/diagnosis.md
- **Components**: regression_diagnosis, converter_wrapper

### Acceptance criteria (must all hold)

- [ ] The note quotes the relevant lines of convert.js from both 7.2.0 and 7.3.0
- [ ] The note states in one sentence where the double dot comes from
- [ ] The note states yes or no on whether passing 'document.docx' instead of /tmp/document.docx is related to the 7.2.0 to 7.3.0 change, with evidence
- [ ] The note says whether the issue tracker has a matching report, and names the recommended call pattern if one exists

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T02 — Pin @shelf/aws-lambda-libreoffice to the exact version 7.3.0, install it, and confirm that the project stays an ES module Lambda. This is done before any reproduction so that every later run uses 7.3.0. (`T3`)

- **Files under test**: package.json, package-lock.json
- **Components**: converter_wrapper

### Acceptance criteria (must all hold)

- [ ] package.json lists @shelf/aws-lambda-libreoffice as exactly 7.3.0
- [ ] Installing from the lockfile resolves 7.3.0
- [ ] The handler file is still handler.mjs and still uses ES module import syntax

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T03 — Reproduce the failure on 7.3.0 with a sample .docx, using the current handler unchanged, and confirm the error matches the customer's report. Also run the same sample on 7.2.0 as a control. (`T2`)

- **Files under test**: docs/diagnosis.md
- **Components**: regression_diagnosis, handler, converter_wrapper, tmp_workspace

### Acceptance criteria (must all hold)

- [ ] The original call on 7.3.0 throws 'Cannot generate PDF preview for ..docx file' at lib/convert.js line 46
- [ ] The same sample on 7.2.0 (installed in a separate scratch folder, leaving package.json untouched) converts successfully
- [ ] If 7.2.0 cannot be run, the note states why and uses the 7.2.0 versus 7.3.0 convert.js comparison from T1 as the evidence instead; this does not block later tasks

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T04 — Try the candidate calls on 7.3.0: the full path /tmp/document.docx for canBeConvertedToPDF and convertTo, plus any other pattern the diagnosis (T1) or the issue tracker identified. Record which one works. (`T7`)

- **Files under test**: docs/diagnosis.md
- **Components**: regression_diagnosis, converter_wrapper, tmp_workspace

### Acceptance criteria (must all hold)

- [ ] At least one candidate call on 7.3.0 produces /tmp/document.pdf without throwing
- [ ] Each candidate tried is listed with its result (works or the error thrown)
- [ ] The note records which call form to use in the fix
- [ ] If no candidate works, the note says so and proposes the rollback to 7.2.0 as a fallback only, for the customer to decide

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T05 — Change only the file-name or path argument that handler.mjs passes to canBeConvertedToPDF and convertTo, using the form confirmed in T7 (expected: the full path /tmp/document.docx). Leave steps 1 to 4, 7 and 8 as they are. (`T4`)

- **Files under test**: handler.mjs
- **Components**: handler, converter_wrapper, tmp_workspace

### Acceptance criteria (must all hold)

- [ ] canBeConvertedToPDF is still called and still throws the cannot-be-converted error when it returns false
- [ ] convertTo is called with the confirmed argument and the target format 'pdf'
- [ ] The diff to handler.mjs touches only the argument changed for the fix
- [ ] The file still uses ES module syntax

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T06 — Confirm that the unchanged handler steps still behave as described and that the PDF upload keeps the original metadata. Make no code change unless a step is found broken, except for these three small safeguards on the converted output: assert that /tmp/document.pdf exists before the upload, make sure /tmp/document.docx and /tmp/document.pdf are removed even when a step fails (so stale files cannot survive into a warm invocation), and check the Content-Type of the uploaded PDF. (`T5`)

- **Files under test**: handler.mjs
- **Components**: handler, s3_io, tmp_workspace

### Acceptance criteria (must all hold)

- [ ] fileKey is read from the JSON body of the incoming message
- [ ] A fileKey that does not end with '.docx' throws a not-a-docx error
- [ ] The object is downloaded from the bucket in UPLOAD_BUCKET_NAME using fileKey as the key
- [ ] The object is streamed to /tmp/document.docx
- [ ] The PDF is uploaded under the key with '.docx' replaced by '.pdf', with the original object's metadata
- [ ] If /tmp/document.pdf is missing after convertTo, the handler throws a clear error before any upload
- [ ] /tmp/document.docx and /tmp/document.pdf are deleted at the end, also when conversion or upload fails, and a leftover file from an earlier run is not uploaded
- [ ] The uploaded PDF has Content-Type application/pdf, or the note records that the existing handler did not set it and that changing it is out of scope for the minimal fix
- [ ] Apart from the three safeguards, the diff to handler.mjs is empty

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T07 — Verify the happy path end to end on 7.3.0 by running the handler against a sample .docx with custom S3 metadata. (`T6`)

- **Files under test**: docs/diagnosis.md
- **Components**: regression_diagnosis, handler, s3_io, tmp_workspace, converter_wrapper

### Acceptance criteria (must all hold)

- [ ] On 7.3.0, convertTo does not throw for the sample .docx
- [ ] /tmp/document.pdf exists after conversion
- [ ] The S3 object at the .pdf key exists and its metadata equals that of the original object
- [ ] /tmp/document.docx and /tmp/document.pdf no longer exist after the run
- [ ] Running the handler a second time in the same warm environment also succeeds
- [ ] The note states that rolling back to 7.2.0 is only a fallback and was not needed

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

## T08 — Verify the failure paths of the fixed handler on 7.3.0: unsupported file type, missing input and conversion error. (`T8`)

- **Files under test**: docs/diagnosis.md
- **Components**: regression_diagnosis, handler, s3_io, tmp_workspace

### Acceptance criteria (must all hold)

- [ ] The non-.docx key throws the not-a-docx error and nothing is uploaded
- [ ] A key that does not exist in the bucket fails with the S3 error and leaves no files in /tmp
- [ ] The unconvertible file throws the cannot-be-converted error and nothing is uploaded
- [ ] After each failure, /tmp/document.docx and /tmp/document.pdf do not exist

**Required automated checks:**

- [ ] Unit / integration test covering each criterion above.
- [ ] Test fails before the task is implemented (red).
- [ ] Test passes after the task is implemented (green).
- [ ] Test is wired into the project's standard test command.

