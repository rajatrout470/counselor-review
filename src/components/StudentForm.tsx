"use client";

import type { Stage, StudentDetails, TargetDegree } from "@/data/types";
import { STAGE_LABELS } from "@/logic/caseload";
import { DialogForm } from "./ui/DialogForm";
import { CheckboxField, TextField, SelectField } from "./ui/Field";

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
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1">
        <TextField label="Name" name="name" autoComplete="off" required maxLength={100} defaultValue={details?.name} />
        <TextField label="Pronouns (optional)" name="pronouns" autoComplete="off" maxLength={40} defaultValue={details?.pronouns} />
        <SelectField label="Stage" name="stage" defaultValue={details?.stage} options={STAGE_LABELS} />
        <SelectField label="Applying for" name="degree" defaultValue={details?.degree} options={DEGREES} />
        <TextField label="Application year" name="cycle" type="number" inputMode="numeric" defaultValue={details?.cycle ?? new Date().getFullYear() + 1} />
        <CheckboxField label="Has applied before" name="reapplicant" defaultChecked={details?.reapplicant} />
      </div>

      <p className="mt-1 border-t border-line pt-4 font-medium">Background (optional)</p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1">
        <TextField label="School" name="school" maxLength={200} defaultValue={details?.school} />
        <TextField label="Degree" name="major" maxLength={200} placeholder="BS Biology" defaultValue={details?.major} />
        <TextField label="Current status" name="status" maxLength={200} placeholder="Junior" defaultValue={details?.status} />
        <TextField label="Home state" name="homeState" maxLength={200} defaultValue={details?.homeState ?? ""} />
        {!details && (
          <>
            <TextField label="GPA" name="gpa" inputMode="decimal" placeholder="3.70" />
            <TextField label="Graduation" name="graduation" placeholder="2027-05" />
          </>
        )}
      </div>
    </DialogForm>
  );
}
