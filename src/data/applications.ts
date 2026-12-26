import type { Essay, Student, WorkActivity } from "./types";

// Essays and activities for the students who are writing now. All fictional.
// Some are unfinished, too long or missing hours on purpose.

const STATEMENT = "Personal statement";

function essay(id: string, title: string, limit: number, status: Essay["status"], feedback: string, ...paragraphs: string[]): Essay {
  return { id, title, limit, status, feedback, text: paragraphs.join("\n\n") };
}

function activity(id: string, type: string, name: string, organization: string, hours: number | null, description = "", whyMeaningful?: string): WorkActivity {
  return { id, type, name, organization, hours, description, isMeaningful: whyMeaningful !== undefined, whyMeaningful: whyMeaningful ?? "" };
}

export const applications: Record<string, Pick<Student, "essays" | "activities">> = {
  "daniel-whitfield": {
    essays: [
      essay("daniel-statement", STATEMENT, 5300, "drafting", "This is the one honest paragraph I asked for. Keep going from the radio.",
        "My grandfather stopped wanting visitors in March, but he still wanted the radio. I would sit with him for the whole of a ball game and we would say maybe ten words. I used to think I was failing at keeping him company. Now I work in a hospice, and I know what that was."),
    ],
    activities: [
      activity("daniel-hospice-aide", "Paid employment, medical", "Hospice aide", "Harbor Light Hospice", 700, "Bathed, turned and fed patients in their last weeks, and told the nurses what had changed since the day before. Learned to ask families what a good day used to look like, then to plan around that."),
      activity("daniel-companion", "Community service, medical", "Hospice companion", "Harbor Light Hospice", 410),
      activity("daniel-thesis", "Honors, awards and recognitions", "Philosophy thesis prize", "Boston College", 300, "Thesis on what we owe to people who can no longer say what they want. Drew on interviews with six hospice nurses."),
    ],
  },
  "owen-brandt": {
    essays: [
      essay("owen-statement", STATEMENT, 5300, "review", "First draft read like a résumé. Pick one patient and slow down.",
        "At four in the morning the emergency room goes quiet enough to hear the printer. That is when Mr. A. asked me, the scribe, whether he was going to be all right. I was there to type. I said the doctor would be back in a minute, and then I stood there with my laptop open and didn't leave.",
        "He told me he drove a school bus. He told me the names of the kids on the early route. When Dr. Lin came back she sat down before she said anything, and she asked about the bus. I had typed hundreds of histories by then. I had never noticed that the good ones start with sitting down.",
        "Since that night I have paid attention to how doctors enter a room. I have watched one calm a frightened teenager by explaining the monitor, and another lose a family's trust by checking the clock. I came to emergency medicine because I like not knowing what comes through the door. I am staying because of what happens after it opens."),
    ],
    activities: [
      activity("owen-scribe", "Paid employment, medical", "Emergency room scribe", "Riverside Emergency Department", 640, "Wrote the chart while the physician examined, for up to 25 patients a shift. Learned to listen for what a patient says last, because it is often the reason they came. Asked to cover nights after three months.", "I started out trying to type fast. I ended up trying to notice what the physician noticed. One doctor always sat down before speaking, and patients told her things they had not told triage. That habit is the clearest lesson in medicine I have had, and nobody ever said it out loud."),
      activity("owen-trainer", "Leadership", "Scribe trainer", "Riverside Emergency Department", 90, "Trained nine new scribes over a year. Rewrote the shorthand guide after seeing the same four mistakes in every first week, and new scribes worked alone a week sooner."),
      activity("owen-lab", "Research", "Plant genetics lab", "Ohio State University", null, "Grew and scored drought-resistant tomato lines and kept the seed records. Found a labeling mistake that affected one season of data and helped repeat the planting."),
      activity("owen-pantry", "Community service, not medical", "Food pantry", "Northside Pantry", 180, "Packed and handed out groceries every Saturday. Set up a shelf of low-salt food after several visitors said they had been told to change their diet and couldn't afford to."),
      activity("owen-shadow", "Physician shadowing", "Shadowing, family medicine", "Dr. Feld", 40, "Watched how a physician manages the same patients over years, and how much of the visit is about work, money and sleep."),
      activity("owen-chem", "Teaching and tutoring", "Chemistry tutor", "Ohio State University", 75, "Led weekly review groups for first-year students. Learned to ask what they had already tried before explaining anything."),
      activity("owen-club", "Extracurricular activities", "Emergency medicine club", "Ohio State University", 60, "Organized monthly talks with paramedics, nurses and social workers."),
      activity("owen-run", "Hobbies", "Distance running", "", 400, "Two marathons, both slower than planned. Running after night shifts is how I put the shift down."),
      activity("owen-camp", "Paid employment, not medical", "Summer camp counselor", "Camp Oakridge", 320),
      activity("owen-deans", "Honors, awards and recognitions", "Dean's list, five semesters", "Ohio State University", 0, "Kept up while working two overnight shifts a week."),
      activity("owen-blood", "Community service, medical", "Blood drive organizer", "Campus blood drive", 35),
    ],
  },
  "caleb-stone": {
    essays: [
      essay("caleb-last-year", "Last year's statement", 5300, "final", "It never says why osteopathic medicine. Start again, don't edit this one.",
        "I have always wanted to help people. Ever since I was young, I have been fascinated by the human body and how it moves. Working as a physical therapy aide has confirmed that medicine is the right path for me."),
      essay("caleb-statement", STATEMENT, 5300, "drafting", ""),
    ],
    activities: [
      activity("caleb-aide", "Paid employment, medical", "Physical therapy aide", "Stillwater Sports Rehab", 1800, "Set up exercises, tracked range of motion and kept patients going on the days they wanted to stop. Saw how often a sore knee started in the hip, or in a job that never lets someone sit."),
      activity("caleb-coach", "Community service, not medical", "Special Olympics assistant coach", "Special Olympics Oklahoma", 160, "Coached track for athletes aged 9 to 40. Changed drills so everyone could do them together, and learned to let athletes set their own goals."),
    ],
  },
  "felix-grant": {
    essays: [
      essay("felix-statement", STATEMENT, 5300, "review", "Third draft is close. The opening takes three paragraphs to reach the clinic. Can it start there?",
        "There is a word in Tigrinya that my grandmother's neighbor used for homesickness, and I have been trying to spell it for eleven years. I have looked in two dictionaries. I have asked a linguist. It is a small word, and it takes a very long time to say what it means.",
        "I studied anthropology because I believed that if you listened for long enough, people would tell you what mattered to them. In my second year I recorded oral histories from people who had been resettled in Atlanta. I learned to leave silences alone. I learned that the most important sentence usually arrives after the recorder is off.",
        "I should say that I did not set out to be near medicine at all. I set out to write things down.",
        "Then I became a navigator at a refugee clinic. My job was to meet people at the door, find an interpreter, and walk with them from one desk to the next. One morning I met a woman who had been told three times that her blood pressure was high. Each time she had nodded. When I asked what she thought it meant, she said it meant she was worrying too much about her sons, and that she could not stop.",
        "Nobody had been wrong. The nurse had explained it correctly, the interpreter had translated it correctly, and she had listened. But it took a physician who asked, \"What do you think is causing it?\" for anyone to find out that she had put the pills in a drawer. They talked about her sons for ten minutes. She took the pills.",
        "I had spent years learning how to ask that question and write down the answer. I had never seen someone ask it and then be able to do something about it. I want to be able to do something about it."),
    ],
    activities: [
      activity("felix-navigator", "Community service, medical", "Clinic navigator", "Clarkston Refugee Clinic", 290, "Met new patients at the door, arranged interpreters and walked with them through each step of the visit. Wrote a one-page picture guide to the pharmacy that the clinic still uses.", "This is where listening became useful. A patient had put her blood pressure pills in a drawer because she thought the problem was worry. The physician found out by asking what she believed, and I understood what I wanted to learn to do."),
      activity("felix-history", "Research", "Oral history project", "Emory University", 260, "Recorded and transcribed 14 interviews with resettled families. Went back to each person so they could correct what I had written."),
      activity("felix-resettle", "Community service, not medical", "Refugee resettlement volunteer", "New Neighbors Atlanta", 330, "Set up apartments, enrolled children in school and coordinated 20 volunteers. Learned that a bus map can matter more than furniture.", "I met families on their first night and again a year later. Being there for both taught me what care over time looks like."),
    ],
  },
  "imani-brooks": {
    essays: [
      essay("imani-statement", STATEMENT, 5300, "final", "This sounds like you now. Don't touch it.",
        "My aunt Denise kept a notebook in the kitchen drawer with the name of every baby in our family and how each of them arrived. Beside my cousin Joy she wrote, \"Asked for the doctor four times.\" That was all. Joy is nineteen now. Denise has had high blood pressure ever since.",
        "I have read a great many papers about women like my aunt. I have helped to write one. In the maternal mortality study I spent a summer turning charts into rows, and I got good at it, and one afternoon I realized I was looking at a row where the patient had asked four times.",
        "At the clinic I learned the other half. Ms. T. was thirty-four weeks along and had a headache she apologized for. The physician stopped what she was doing, took the pressure again herself, and said, \"I'm glad you told me.\" Ms. T. was in the hospital within the hour, and home with a daughter within the week.",
        "I want to do both. I want to know what the rows say, and I want to be the person who is glad to be told. In the South, where I am from and where I will practice, women are still asking four times. I would like to be there the first time."),
    ],
    activities: [
      activity("imani-clinic", "Community service, medical", "Maternal health clinic volunteer", "Eastside Women's Clinic", 400, "Took blood pressures, set up exam rooms and called patients who had missed visits. Most had missed them because of work or a ride, so I started offering a second time on every call, and fewer were missed.", "A patient apologized for having a headache. The physician said she was glad to have been told, and that sentence is the reason I want this work."),
      activity("imani-study", "Research", "Maternal mortality study", "School of Public Health", 700, "Reviewed 220 anonymized charts for warning signs that were recorded but not acted on. In the study, I built the coding sheet, trained two other students to use it and checked that we agreed. We found that a patient's own report of a symptom was written down in most cases and followed up in far fewer. I presented the results to clinic staff, who asked for a short version they could use, so I wrote a one-page checklist. Two clinics are now trying the checklist at intake, and I go to the monthly meeting where they talk about what is working, what gets skipped on busy days and what patients have said about being asked. I am also second author on the paper, which is now being revised after its first round of comments.", "It taught me what numbers can show and what they leave out."),
      activity("imani-doula", "Community service, not medical", "Doula training program", "Birth Partners", 260, "Trained as a doula and attended eleven births. Learned when to speak up and when to hold a hand.", "Eleven families let me be in the room. I have never been so useful by doing so little."),
      activity("imani-council", "Leadership", "Student health council chair", "Student Health Council", 210, "Led a council of twelve. Got evening hours added at the campus clinic after surveying 600 students.", "I learned that change is mostly returning emails."),
      activity("imani-scholar", "Honors, awards and recognitions", "National scholarship", "", 0, "Awarded for research and service in maternal health."),
    ],
  },
  "kofi-mensah": {
    essays: [
      essay("kofi-statement", STATEMENT, 5300, "drafting", "",
        "The first heart tissue I grew beat for nine minutes. I called my mother to tell her, and she asked whose heart it was. I didn't have a good answer. I have been looking for one ever since."),
      essay("kofi-mdphd", "MD/PhD essay", 3000, "drafting", "Good reason for the PhD. Now say why the MD can't be left out.",
        "I want both degrees because the question I care about starts at the bedside and can't be answered there. Heart muscle doesn't grow back after a heart attack. In the lab I can make tissue that beats. I can't yet make tissue that survives in a patient, and I don't think I will understand why without looking after the patients."),
      essay("kofi-research", "Significant research essay", 10000, "drafting", "",
        "Outline: 1. Tissue engineering lab, two years, how we keep heart cells alive in a scaffold. 2. My part: testing three scaffold materials, and the poster. 3. What went wrong with the second material and what I changed."),
    ],
    activities: [
      activity("kofi-lab", "Research", "Tissue engineering lab", "Ito Lab", 2100, "Tested three materials for growing heart tissue. Two failed. Worked out that the second was too stiff for the cells to pull against, and redesigned it with a graduate student.", "I learned to like being wrong in a way that tells you something."),
      activity("kofi-poster", "Presentations and posters", "Conference poster prize", "Regional Bioengineering Meeting", 30, "Presented the scaffold results and won the undergraduate prize."),
      activity("kofi-shadow", "Physician shadowing", "Shadowing, cardiology", "University Hospital", 210),
      activity("kofi-mentor", "Teaching and tutoring", "Science fair mentor", "Lincoln Middle School", 140, "Helped twelve students design experiments they could finish in a kitchen."),
    ],
  },
  "leila-haddad": {
    essays: [
      essay("leila-statement", STATEMENT, 5300, "drafting", "You found your opening. What did you do the next time someone whispered?",
        "People whisper at a pharmacy counter. They whisper about antidepressants more than anything else, and in Arabic they sometimes don't say the word at all. They say, \"the one for my nerves.\" I have learned to lower my voice before they do."),
    ],
    activities: [],
  },
};
