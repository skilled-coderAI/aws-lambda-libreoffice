# Research & Decision Log

Evidence collected during planning. Each entry below is referenced by id from `plan.md`, `spec.md`, or `data-model.md`.

## Stack Decision Evidence

- Stack rationale cites [(1)](https://github.com/shelfio/aws-lambda-libreoffice)
- Stack rationale cites [(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)
- Stack rationale cites [(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)
- Stack rationale cites [(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues)
- Stack rationale cites [(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)

## Sources

1. **[1]** shelfio/aws-lambda-libreoffice (GitHub repository and README) — [https://github.com/shelfio/aws-lambda-libreoffice](https://github.com/shelfio/aws-lambda-libreoffice) *(suggested by the model, not checked by web search)*
2. **[2]** aws-lambda-libreoffice releases and changelog (7.2.0 to 7.3.0) — [https://github.com/shelfio/aws-lambda-libreoffice/releases](https://github.com/shelfio/aws-lambda-libreoffice/releases) *(suggested by the model, not checked by web search)*
3. **[3]** @shelf/aws-lambda-libreoffice on npm — [https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice) *(suggested by the model, not checked by web search)*
4. **[4]** aws-lambda-libreoffice issue tracker — [https://github.com/shelfio/aws-lambda-libreoffice/issues](https://github.com/shelfio/aws-lambda-libreoffice/issues) *(suggested by the model, not checked by web search)*
5. **[5]** LibreOffice command-line parameters (headless convert-to) — [https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html) *(suggested by the model, not checked by web search)*

## Citations

### [1] shelfio/aws-lambda-libreoffice (GitHub repository and README) — web (`find-1`)

- **Source**: [https://github.com/shelfio/aws-lambda-libreoffice](https://github.com/shelfio/aws-lambda-libreoffice)

> Source and README of the package that throws the error. Its compiled lib/convert.js comes from the TypeScript source, so the code that builds the 'Cannot generate PDF preview for ..docx file' message can be read here. The README usage examples show how convertTo and canBeConvertedToPDF expect the file name, and so show whether a bare name or a /tmp path is the intended input. Not yet read: the exact cause of the double dot is unconfirmed.

### [2] aws-lambda-libreoffice releases and changelog (7.2.0 to 7.3.0) — web (`find-2`)

- **Source**: [https://github.com/shelfio/aws-lambda-libreoffice/releases](https://github.com/shelfio/aws-lambda-libreoffice/releases)

> The release notes and the diff between the 7.2.0 and 7.3.0 tags show what changed in convert.js. They will show whether the file name or path handling changed, for example splitting the name from its extension or changing the working directory. That change would explain the '..docx' in the message and whether passing 'document.docx' instead of '/tmp/document.docx' now breaks.

### [3] @shelf/aws-lambda-libreoffice on npm — web (`find-3`)

- **Source**: [https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)

> Lists the published versions, including 7.2.0 and 7.3.0, and the documented API. It confirms the version to pin or roll back to as a fallback, and lets the fix be checked against the exact published package contents.

### [4] aws-lambda-libreoffice issue tracker — web (`find-4`)

- **Source**: [https://github.com/shelfio/aws-lambda-libreoffice/issues](https://github.com/shelfio/aws-lambda-libreoffice/issues)

> Search here for other reports of the same error after upgrading to 7.3.0. A known report would confirm the cause and a recommended call pattern, such as using a full /tmp path, before the customer changes the handler.

### [5] LibreOffice command-line parameters (headless convert-to) — web (`find-5`)

- **Source**: [https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)

> Documents the --headless, --convert-to and --outdir options that the wrapper relies on. It explains where the output PDF is written and why a wrongly built input name or output name makes conversion fail. This matters for ensuring the PDF lands at /tmp/document.pdf.

