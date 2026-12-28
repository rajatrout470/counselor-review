import { closeIntro } from "@/store/intro";
import { buttonStyles, cardStyle } from "./buttonStyles";
import { Dialog } from "./Dialog";

const STEPS = [
  { title: "See who needs you", text: "Caseload checks every student's dates, tasks and record, and puts the most urgent first." },
  { title: "Open a student and fix what you can", text: "Each problem has a button beside it, such as Schedule prep." },
  { title: "Mark them reviewed", text: "Then press Next student. Every Monday the list starts again." },
];

const WORDS = [
  ["MCAT", "The entrance exam for medical school, scored from 472 to 528."],
  ["MD, DO", "The two degrees that make someone a physician in the US. MD/PhD adds a research degree."],
  ["AMCAS, AACOMAS", "The websites students apply through. AMCAS is for MD programs and AACOMAS is for DO."],
  ["Personal statement", "The main essay: why they want to be a doctor."],
  ["Work and activities", "Their jobs, volunteering, research and awards, with hours."],
  ["Prep session", "A meeting to practice before an interview."],
];

function Steps({ className = "" }: { className?: string }) {
  return (
    <ol className={`grid gap-x-8 gap-y-4 ${className}`}>
      {STEPS.map(({ title, text }, index) => (
        <li key={title}>
          <p className="font-medium">{index + 1}. {title}</p>
          <p className="text-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Shown on the Overview until closed. */
export function Intro() {
  return (
    <section aria-labelledby="intro-title" className={`${cardStyle} mb-4`}>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 id="intro-title" className="text-heading font-medium">How your weekly review works</h2>
        <button type="button" className={buttonStyles.secondary} onClick={closeIntro}>Got it</button>
      </div>
      <Steps className="md:grid-cols-3" />
    </section>
  );
}

/** The same steps, plus what the application terms mean. */
export function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="How it works" onClose={onClose}>
      <Steps />
      <h3 className="mt-7 mb-2 text-heading font-medium">Words you&apos;ll see</h3>
      <dl>
        {WORDS.map(([word, meaning]) => (
          <div key={word} className="border-t border-line py-2.5">
            <dt className="font-medium">{word}</dt>
            <dd className="text-soft">{meaning}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className={`${buttonStyles.primary} mt-4 w-full`} onClick={onClose}>Close</button>
    </Dialog>
  );
}
