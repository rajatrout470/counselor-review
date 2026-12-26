import { useState } from "react";
import { buttonStyles, fieldStyle, selectStyle } from "@/components/buttonStyles";
import { DialogForm, Field } from "@/components/DialogForm";
import type { Essay, EssayStatus, Student } from "@/data/types";
import { ESSAY_STATUS_LABELS, getRules } from "@/logic/application";
import { errorMessage, changes, type Change } from "@/store/api";
import { showToast } from "@/store/toast";
import { CountedText } from "./CountedText";

interface Props {
  student: Student;
  /** Null to add one. */
  essay: Essay | null;
  onSave: (message: string, change: Change) => Promise<void>;
  onClose: () => void;
}

/** Reads a draft, leaves feedback and moves it on. */
export function EssayForm({ student, essay, onSave, onClose }: Props) {
  // Suggests the next essay the application asks for, then secondaries.
  const missing = getRules(student).essays.find((e) => !student.essays.some((s) => s.title === e.title));
  const [limit, setLimit] = useState(essay?.limit ?? missing?.limit ?? 2000);

  async function save(data: FormData) {
    const text = (key: string) => String(data.get(key) ?? "").trim();
    if (!text("title")) throw new Error("Add a title.");
    if (!Number.isInteger(limit) || limit < 1 || limit > 20_000) throw new Error("Enter a character limit up to 20,000.");
    const status = text("status") as EssayStatus;
    await onSave("Essay saved.", changes.essay({ title: text("title"), limit, status, text: text("text"), feedback: text("feedback") }, essay?.id));
  }

  async function remove(id: string) {
    try {
      await onSave("Essay deleted.", changes.removeEssay(id));
      onClose();
    } catch (error) {
      showToast({ message: errorMessage(error), isError: true });
    }
  }

  return (
    <DialogForm
      title={essay ? essay.title : "Add an essay"}
      submitLabel="Save"
      isLong
      footer={essay && <button type="button" className={buttonStyles.quietDanger} onClick={() => remove(essay.id)}>Delete</button>}
      onSubmit={save}
      onClose={onClose}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_130px_200px]">
        <Field label="Title"><input name="title" maxLength={200} autoComplete="off" defaultValue={essay?.title ?? missing?.title} className={fieldStyle} /></Field>
        <Field label="Character limit">
          <input type="number" inputMode="numeric" defaultValue={limit} onChange={(event) => setLimit(Number(event.target.value))} className={fieldStyle} />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={essay?.status ?? "drafting"} className={selectStyle}>
            {Object.entries(ESSAY_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
      </div>
      <CountedText name="text" label="Draft" rows={12} limit={limit} defaultValue={essay?.text ?? ""} />
      <Field label={`Your feedback for ${student.name.split(" ")[0]}`}>
        <textarea name="feedback" rows={3} maxLength={5000} defaultValue={essay?.feedback} className={`${fieldStyle} py-2.5`} />
      </Field>
    </DialogForm>
  );
}
