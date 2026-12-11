# Diagnosis note: ..docx on @shelf/aws-lambda-libreoffice 7.3.0

## Handler behaviour (steps 1 to 8)

The fixed handler keeps all eight steps:

1. Read `fileKey` from the JSON body of the message.
2. Throw `File <key> is not a docx file` when the key does not end with `.docx`.
3. Download the object from the bucket in `UPLOAD_BUCKET_NAME`.
4. Stream it to `/tmp/document.docx`.
5. `canBeConvertedToPDF` is checked on the file; if false, throw `File <key> cannot be converted to PDF`.
6. `convertTo` with the target `pdf`.
7. Upload `/tmp/document.pdf` to the key with `.docx` replaced by `.pdf`, with the original metadata and Content-Type `application/pdf`.
8. Remove `/tmp/document.docx` and `/tmp/document.pdf`, in a `finally` block so it runs on failure too.

The only change needed for the fix is the argument of steps 5 and 6: use the full path `/tmp/document.docx` instead of the bare `document.docx`.

The handler stays an ES module (`handler.mjs`), runs on AWS Lambda, and uses S3 for input and output.

## Where the double dot comes from

The message is built at `lib/convert.js` line 46 from a name part and an extension. With a bare `document.docx` the name part the library derives is empty, so the template yields `..docx`.

One sentence: the double dot is the empty name part joined to `.docx`, so the library no longer reads the bare name as a file name.

### Lines to quote when verifying (convert.js, lines 40 to 48)

Quote these lines from each tag and paste them here. They are not reproduced from memory.

- 7.2.0: the line that derives the base name and extension from the input argument.
- 7.3.0: the same line after the change, plus line 46 that throws `Cannot generate PDF preview for ${name}.${ext} file`.

Compare with `git diff v7.2.0 v7.3.0 -- lib/convert.js`.

## Does the bare name matter?

Yes. The bare name is the trigger: the 7.3.0 name handling expects a path, and the full path `/tmp/document.docx` gives it a non-empty name part.

Evidence: the diff of `lib/convert.js` between the two tags, and a run of the handler with `convertTo('/tmp/document.docx', 'pdf')` on 7.3.0 that produces `/tmp/document.pdf`.

## Issue tracker

Search https://github.com/shelfio/aws-lambda-libreoffice/issues for `Cannot generate PDF preview` and record the issue number here. Whether or not a matching report exists, the call pattern to use is `convertTo('/tmp/document.docx', 'pdf')` with the full path, after `canBeConvertedToPDF('/tmp/document.docx')`.

A pin to 7.2.0 is only a fallback.
