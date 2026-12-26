"use client";

import type { Stage, StudentDetails, TargetDegree } from "@/data/types";
import { STAGE_LABELS } from "@/logic/caseload";
import { checkboxStyle, fieldStyle, selectStyle } from "./buttonStyles";
import { DialogForm, Field } from "./DialogForm";

const DEGREES: TargetDegree[] = ["MD", "DO", "MD/PhD"];

type NewDetails = StudentDetails & { gpa: string; graduation: string };

interface Props {
  /** The student being edited. Leave out to add a new one. */
  details?: StudentDetails;
  onSave: (details: NewDetails) => Promise<void>;
  onClose: () => void;
}

export function StudentForm({ details, onSave, onClose }: Props) {
  function submit(data: FormData) {
    const text = (key: string) => String(data.get(key) ?? "").trim();
    return onSave({
      name: text("name"),
      pronouns: text("pronouns"),
      stage: text("stage") as Stage,
      degree: text("degree") as TargetDegree,
      cycle: Number(text("cycle")),
      reapplicant: data.has("reapplicant"),
      status: text("status"),
      school: text("school"),
      major: text("major"),
      homeState: text("homeState") || null,
      gpa: text("gpa"),
      graduation: text("graduation"),
    });
  }

  return (
    <DialogForm
      title={details ? "Edit details" : "Add a student"}
      submitLabel={details ? "Save changes" : "Add student"}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-3.5 max-sm:grid-cols-1">
        <Field label="Name"><input name="name" autoComplete="off" required maxLength={100} defaultValue={details?.name} className={fieldStyle} /></Field>
        <Field label="Pronouns (optional)"><input name="pronouns" autoComplete="off" maxLength={40} defaultValue={details?.pronouns} className={fieldStyle} /></Field>
        <Field label="Stage">
          <select name="stage" defaultValue={details?.stage} className={selectStyle}>
            {Object.entries(STAGE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <Field label="Applying for">
          <select name="degree" defaultValue={details?.degree} className={selectStyle}>
            {DEGREES.map((degree) => <option key={degree}>{degree}</option>)}
          </select>
        </Field>
        <Field label="Application year">
          <input name="cycle" type="number" inputMode="numeric" defaultValue={details?.cycle ?? new Date().getFullYear() + 1} className={fieldStyle} />
        </Field>
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 self-end pointer-coarse:min-h-11">
          <input name="reapplicant" type="checkbox" defaultChecked={details?.reapplicant} className={checkboxStyle} />
          Has applied before
        </label>
      </div>

      <p className="mt-1 border-t border-line pt-4 font-medium">Background (optional)</p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-3.5 max-sm:grid-cols-1">
        <Field label="School"><input name="school" maxLength={200} defaultValue={details?.school} className={fieldStyle} /></Field>
        <Field label="Degree"><input name="major" maxLength={200} placeholder="BS Biology" defaultValue={details?.major} className={fieldStyle} /></Field>
        <Field label="Current status"><input name="status" maxLength={200} placeholder="Junior" defaultValue={details?.status} className={fieldStyle} /></Field>
        <Field label="Home state"><input name="homeState" maxLength={200} defaultValue={details?.homeState ?? ""} className={fieldStyle} /></Field>
        {!details && (
          <>
            <Field label="GPA"><input name="gpa" inputMode="decimal" placeholder="3.70" className={fieldStyle} /></Field>
            <Field label="Graduation"><input name="graduation" placeholder="2027-05" className={fieldStyle} /></Field>
          </>
        )}
      </div>
    </DialogForm>
  );
}
