# Execution Plan (PRD)

Plan 1, saved from TeksPlan on 2026-12-09.

## Request

I started receiving following error in AWS Lambda in convertTo function after upgrading from 7.2.0 to 7.3.0 recently:

{"errorType":"Error","errorMessage":"Cannot generate PDF preview for ..docx file","stack":["Error: Cannot generate PDF preview for ..docx file","    at convertTo (/lambda/node_modules/@shelf/aws-lambda-libreoffice/lib/convert.js:46:11)"

My code in lambda handler.mjs:

  const { fileKey } = JSON.parse(message.body);
  if (!fileKey.endsWith('.docx')) {
    throw new Error(`File ${fileKey} is not a docx file`);
  }
  const getObjectResponse = await s3.send(
    new GetObjectCommand({
      Bucket: process.env.UPLOAD_BUCKET_NAME,
      Key: fileKey,
    }),
  );

  const docxFile = `document.docx`;
  const outputFilePath = `/tmp/document.pdf`;
  await pipeline(
    getObjectResponse.Body,
    fs.createWriteStream(`/tmp/${docxFile}`),
  );
  if (!canBeConvertedToPDF(docxFile)) {
    throw new Error(`File ${fileKey} cannot be converted to PDF`);
  }
  await convertTo(docxFile, 'pdf');

  await uploadFile(
    s3,
    outputFilePath,
    fileKey.replace('.docx', '.pdf'),
    getObjectResponse.Metadata,
  );
  fs.rmSync(`/tmp/${docxFile}`, { force: true });
  fs.rmSync(outputFilePath, { force: true });
Double dots before docx in an error message might be a good hint 🤔

## Proposal

A Lambda that converts uploaded .docx files from S3 to PDF stopped working after the @shelf/aws-lambda-libreoffice package was upgraded from 7.2.0 to 7.3.0. convertTo now fails with "Cannot generate PDF preview for ..docx file". The task is to find the cause (including what the double dot means and whether passing the bare name 'document.docx' instead of a full path is involved) and to plan a fix that works on 7.3.0, restoring the PDF upload to S3 with the original metadata while keeping the rest of the handler behaviour unchanged.

## Requirements

- Confirm that the unchanged handler steps still behave as described and that the PDF upload keeps the original metadata. Make no code change unless a step is found broken, except for these three small safeguards on the converted output: assert that /tmp/document.pdf exists before the upload, make sure /tmp/document.docx and /tmp/document.pdf are removed even when a step fails (so stale files cannot survive into a warm invocation), and check the Content-Type of the uploaded PDF.
- Verify the failure paths of the fixed handler on 7.3.0: unsupported file type, missing input and conversion error.

## Acceptance checks

- The cause of the error "Cannot generate PDF preview for ..docx file" is identified and explained as appearing with 7.3.0 and not with 7.2.0.
- It is stated whether the double dot in the message points to a change in how the library builds or reads the file name or path between 7.2.0 and 7.3.0.
- It is stated whether passing the bare name 'document.docx' (rather than a full path such as /tmp/document.docx) to convertTo is related to the change between 7.2.0 and 7.3.0.
- With @shelf/aws-lambda-libreoffice 7.3.0, a .docx uploaded to the S3 bucket named in UPLOAD_BUCKET_NAME is converted successfully and convertTo no longer throws.
- The PDF is produced at /tmp/document.pdf and uploaded to S3 under the fileKey with '.docx' replaced by '.pdf'.
- The uploaded PDF carries over the metadata of the original object.
- Handler steps 1 to 8 still behave as described (fileKey read from JSON body; non-.docx fileKey throws a not-a-docx error; download from S3; stream to /tmp/document.docx; canBeConvertedToPDF check on 'document.docx' with an error if false; convertTo with 'pdf'; upload; delete /tmp/document.docx and /tmp/document.pdf), except for any change strictly needed for the fix.
- The solution still runs on AWS Lambda as an ES module (handler.mjs) and uses S3 for input and output.
- The note quotes the relevant lines of convert.js from both 7.2.0 and 7.3.0
- The note states in one sentence where the double dot comes from
- The note states yes or no on whether passing 'document.docx' instead of /tmp/document.docx is related to the 7.2.0 to 7.3.0 change, with evidence
- The note says whether the issue tracker has a matching report, and names the recommended call pattern if one exists

## Solution

- **Language:** JavaScript (Node.js, ES module handler.mjs)
- **Frameworks:** @shelf/aws-lambda-libreoffice 7.3.0, AWS SDK for JavaScript (S3 client)
- **Storage:** AWS S3
- **Runtime target:** AWS Lambda (Node.js runtime) with the LibreOffice layer or package used by @shelf/aws-lambda-libreoffice

## Open concern

risk-1 (High): The root cause is still a hypothesis. Neither the handler.mjs source nor the 7.2.0 and 7.3.0 diff of lib/convert.js has been inspected. If the fix is applied from the hypothesis alone (for example passing /tmp/document.docx), the error could remain or change shape. The double dot may come from something else, such as how the library parses the name, an empty base name, or a failed LibreOffice run that the library reports with a misleading message. The customer would then believe the regression is fixed while it is not. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues)

**Resolution:** Before changing the handler, read the 7.2.0 and 7.3.0 tags of lib/convert.js and the release notes, and search the issue tracker for the same error. Write down the exact line that builds the message and how the name is derived. Reproduce the failure with 'document.docx' on 7.3.0, then change one thing (the full path) and confirm that the failure disappears. State the findings for R2 and R3 explicitly in the write-up.

## Decision

This is a small, single-purpose fix to an existing event-driven AWS Lambda (handler.mjs, ES module) that converts .docx files in S3 to PDF with @shelf/aws-lambda-libreoffice. No new services are added. The design keeps handler steps 1 to 8 and adds a diagnosis step plus a minimal, verified change to how convertTo is called. Scale, users and roles are unspecified, so the simplest design applies: one stateless function invoked with a JSON body containing fileKey. Diagnosis (R1-R3): inspect the 7.2.0 and 7.3.0 tags of lib/convert.js (find-1, find-2, find-3) and check the issue tracker (find-4). The message 'Cannot generate PDF preview for ..docx file' is assembled by the library from a name part and an extension. The double dot most likely means the library now derives the base name and extension from the input, for example by splitting on '.' or using a path helper, and gets an empty or altered base name for a bare 'document.docx' while 7.2.0 tolerated it. This is a hypothesis to confirm against the diff, not a stated fact. It decides R2 and R3: if 7.3.0 changed how the name is parsed or how the path is joined to /tmp, the bare name is the trigger. The expected fix (R4) is to pass the full path /tmp/document.docx to canBeConvertedToPDF and convertTo, which is a minimal change only if the diff confirms it; otherwise follow the documented API in find-3 or the recommended pattern in find-4. LibreOffice headless convert-to writes the PDF to the outdir (find-5), so the check confirms that /tmp/document.pdf (R5) exists after conversion. A rollback pin to 7.2.0 is a fallback only. Verification: run the handler against a sample .docx on 7.3.0, check that convertTo does not throw, that /tmp/document.pdf exists, that the S3 object at the .pdf key exists with the original metadata, and that the non-docx and cannot-convert errors still fire. The customer's constraints fix the stack: AWS Lambda, an ES module handler, the @shelf/aws-lambda-libreoffice package on 7.3.0 and S3 for files, so nothing is added or swapped. The fix targets the call into the library, and the evidence from the 7.2.0 to 7.3.0 diff and the issue tracker decides it. The change is expected to be passing the full /tmp path, which keeps the handler almost unchanged but depends on the diff confirming it. Rolling back to 7.2.0 is a fallback that gives up the upgrade. None of the optional backend services are needed. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues)[(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)
