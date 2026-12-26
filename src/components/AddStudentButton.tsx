"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addStudent } from "@/store/caseloadStore";
import { showToast } from "@/store/toast";
import { buttonStyles } from "./buttonStyles";
import { StudentForm } from "./StudentForm";

/** Primary on the pages where adding someone is the main thing to do. */
export function AddStudentButton({ isPrimary = false }: { isPrimary?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button type="button" className={isPrimary ? buttonStyles.primary : buttonStyles.secondary} onClick={() => setIsOpen(true)}>Add student</button>
      {isOpen && (
        <StudentForm
          onClose={() => setIsOpen(false)}
          onSave={async (details) => {
            const student = await addStudent(details);
            showToast({ message: `${student.name} added.` });
            router.push(`/review/${student.id}`);
          }}
        />
      )}
    </>
  );
}
