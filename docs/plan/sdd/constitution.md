# Project Constitution

These are the non-negotiable principles that govern every change made to this codebase. Any task, PR, or refactor that violates a principle below MUST be rejected at review.

## I. Specification First

Every feature begins with a written `spec.md` describing the user-facing WHAT and WHY. Implementation may only start after the spec is approved.

## II. Plan Before Code

Each spec has a matching `plan.md` describing the technical HOW: architecture, stack, data model, and contracts. The plan is the source of truth for engineers and downstream coding agents.

## III. Contracts Are Law

API endpoints and entity schemas defined under `contracts/` and `data-model.md` MUST NOT drift. Any change requires updating the contract first and regenerating dependent code.

## IV. Test-Backed Acceptance

Every task in `tasks.md` carries acceptance criteria. A task is only 'done' when an automated check (test, type-check, lint, or contract assertion) verifies its acceptance criteria.

## V. Traceability

Every line of production code must be traceable to a task, every task to a plan section, every plan section to a spec requirement, and every requirement to the original business problem captured below.

## Project Identity

- **Problem**: A Lambda that converts uploaded .docx files from S3 to PDF stopped working after the @shelf/aws-lambda-libreoffice package was upgraded from 7.2.0 to 7.3.0. convertTo now fails with "Cannot generate PDF preview for ..docx file". The task is to find the cause (including what the double dot means and whether passing the bare name 'document.docx' instead of a full path is involved) and to plan a fix that works on 7.3.0, restoring the PDF upload to S3 with the original metadata while keeping the rest of the handler behaviour unchanged.
- **Stack**: JavaScript (Node.js, ES module handler.mjs)
- **Frameworks**: @shelf/aws-lambda-libreoffice 7.3.0, AWS SDK for JavaScript (S3 client)
- **Storage**: AWS S3
- **Runtime target**: AWS Lambda (Node.js runtime) with the LibreOffice layer or package used by @shelf/aws-lambda-libreoffice
- **Plan id**: `2b01d2c6-810f-416c-811b-625d42bc28bb`
