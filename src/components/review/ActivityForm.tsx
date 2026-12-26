import { useState } from "react";
import { buttonStyles, checkboxStyle, fieldStyle, selectStyle } from "@/components/buttonStyles";
import { DialogForm, Field } from "@/components/DialogForm";
import type { Student, WorkActivity } from "@/data/types";
import { ACTIVITY_TYPES, getRules } from "@/logic/application";
import { changes, errorMessage, type Change } from "@/store/api";
import { showToast } from "@/store/toast";
import { CountedText } from "./CountedText";

interface Props {
  student: Student;
  /** Null to add one. */
  activity: WorkActivity | null;
  onSave: (message: string, change: Change) => Promise<void>;
  onClose: () => void;
}

/** One entry in Work and Activities, with prompts for writing it well. */
export function ActivityForm({ student, activity, onSave, onClose }: Props) {
  const rules = getRules(student);
  const [isMeaningful, setIsMeaningful] = useState(activity?.isMeaningful ?? false);
  const others = student.activities.filter((a) => a.isMeaningful && a.id !== activity?.id).length;

  async function save(data: FormData) {
    const text = (key: string) => String(data.get(key) ?? "").trim();
    if (!text("name")) throw new Error("Add a name.");
    if (text("hours") && !/^\d+$/.test(text("hours"))) throw new Error("Enter the hours as a whole number.");
    if (isMeaningful && others >= rules.maxMeaningful && rules.maxMeaningful > 0 && !activity?.isMeaningful) {
      throw new Error(`${rules.maxMeaningful} are already marked most meaningful. Unmark one first.`);
    }
    await onSave("Activity saved.", changes.activity({
      type: text("type"),
      name: text("name"),
      organization: text("organization"),
      hours: text("hours") ? Number(text("hours")) : null,
      description: text("description"),
      isMeaningful,
      // Kept when unmarked, in case they change their mind.
      whyMeaningful: isMeaningful && rules.maxMeaningful > 0 ? text("whyMeaningful") : (activity?.whyMeaningful ?? ""),
    }, activity?.id));
  }

  async function remove(id: string) {
    try {
      await onSave("Activity deleted.", changes.removeActivity(id));
      onClose();
    } catch (error) {
      showToast({ message: errorMessage(error), isError: true });
    }
  }

  return (
    <DialogForm
      title={activity ? activity.name : "Add an activity"}
      submitLabel="Save"
      isLong
      footer={activity && <button type="button" className={buttonStyles.quietDanger} onClick={() => remove(activity.id)}>Delete</button>}
      onSubmit={save}
      onClose={onClose}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Name"><input name="name" maxLength={200} autoComplete="off" defaultValue={activity?.name} className={fieldStyle} /></Field>
        <Field label="Organization"><input name="organization" maxLength={200} autoComplete="off" defaultValue={activity?.organization} className={fieldStyle} /></Field>
        <Field label="Type">
          <select name="type" defaultValue={activity?.type} className={selectStyle}>
            {ACTIVITY_TYPES.map((type) => <option key={type}>{type}</option>)}
          </select>
        </Field>
        <Field label="Total hours"><input name="hours" inputMode="numeric" autoComplete="off" defaultValue={activity?.hours ?? ""} className={fieldStyle} /></Field>
      </div>
      <div>
        <CountedText name="description" label="Description" rows={6} limit={rules.descriptionLimit} defaultValue={activity?.description ?? ""} />
        <p className="text-meta text-muted">Ask: what did you do yourself, who did it help, and what do you do differently now?</p>
      </div>
      {rules.maxMeaningful > 0 && (
        <label className="flex min-h-10 cursor-pointer items-center gap-3 pointer-coarse:min-h-11">
          <input type="checkbox" checked={isMeaningful} onChange={(event) => setIsMeaningful(event.target.checked)} className={checkboxStyle} />
          One of their {rules.maxMeaningful} most meaningful
        </label>
      )}
      {isMeaningful && rules.maxMeaningful > 0 && (
        <CountedText name="whyMeaningful" label="Why it mattered" rows={5} limit={rules.meaningfulLimit} defaultValue={activity?.whyMeaningful ?? ""} />
      )}
    </DialogForm>
  );
}
