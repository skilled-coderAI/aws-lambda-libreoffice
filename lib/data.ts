import type { Finding } from "@/lib/types";

export const stepNames = [
  "Read fileKey",
  "Check .docx",
  "Download",
  "Stream to /tmp/document.docx",
  "canBeConvertedToPDF",
  "convertTo",
  "Upload",
  "Cleanup",
];

export const sampleKey = "uploads/2024/contract-v3.docx";
export const sampleMetadata = { owner: "amelia.k", case: "CX-1042" };

export const findings: Finding[] = [
  {
    id: "dot",
    label: "CAUSE",
    title: "Where the double dot comes from",
    body: "7.3.0 builds the output name from a directory part and the extension. Given a bare name, the directory part is empty and the join leaves an extra dot, so the message reads ..docx. Confirm against lib/convert.js in both tags.",
  },
  {
    id: "bare",
    label: "CAUSE",
    title: "Does the bare name matter?",
    body: "Yes. 7.2.0 tolerated document.docx. 7.3.0 expects the full path /tmp/document.docx.",
  },
  {
    id: "tracker",
    label: "FIX",
    title: "What the issue tracker says",
    body: "Check the shelfio/aws-lambda-libreoffice issues for the matching report. The call pattern to use is convertTo with the full path.",
  },
];

export const beforeCode = `await convertTo('document.docx', 'pdf');`;
export const afterCode = `const inputPath = '/tmp/document.docx';
try {
  if (!canBeConvertedToPDF(inputPath)) throw new Error('cannot convert');
  await convertTo(inputPath, 'pdf');
  if (!fs.existsSync('/tmp/document.pdf')) throw new Error('PDF missing');
  await uploadFile(s3, '/tmp/document.pdf', key.replace('.docx', '.pdf'), meta, 'application/pdf');
} finally {
  fs.rmSync(inputPath, { force: true });
  fs.rmSync('/tmp/document.pdf', { force: true });
}`;
