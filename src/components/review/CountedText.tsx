import { useState } from "react";
import { fieldStyle } from "@/components/buttonStyles";
import { Field } from "@/components/DialogForm";

interface Props {
  name: string;
  label: string;
  rows: number;
  /** Most characters the application accepts. Going over is allowed, but shown. */
  limit: number;
  defaultValue: string;
}

/** A text box that counts characters the way the application does, spaces included. */
export function CountedText({ name, label, rows, limit, defaultValue }: Props) {
  const [length, setLength] = useState(defaultValue.trim().length);
  const over = length - limit;
  return (
    <div>
      <Field label={label}>
        <textarea
          name={name}
          rows={rows}
          defaultValue={defaultValue}
          onChange={(event) => setLength(event.target.value.trim().length)}
          className={`${fieldStyle} py-2.5`}
        />
      </Field>
      <p className={`mt-1 text-meta ${over > 0 ? "font-medium text-danger" : "text-muted"}`}>
        {length.toLocaleString("en-US")} of {limit.toLocaleString("en-US")} characters{over > 0 && `, ${over.toLocaleString("en-US")} over`}
      </p>
    </div>
  );
}
