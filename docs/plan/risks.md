# Risks

## risk-1 (High)

The root cause is still a hypothesis. Neither the handler.mjs source nor the 7.2.0 and 7.3.0 diff of lib/convert.js has been inspected. If the fix is applied from the hypothesis alone (for example passing /tmp/document.docx), the error could remain or change shape. The double dot may come from something else, such as how the library parses the name, an empty base name, or a failed LibreOffice run that the library reports with a misleading message. The customer would then believe the regression is fixed while it is not. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(4)](https://github.com/shelfio/aws-lambda-libreoffice/issues)

**Mitigation**: Before changing the handler, read the 7.2.0 and 7.3.0 tags of lib/convert.js and the release notes, and search the issue tracker for the same error. Write down the exact line that builds the message and how the name is derived. Reproduce the failure with 'document.docx' on 7.3.0, then change one thing (the full path) and confirm that the failure disappears. State the findings for R2 and R3 explicitly in the write-up.

## risk-2 (High)

Passing the full path /tmp/document.docx could break other behaviour. 7.3.0 may expect a bare file name and join it to /tmp itself. In that case a full path would produce a doubled path such as /tmp//tmp/document.docx, and canBeConvertedToPDF and convertTo could receive different forms of the name. The output location of the PDF could also differ from /tmp/document.pdf (R5), which would break the upload step. [(1)](https://github.com/shelfio/aws-lambda-libreoffice)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)[(5)](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html)

**Mitigation**: Confirm from the 7.3.0 source and the documented API which input form each function accepts and where it writes its output. Apply the same form to canBeConvertedToPDF and convertTo. After conversion, assert that /tmp/document.pdf exists and is non-empty before uploading, and fail with a clear error if it does not.

## risk-3 (Medium)

The PDF upload may lose the original object's metadata (R7), or copy it wrongly. The metadata must come from the original S3 object's head or get response, and it needs to be carried across at upload. Content-Type must be application/pdf, not copied from the .docx. Custom metadata keys can change case or be rejected if they are invalid. The fix could also accidentally alter the key replacement, for example if '.docx' appears elsewhere in fileKey and is replaced there.

**Mitigation**: Keep the upload code unchanged unless the diff shows it is affected. Replace only the trailing '.docx' suffix. Add a test that uploads a .docx with custom metadata and compares the metadata on the resulting .pdf object. Set ContentType to application/pdf explicitly.

## risk-4 (Medium)

The handler can regress in steps 1 to 8 while the conversion call is being fixed: the not-a-docx check, the canBeConvertedToPDF error, or the cleanup. Cleanup is the most exposed. If conversion throws, /tmp/document.docx and /tmp/document.pdf stay behind. A warm Lambda container reuses /tmp, so stale files can cause a later invocation to upload a previous user's PDF, or fill the /tmp storage limit.

**Mitigation**: Make cleanup run in a finally block (or equivalent) so it happens on failure as well as success, without changing the success behaviour. Check for and remove stale files at the start of each invocation. Test several consecutive invocations on the same container, including a failed one followed by a successful one. Test that the non-docx and cannot-convert errors still fire.

## risk-5 (Medium)

Other parts of the upgrade may also be incompatible with the runtime. 7.3.0 may require a different Node.js runtime, a different LibreOffice layer or binary version, or a different architecture (x86_64 vs arm64), or have other breaking changes. Fixing the name error could expose a second failure, such as a missing binary, a timeout, or insufficient memory or /tmp space for large documents. [(2)](https://github.com/shelfio/aws-lambda-libreoffice/releases)[(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)

**Mitigation**: Check the 7.3.0 release notes and README for runtime, layer and architecture requirements and compare them with the deployed Lambda. Test with small and large .docx files, and with a malformed one. Check the timeout, memory size and ephemeral storage settings against the results.

## risk-6 (Low)

The rollback fallback to 7.2.0 may hide the problem rather than solve it. An unpinned dependency range could pull 7.3.0 back in on the next build. Staying on 7.2.0 also leaves the customer on an older LibreOffice build that may lack later security fixes. The customer's goal is to stay on 7.3.0. [(3)](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice)

**Mitigation**: Pin the exact version in package.json and the lockfile whichever version is chosen. Use the 7.2.0 pin only as a documented temporary fallback, with a note to revisit it. Add an automated conversion test to the deploy pipeline so future upgrades are caught before release.

## risk-7 (Medium)

Uploaded .docx files are untrusted input processed by LibreOffice inside Lambda. The fileKey comes from a message body and is used as an S3 key without any stated validation. A caller who can send messages could request any object in the bucket, as long as its key ends in .docx, and receive a PDF written next to it. A crafted or malicious document could also hang or crash the conversion and run up cost.

**Mitigation**: Give the Lambda's IAM role least privilege: read only on the upload prefix and write only to the output prefix. Restrict who can send messages. Keep the existing .docx suffix check, and consider checking the key against an expected prefix as a separate change the customer approves. Set a function timeout and a concurrency limit, and alarm on errors and long durations.

## Sources

1. **[1]** shelfio/aws-lambda-libreoffice (GitHub repository and README) — [https://github.com/shelfio/aws-lambda-libreoffice](https://github.com/shelfio/aws-lambda-libreoffice) *(suggested by the model, not checked by web search)*
2. **[2]** aws-lambda-libreoffice releases and changelog (7.2.0 to 7.3.0) — [https://github.com/shelfio/aws-lambda-libreoffice/releases](https://github.com/shelfio/aws-lambda-libreoffice/releases) *(suggested by the model, not checked by web search)*
3. **[3]** @shelf/aws-lambda-libreoffice on npm — [https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice](https://www.npmjs.com/package/@shelf/aws-lambda-libreoffice) *(suggested by the model, not checked by web search)*
4. **[4]** aws-lambda-libreoffice issue tracker — [https://github.com/shelfio/aws-lambda-libreoffice/issues](https://github.com/shelfio/aws-lambda-libreoffice/issues) *(suggested by the model, not checked by web search)*
5. **[5]** LibreOffice command-line parameters (headless convert-to) — [https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html](https://help.libreoffice.org/latest/en-US/text/shared/guide/start_parameters.html) *(suggested by the model, not checked by web search)*

