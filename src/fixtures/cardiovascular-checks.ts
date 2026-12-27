import { conceptId } from "../core/identifiers.ts";
import { cases } from "../domain/cardio.ts";
import type { Check, PressureVolumeLoop } from "../domain/textbook.ts";

// Every question is an AI-written draft until an instructor reviews it. The
// predictions for load, filling, force, stiff and transfer come from the
// prediction lab; the rest were written for the book.

const amount = ["Less", "The same", "More"];
const change = ["It falls", "It stays the same", "It rises"];
type Draft = [
  prompt: string,
  choices: string[],
  correct: number,
  explanation: string,
  figure?: Check["figure"],
];
const loop = (
  { edv, esv, open, end, fill }: PressureVolumeLoop,
  show: "before" | "after",
) => ({ edv, esv, open, end, fill, show });

/** Per concept: one prediction, a fresh case, and a spare for when the first fresh case is missed. */
const drafts: Record<string, [Draft, Draft, Draft]> = {
  beat: [
    [
      "The ventricle starts to squeeze at 10 mmHg. Pressure in the aorta is 80 mmHg. When does blood start to leave?",
      [
        "As soon as the squeeze starts",
        "When ventricular pressure passes 80 mmHg",
        "When ventricular pressure peaks",
      ],
      1,
      "The aortic valve opens only once ventricular pressure is higher than aortic pressure.",
    ],
    [
      "Ejection is over and the aortic valve has just closed. Ventricular pressure is falling but is still above atrial pressure. What happens to ventricular volume?",
      change,
      1,
      "The mitral valve has not opened yet, so both valves are closed. No blood can enter or leave.",
    ],
    [
      "Atrial pressure is 8 mmHg. Ventricular pressure falls from 20 to 5 mmHg. When does filling begin?",
      ["At 20 mmHg", "Just below 8 mmHg", "Only at 5 mmHg"],
      1,
      "The mitral valve opens as soon as ventricular pressure drops below atrial pressure.",
    ],
  ],
  width: [
    [
      "A loop runs from 60 mL on its left edge to 130 mL on its right. How much blood left the ventricle?",
      ["60 mL", "70 mL", "130 mL"],
      1,
      "The beat starts at 130 mL and ends at 60 mL. The difference is what left.",
    ],
    [
      "Both edges of a loop move 10 mL to the right. What happens to stroke volume?",
      change,
      1,
      "The start and end volumes rise by the same amount, so the width does not change.",
    ],
    [
      "A loop grows taller, but its left and right edges stay where they were. What has increased?",
      ["Stroke volume", "Stroke work", "End-diastolic volume"],
      1,
      "The width is unchanged, but the loop encloses more area.",
    ],
  ],
  filling: [
    [
      "Afterload and contractility stay fixed. " + cases[1]!.question,
      amount,
      2,
      "The right edge moves out to 140 mL and the left edge stays at 50 mL. The beat ejects 90 mL instead of 70 mL.",
      loop(cases[1]!, "after"),
    ],
    [
      "Someone stands up quickly and less blood returns to the heart. Before any reflex responds, what happens to stroke volume?",
      change,
      0,
      "Less filling means less stretch, so the next contraction is weaker and ejects less.",
    ],
    [
      "A saline infusion raises filling and stroke volume. Afterload and contractility have not changed. What happened on the Frank–Starling graph?",
      [
        "The heart moved along the same curve",
        "The curve shifted up",
        "The curve shifted down",
      ],
      0,
      "More filling moves the heart along its curve. A change in contractility would shift the curve itself.",
    ],
  ],
  load: [
    [
      "Contractility stays fixed. " + cases[0]!.question,
      amount,
      2,
      "Ejection stops at 65 mL instead of 50 mL, so 15 mL less leaves.",
      loop(cases[0]!, "after"),
    ],
    [
      "A drug relaxes the arteries and aortic pressure falls. On the next beat, filling and contractility are unchanged. Where does ejection end?",
      ["At a lower volume", "At the same volume", "At a higher volume"],
      0,
      "Against a smaller load the ventricle shortens further and leaves less blood behind.",
    ],
    [
      "A narrowed aortic valve forces the ventricle to build much more pressure to eject. Filling and contractility are unchanged. What happens to stroke volume?",
      change,
      0,
      "The narrow valve adds to the load. More blood stays behind, so less is ejected.",
    ],
  ],
  force: [
    [
      "Filling and afterload stay fixed. " + cases[2]!.question,
      amount,
      0,
      "Ejection ends at 35 mL instead of 50 mL, so 15 mL more leaves.",
      loop(cases[2]!, "after"),
    ],
    [
      "A beta blocker weakens contraction. Filling and afterload are held the same. What happens to ejection fraction?",
      change,
      0,
      "More blood stays behind, so a smaller share of the same starting volume is ejected.",
    ],
    [
      "Two ventricles fill to 120 mL and face the same load. One ends at 40 mL, the other at 60 mL. Which contracted more strongly?",
      ["The one that ends at 40 mL", "The one that ends at 60 mL", "Neither"],
      0,
      "With filling and load matched, the stronger contraction leaves less behind.",
    ],
  ],
  stiff: [
    [
      "The ventricle becomes stiffer. " + cases[3]!.question,
      amount,
      2,
      "At 120 mL the filling pressure is 24 mmHg instead of 10 mmHg.",
      loop(cases[3]!, "after"),
    ],
    [
      "A stiff ventricle and a normal one both fill to 12 mmHg. Which holds more blood?",
      ["The stiff one", "The normal one", "They hold the same"],
      1,
      "At the same pressure, the more compliant chamber stretches to a larger volume.",
    ],
    [
      "Two ventricles each take in 10 mL more. Pressure rises 2 mmHg in A and 5 mmHg in B. Which is more compliant?",
      ["A", "B", "They are equal"],
      0,
      "A gains 5 mL for each mmHg. B gains only 2 mL.",
    ],
  ],
  transfer: [
    [
      cases[4]!.question,
      amount,
      1,
      "Both beats end at 50 mL. The dashed beat is narrower because it started with less.",
      loop(cases[4]!, "before"),
    ],
    [
      "Stroke volume falls from 70 to 55 mL. You know nothing else. What could explain it?",
      ["Only higher afterload", "Only less filling", "Either one"],
      2,
      "Either edge can narrow the loop. You need the start and end volumes to tell them apart.",
    ],
    [
      "A beat starts at the usual 120 mL but ends at 70 mL. Which change fits?",
      ["Less filling", "Higher afterload", "Stronger contraction"],
      1,
      "The starting volume is normal and more blood stays behind, which is what a higher load does.",
    ],
  ],
  return: [
    [
      "At steady state the heart pumps 5 L each minute. How much blood flows back to it?",
      ["Less than 5 L", "5 L", "More than 5 L"],
      1,
      "If the two differed, blood would keep collecting on one side of the circulation.",
    ],
    [
      "One heart ejects 50 mL at 100 beats per minute. Another ejects 80 mL at 60 beats per minute. Which delivers more each minute?",
      ["The first", "The second", "They match"],
      0,
      "The first delivers 5.0 L/min and the second 4.8 L/min.",
    ],
    [
      "Right atrial pressure rises. Upstream pressure and resistance stay fixed. What happens to venous return?",
      change,
      0,
      "The pressure difference that drives blood back to the heart is smaller.",
    ],
  ],
  pulse: [
    [
      "The right atrium connects almost directly to the neck veins. The atrium contracts. What happens to pressure in those veins?",
      change,
      2,
      "Atrial contraction pushes a brief pressure rise back into the veins.",
    ],
    [
      "In atrial fibrillation the atria quiver instead of contracting together. Which wave disappears?",
      ["The a wave", "The c wave", "The v wave"],
      0,
      "The a wave comes from atrial contraction. Without it there is no a wave.",
    ],
    [
      "The tricuspid valve is narrowed, so the right atrium empties slowly once the valve opens. Which part of the trace becomes slower?",
      ["The rise of the a wave", "The rise of the v wave", "The y descent"],
      2,
      "The y descent records the atrium emptying after the tricuspid valve opens.",
    ],
  ],
};

export const cardiovascularChecks: Check[] = Object.entries(drafts).flatMap(
  ([concept, items]) =>
    items.map(([prompt, choices, correct, explanation, figure], i) => ({
      id: `${concept}-${["predict", "fresh-1", "fresh-2"][i]}`,
      conceptId: conceptId(concept),
      kind: i ? ("fresh" as const) : ("predict" as const),
      prompt,
      choices,
      correct,
      explanation,
      reviewStatus: "pending" as const,
      ...(figure ? { figure } : {}),
    })),
);
