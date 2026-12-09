# Data Model

Entities, fields, and relationships. This is the authoritative schema for the implementation. Migrations or ORM models MUST be derived from this file.

## `upload_message` — UploadMessage

| Field | Type | Required | Notes |
|---|---|---|---|
| `body` | `JSON string` | true | Incoming message body, parsed in step 1 |
| `fileKey` | `string` | true | S3 key of the uploaded file; must end with '.docx' or the handler throws a not-a-docx error |

## `s3_object` — S3Object

| Field | Type | Required | Notes |
|---|---|---|---|
| `bucket` | `string` | true | From the UPLOAD_BUCKET_NAME environment variable |
| `key` | `string` | true | fileKey for the source; the same key with '.docx' replaced by '.pdf' for the output |
| `metadata` | `map<string,string>` | false | Metadata of the original object, carried over to the PDF |
| `body` | `stream` | true | Streamed to /tmp/document.docx on input; /tmp/document.pdf on output |

## `tmp_file` — TmpFile [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)

| Field | Type | Required | Notes |
|---|---|---|---|
| `input_path` | `string` | true | /tmp/document.docx; handler passes 'document.docx' today, and the diagnosis decides whether the full path is needed on 7.3.0 |
| `output_path` | `string` | true | /tmp/document.pdf, expected after convertTo; deleted with the input at the end |

