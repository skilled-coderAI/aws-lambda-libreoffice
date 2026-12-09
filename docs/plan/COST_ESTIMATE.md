# AI Credit & Cost Estimate

Rough estimate of what it will cost to **build this plan end-to-end with a coding agent**. Computed deterministically by the Cost Estimator agent from per-task complexity, an iteration multiplier, and a default model price book. Tune the price book in your runtime config if you target a different model.

## Pricing Assumptions

- **Model class**: claude-sonnet-5-5
- **Input**: $2.00 / 1M tokens
- **Output**: $10.00 / 1M tokens
- **Iteration multiplier**: 2.5× (edit / test / repair rounds)
- **Credit unit**: 1 credit = $0.01 USD (typical SaaS coding-agent rate)

## Totals

- **Tasks costed**: 8
- **Tokens**: 180000 input + 90000 output = 270000 total

| Band | USD | Credits |
|---|---|---|
| Low (clean first pass) | $0.88 | 88 |
| Mid (typical)          | $1.26 | 126 |
| High (heavy debug)     | $2.02 | 202 |

## Per-Task Breakdown

| Task | Complexity | Input tok | Output tok | USD | Credits |
|---|---|---|---|---|---|
| `T1` — Diagnose the cause of the error: compare lib/convert.js between the 7.2.0 and 7.3.0 tags of @shelf/aws-lambda-libreoffice, find the code at line 46 that builds the 'Cannot generate PDF preview for ..docx file' message, and record how the file name and extension are derived in each version. Check the issue tracker for the same report. | M | 30000 | 15000 | $0.21 | 21 |
| `T3` — Pin @shelf/aws-lambda-libreoffice to the exact version 7.3.0, install it, and confirm that the project stays an ES module Lambda. This is done before any reproduction so that every later run uses 7.3.0. | S | 10000 | 5000 | $0.07 | 7 |
| `T2` — Reproduce the failure on 7.3.0 with a sample .docx, using the current handler unchanged, and confirm the error matches the customer's report. Also run the same sample on 7.2.0 as a control. | M | 30000 | 15000 | $0.21 | 21 |
| `T7` — Try the candidate calls on 7.3.0: the full path /tmp/document.docx for canBeConvertedToPDF and convertTo, plus any other pattern the diagnosis (T1) or the issue tracker identified. Record which one works. | M | 30000 | 15000 | $0.21 | 21 |
| `T4` — Change only the file-name or path argument that handler.mjs passes to canBeConvertedToPDF and convertTo, using the form confirmed in T7 (expected: the full path /tmp/document.docx). Leave steps 1 to 4, 7 and 8 as they are. | S | 10000 | 5000 | $0.07 | 7 |
| `T5` — Confirm that the unchanged handler steps still behave as described and that the PDF upload keeps the original metadata. Make no code change unless a step is found broken, except for these three small safeguards on the converted output: assert that /tmp/document.pdf exists before the upload, make sure /tmp/document.docx and /tmp/document.pdf are removed even when a step fails (so stale files cannot survive into a warm invocation), and check the Content-Type of the uploaded PDF. | S | 10000 | 5000 | $0.07 | 7 |
| `T6` — Verify the happy path end to end on 7.3.0 by running the handler against a sample .docx with custom S3 metadata. | M | 30000 | 15000 | $0.21 | 21 |
| `T8` — Verify the failure paths of the fixed handler on 7.3.0: unsupported file type, missing input and conversion error. | M | 30000 | 15000 | $0.21 | 21 |

## Notes

- Estimate covers downstream coding-agent token usage only. Excludes Rigsplan planning calls, human review, infrastructure, and third-party API costs. Iteration multiplier 2.5x reflects typical edit/test/repair rounds; the low band assumes a clean first pass, the high band assumes heavy debugging.
