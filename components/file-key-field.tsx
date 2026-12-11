import { Field, Input } from "@/components/ui/input";

export function FileKeyField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field label="File key" htmlFor="file-key">
      <Input
        id="file-key"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="uploads/2024/contract-v3.docx"
        className="h-12 font-mono"
        autoComplete="off"
        spellCheck={false}
      />
    </Field>
  );
}
