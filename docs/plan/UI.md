# UI Architecture & Business Logic Analysis

## 1. Frontend Stack

- **Framework**: No end-user UI. The request is a backend fix to an AWS Lambda (handler.mjs, ES module) that has no sign-in, no users and no screens. One small, optional read-only page is planned so a maintainer can check a conversion result by hand. It is plain HTML styled with Material Web components (@material/web, version 1.x).
- **State management**: None. The page keeps only the last check result in memory. The Lambda stays stateless.

**Design notes**: Library: Material Web components (@material/web ^1.0). Risk: it is in maintenance mode and Google has not brought Expressive to the web, so this is baseline Material 3, not Expressive. Seed colour #1F5FA8 (a calm engineering blue, chosen because the request names no brand). Scheme variant NEUTRAL (a dense maintainer tool), contrast level 0, light and dark. Define the colour, type and shape roles as CSS custom properties (--md-sys-color-primary and so on) and use only those in styles. The page is optional: the fix is judged by the Lambda checks in the business logic, not by this page. No login screen exists because the request has no sign-in. One icon style, Material Symbols outlined. Icons by meaning: check circle (success), error (failure), description (document), picture as pdf (PDF), refresh (run again). Status is always shown as an icon plus text, never colour alone.

## 2. Screens

### `screen-conversion-check` — Conversion check (`/`)

**Purpose**: Optional page for the maintainer who verifies the fix on version 7.3.0. They enter a fileKey and see the outcome of each handler step, from reading the key to deleting the temporary files, and whether the PDF was uploaded with the original metadata. It does not replace the Lambda checks. There is one role and no sign-in.

**User flow**:

1. Maintainer opens the page.
2. Types a fileKey that ends in .docx.
3. Presses Run check.
4. Sees each step marked passed or failed with an icon and text.
5. If a step failed, reads the error message in the banner, for example the not-a-docx error or the cannot-convert error.
6. Reads the result for the PDF key and the metadata comparison.
7. Presses Run check again for another file.

**Components used**: cmp-file-key-field, cmp-run-check-button, cmp-step-result-list, cmp-error-banner

**Entities**: upload_message, s3_object, tmp_file

**Layouts**:

| Window size | Navigation | Arrangement |
|---|---|---|
| compact | `top_app_bar` | One column with 16dp margins. The top app bar holds the title. Below it are the file key field, the Run check button, the error banner when shown, and the step list. |
| expanded | — | One centred column about 560dp wide with 24dp margins, so lines stay readable. The field and button sit in one row above the step list. There is no navigation because the page is the only screen. |

## 3. Shared Components

### `cmp-file-key-field` — File key field (input)

Takes the S3 fileKey. It has a visible label and shows an error with an icon and text when the key does not end in .docx, matching handler step 2.

**Material Design 3 component**: `text_field`

| Prop | Type | Required |
|---|---|---|
| `value` | `string` | true |
| `errorText` | `string` | false |
| `onChange` | `function` | true |

### `cmp-run-check-button` — Run check button (action)

The one filled button on the page. It starts the check and is disabled while a check runs.

**Material Design 3 component**: `button`

| Prop | Type | Required |
|---|---|---|
| `disabled` | `boolean` | false |
| `onPress` | `function` | true |

### `cmp-step-result-list` — Step result list (list)

Shows the eight handler steps in order. Each row has the step name, an icon and the text passed, failed or skipped. It also gives the PDF key and whether the metadata matches the original.

**Material Design 3 component**: `list`

| Prop | Type | Required |
|---|---|---|
| `steps` | `array` | true |
| `pdfKey` | `string` | false |
| `metadataMatches` | `boolean` | false |

### `cmp-error-banner` — Error banner (feedback)

Shows the failing step and the exact error text. It is a card rather than a catalog banner because the pack has none, so it uses the error_container role with an icon and text.

**Material Design 3 component**: `card`

| Prop | Type | Required |
|---|---|---|
| `message` | `string` | true |
| `stepName` | `string` | false |

## 4. Business Logic Analysis

A single stateless Lambda converts a .docx in S3 to a PDF in S3. It is invoked with a JSON body holding fileKey. After the @shelf/aws-lambda-libreoffice upgrade from 7.2.0 to 7.3.0, convertTo throws 'Cannot generate PDF preview for ..docx file'. The plan is: (1) diagnose by comparing lib/convert.js in the 7.2.0 and 7.3.0 tags and checking the library's issue tracker, because neither the library source nor handler.mjs was provided; (2) make the smallest change that works on 7.3.0; (3) verify. Working hypothesis, to be confirmed against the diff and not taken as fact: 7.3.0 changed how the library derives the base name and extension from its input, so the bare name 'document.docx' gives an empty or altered base name. That would explain the double dot and would make the bare name the trigger. The expected fix is to pass the full path /tmp/document.docx to canBeConvertedToPDF and convertTo. If the diff shows a different cause, follow the documented API instead. Pinning 7.2.0 is only a fallback. The rest of handler steps 1 to 8 stays as the customer described.

### Business Rules

- **`rule-body-file-key` — Read fileKey from the JSON body** *(Block)*: The handler reads fileKey from the JSON body of the incoming message (step 1). Behaviour is unchanged.
  - Entities: upload_message
  - Triggered by: Lambda invocation
- **`rule-docx-only` — Only .docx keys are accepted** *(Block)*: If fileKey does not end with '.docx', throw an error saying the file is not a docx file, before any download (step 2). Behaviour is unchanged.
  - Entities: upload_message
  - Triggered by: Lambda invocation
- **`rule-download-source` — Download from the configured bucket** *(Block)*: Download the object from the bucket named in UPLOAD_BUCKET_NAME, using fileKey as the key, and stream it to /tmp/document.docx (steps 3 and 4). Behaviour is unchanged.
  - Entities: s3_object, tmp_file
  - Triggered by: Valid fileKey
- **`rule-can-convert` — Check the file can be converted** *(Block)*: Call canBeConvertedToPDF on the input and throw an error saying the file cannot be converted to PDF if it returns false (step 5). The name passed follows the diagnosis: the check must use the same form (bare name or full path) as convertTo, so the two calls never disagree. The expected form is /tmp/document.docx.
  - Entities: tmp_file
  - Triggered by: File streamed to /tmp/document.docx
- **`rule-diagnose-cause` — Confirm the cause before changing code** *(Block)*: Before editing the handler, compare lib/convert.js between the 7.2.0 and 7.3.0 tags, around line 46, and check the issue tracker. Record in writing (a) why the message contains '..docx', that is, whether 7.3.0 builds or reads the name or path differently (R2), and (b) whether the bare 'document.docx' is the trigger (R3). Do not apply the full-path fix as a guess.
  - Entities: tmp_file
  - Triggered by: Start of the fix
- **`rule-full-path-input` — Pass the input in the form 7.3.0 accepts** *(Block)*: If the diagnosis confirms it, pass the full path /tmp/document.docx to canBeConvertedToPDF and convertTo, with target format 'pdf'. This is the only change to step 6 and is justified only by the confirmed cause. Otherwise use the form in the library's documentation.
  - Entities: tmp_file
  - Triggered by: Diagnosis confirms the name or path handling changed
- **`rule-pdf-output` — PDF must exist at /tmp/document.pdf** *(Block)*: After convertTo returns, /tmp/document.pdf must exist. If it does not, fail with a clear error and do not upload.
  - Entities: tmp_file
  - Triggered by: convertTo finished
- **`rule-upload-pdf-key` — Upload under the .pdf key with original metadata** *(Block)*: Upload /tmp/document.pdf under fileKey with '.docx' replaced by '.pdf', and carry over the metadata of the original object (step 7). The metadata comes from the original download response.
  - Entities: s3_object, tmp_file
  - Triggered by: PDF exists at /tmp/document.pdf
- **`rule-cleanup` — Delete temporary files** *(Warn)*: Delete /tmp/document.docx and /tmp/document.pdf (step 8). Cleanup should also run when an earlier step fails, so a reused Lambda container does not hold stale files. This is the one addition beyond the customer's description and is flagged as optional.
  - Entities: tmp_file
  - Triggered by: End of handler run, Any failure after download
- **`rule-stay-on-7-3-0` — Stay on 7.3.0** *(Info)*: The fix must work on @shelf/aws-lambda-libreoffice 7.3.0. A pin back to 7.2.0 is used only if no working change is found, and the reason is recorded.
  - Triggered by: Start of the fix, No working change found
### Workflows

#### `wf-diagnose` — Diagnose the 7.3.0 regression

**Trigger**: The convertTo error 'Cannot generate PDF preview for ..docx file' is reported after the upgrade from 7.2.0 to 7.3.0.

| # | Actor | Action | System response |
|---|---|---|---|
| 1 | Engineer | Open lib/convert.js at the 7.2.0 and 7.3.0 tags and compare how the file name, extension and path are built, especially near line 46. | The differences are listed. |
| 2 | Engineer | Check the library's issue tracker and release notes for 7.3.0. | Related reports or the documented usage are noted. |
| 3 | Engineer | Explain where the second dot comes from and whether a bare name triggers it. | The written cause answers R1, R2 and R3 and is confirmed or rejected against the diff. |

**Rules applied**: rule-diagnose-cause, rule-stay-on-7-3-0

#### `wf-convert` — Convert a .docx to a PDF in S3

**Trigger**: The Lambda receives a message whose JSON body contains fileKey.

| # | Actor | Action | System response |
|---|---|---|---|
| 1 | Lambda | Read fileKey from the JSON body and check that it ends with '.docx'. | If it does not, throw the not-a-docx error and stop. |
| 2 | Lambda | Download the object from the UPLOAD_BUCKET_NAME bucket and stream it to /tmp/document.docx. | The file is on disk and the original metadata is held. |
| 3 | Lambda | Run canBeConvertedToPDF on the input. | If false, throw the cannot-convert error and stop. |
| 4 | Lambda | Call convertTo with the input in the form confirmed by the diagnosis and target format 'pdf'. | convertTo no longer throws, and /tmp/document.pdf is written. |
| 5 | Lambda | Check that /tmp/document.pdf exists, then upload it under the fileKey with '.docx' replaced by '.pdf', with the original metadata. | The PDF object exists in S3 with the same metadata. |
| 6 | Lambda | Delete /tmp/document.docx and /tmp/document.pdf. | The temporary directory is clean. |

**Rules applied**: rule-body-file-key, rule-docx-only, rule-download-source, rule-can-convert, rule-full-path-input, rule-pdf-output, rule-upload-pdf-key, rule-cleanup

#### `wf-verify` — Verify the fix

**Trigger**: The handler change is ready.

| # | Actor | Action | System response |
|---|---|---|---|
| 1 | Engineer | Run the handler on 7.3.0 with a sample .docx key. | convertTo does not throw and /tmp/document.pdf exists. |
| 2 | Engineer | Look at the bucket for the .pdf key and compare its metadata with the original. | The PDF exists and the metadata matches. |
| 3 | Engineer | Run the handler with a key that is not .docx, and with a file that cannot be converted. | The not-a-docx error and the cannot-convert error still fire. |
| 4 | Engineer | Check that both temporary files are gone after the run. | The cleanup is confirmed. |

**Rules applied**: rule-docx-only, rule-can-convert, rule-pdf-output, rule-upload-pdf-key, rule-cleanup


## 5. Design System: Material Design 3

Every shared component above names the component it is built from, and every screen has a layout for each          window size class it supports. Build from these; do not invent components or token values.

### Theme

- **Source colour**: `#1F5FA8`
- **Colour scheme**: both

#### Colour roles

| Role | Value |
|---|---|
| `primary` | #1F5FA8 |
| `on_primary` | #FFFFFF |
| `primary_container` | #D6E3FF |
| `on_primary_container` | #001B3E |
| `error` | #BA1A1A |
| `on_error` | #FFFFFF |
| `error_container` | #FFDAD6 |
| `on_error_container` | #410002 |
| `surface` | #F9F9FF |
| `on_surface` | #191C20 |
| `on_surface_variant` | #43474E |
| `surface_container_low` | #F3F3FA |
| `surface_container_highest` | #E2E2E9 |
| `outline` | #73777F |
| `outline_variant` | #C3C6CF |

#### Type scale

| Role | Value |
|---|---|
| `headline_small` | Roboto 1.5rem (24/32), weight 400 |
| `title_medium` | Roboto 1rem (16/24), weight 500 |
| `body_large` | Roboto 1rem (16/24), weight 400 |
| `body_medium` | Roboto 0.875rem (14/20), weight 400 |
| `label_large` | Roboto 0.875rem (14/20), weight 500 |

#### Shape

| Role | Value |
|---|---|
| `extra_small` | 4px |
| `medium` | 12px |
| `full` | 9999px |

