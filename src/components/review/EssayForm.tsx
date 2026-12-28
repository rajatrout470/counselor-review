import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DialogForm } from "@/components/ui/DialogForm";
import { TextField, SelectField, TextAreaField } from "@/components/ui/Field";
import type { Essay, EssayStatus, Student } from "@/data/types";
import { ESSAY_STATUS_LABELS, getRules } from "@/logic/application";
import { firstName } from "@/logic/text";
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
      footer={essay && <Button variant="quietDanger" onClick={() => remove(essay.id)}>Delete</Button>}
      onSubmit={save}
      onClose={onClose}
    >
      <div className="grid gap-x-3 gap-y-4 md:grid-cols-[1fr_130px_200px]">
        <TextField label="Title" name="title" maxLength={200} autoComplete="off" defaultValue={essay?.title ?? missing?.title} />
        <TextField label="Character limit" type="number" inputMode="numeric" defaultValue={limit} onChange={(event) => setLimit(Number(event.target.value))} />
        <SelectField label="Status" name="status" defaultValue={essay?.status ?? "drafting"} options={ESSAY_STATUS_LABELS} />
      </div>
      <CountedText name="text" label="Draft" rows={12} limit={limit} defaultValue={essay?.text ?? ""} />
      <TextAreaField label={`Your feedback for ${firstName(student)}`} name="feedback" rows={3} maxLength={5000} defaultValue={essay?.feedback} />
    </DialogForm>
  );
}
