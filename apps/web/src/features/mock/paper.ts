import "server-only";
// Frozen mixed-v1. AI-generated practice for internal review only.
const paper: [string, string[], number, string][] = [
  [
    "Which river flows past Sambalpur and is dammed at Hirakud?",
    ["Brahmani", "Mahanadi", "Baitarani", "Rushikulya"],
    1,
    "Hirakud Dam spans the Mahanadi upstream of Sambalpur.",
  ],
  [
    "Which Odisha monument is designed as a colossal stone chariot?",
    [
      "Lingaraj Temple",
      "Mukteshvara Temple",
      "Sun Temple at Konark",
      "Rajarani Temple",
    ],
    2,
    "The Konark temple represents the chariot of Surya, the Sun god.",
  ],
  [
    "Which wetland is a brackish coastal lagoon?",
    ["Chilika", "Hirakud Reservoir", "Ansupa", "Kanjia"],
    0,
    "Chilika receives both freshwater inflow and seawater from the Bay of Bengal.",
  ],
  [
    "Similipal National Park is in which district?",
    ["Puri", "Ganjam", "Koraput", "Mayurbhanj"],
    3,
    "Similipal lies in Mayurbhanj in northern Odisha.",
  ],
  [
    "Which classical dance tradition takes its name from Odisha?",
    ["Kathak", "Odissi", "Kuchipudi", "Mohiniyattam"],
    1,
    "Odissi developed in Odisha through temple and performance traditions.",
  ],
  [
    "A bag priced at ₹800 is discounted by 15%. How much does it cost?",
    ["₹650", "₹660", "₹680", "₹720"],
    2,
    "15% of ₹800 is ₹120. Subtract ₹120 from ₹800.",
  ],
  [
    "A bus covers 126 km in 2 hours 15 minutes. Find its average speed in km/h.",
    ["56", "54", "60", "63"],
    0,
    "Divide 126 by 2.25 hours to get 56 km/h.",
  ],
  [
    "Two groups share 84 books in the ratio 3:4. How many does the larger group get?",
    ["36", "42", "45", "48"],
    3,
    "Each of seven parts has 12 books. Four parts give 48.",
  ],
  [
    "The mean of 12, 18, 20 and x is 17. Find x.",
    ["16", "18", "20", "22"],
    1,
    "The total is 68. Subtract 50 to get 18.",
  ],
  [
    "Find the simple interest on ₹5,000 at 6% per year for three years.",
    ["₹600", "₹750", "₹900", "₹950"],
    2,
    "Annual interest is ₹300. Three years give ₹900.",
  ],
  [
    "Continue the pattern of successive odd differences. 4, 9, 16, 25, …",
    ["30", "32", "35", "36"],
    3,
    "The differences are 5, 7 and 9. Add 11 next.",
  ],
  [
    "A walker goes 3 km east and 4 km north. What is the straight-line distance back in km?",
    ["5", "6", "7", "8"],
    0,
    "The perpendicular legs form a 3–4–5 right triangle.",
  ],
  [
    "All clerks are employees. No employee is a visitor. What must follow?",
    [
      "All visitors are clerks",
      "Some clerks are visitors",
      "No clerk is a visitor",
      "All employees are clerks",
    ],
    2,
    "Every clerk belongs to the group that excludes visitors.",
  ],
  [
    "If each letter shifts forward one position, how is BOOK written?",
    ["CPQL", "CPPL", "APPL", "CQQM"],
    1,
    "B becomes C, both Os become P and K becomes L.",
  ],
  [
    "Today is Friday. What day will it be 45 days from today?",
    ["Saturday", "Sunday", "Tuesday", "Monday"],
    3,
    "45 leaves 3 after division by 7. Three days after Friday is Monday.",
  ],
  [
    "Choose the correct verb. Each of the candidates ___ a hall ticket.",
    ["has", "have", "are", "were"],
    0,
    "The subject each is singular and takes has.",
  ],
  [
    "Which word is closest in meaning to concise?",
    ["Complex", "Brief", "Vague", "Lengthy"],
    1,
    "Concise means expressing the idea in few words.",
  ],
  [
    "Choose the correct preposition. The officer is responsible ___ maintaining the register.",
    ["to", "at", "for", "with"],
    2,
    "Responsible for introduces the duty or task.",
  ],
  [
    "Which sentence uses the present perfect tense?",
    [
      "She wrote the letter.",
      "She writes the letter.",
      "She is writing the letter.",
      "She has written the letter.",
    ],
    3,
    "Has followed by the past participle written forms the present perfect.",
  ],
  [
    "Choose the correctly spelled word.",
    ["Accommodation", "Accomodation", "Acommodation", "Accommadation"],
    0,
    "Accommodation has a double c and a double m.",
  ],
];
export const prompts = paper.map(([stem, options]) => ({ stem, options }));
export function grade(answers: Record<number, number | null>) {
  const review = paper.map(([, , correct, why], i) => ({
    correct,
    why,
    chosen: answers[i] ?? null,
  }));
  const score = review.filter((r) => r.chosen === r.correct).length;
  return { score, review };
}
