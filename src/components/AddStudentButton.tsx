"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addStudent } from "@/store/caseloadStore";
import { showToast } from "@/store/toast";
import { StudentForm } from "./StudentForm";
import { Button } from "./ui/Button";

export function AddStudentButton() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <Button variant="primary" onClick={() => setIsOpen(true)}>Add student</Button>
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
