// Illustrative normal LV cycle at 75 beats/min. The plotted trace and the
// animation both sample this same piecewise smooth teaching curve.
export const stages = [
  [
    0,
    "A",
    "Isovolumetric contraction",
    "Mitral closes",
    "LV pressure exceeds left atrial pressure. Both valves are closed. Pressure rises at fixed EDV.",
  ],
  [
    55,
    "B",
    "Rapid ejection",
    "Aortic opens",
    "LV pressure exceeds aortic pressure. Blood leaves rapidly even while ventricular pressure is still rising.",
  ],
  [
    170,
    "C",
    "Reduced ejection",
    "Aortic remains open",
    "Pressure has peaked. Ejection continues as flow slows. Peak pressure and end systole are different events.",
  ],
  [
    320,
    "D",
    "Isovolumetric relaxation",
    "Aortic closes",
    "Flow reverses briefly as the pressure gradient reverses. Both valves close. Pressure falls at fixed ESV.",
  ],
  [
    395,
    "E",
    "Rapid filling",
    "Mitral opens",
    "LV pressure falls below left atrial pressure. Inflow accelerates as the ventricle continues relaxing.",
  ],
  [
    515,
    "F",
    "Diastasis",
    "Mitral remains open",
    "The atrial and ventricular pressures nearly equalize, so filling slows. This interval shortens at higher heart rates.",
  ],
  [
    695,
    "G",
    "Atrial systole",
    "Mitral remains open",
    "The left atrium contracts and completes ventricular filling. The next mitral closure marks end diastole.",
  ],
] as const;
const values = [
  [120, 12],
  [120, 80],
  [75, 120],
  [50, 98],
  [50, 7],
  [95, 4],
  [105, 7],
  [120, 12],
];
export function sampleBeat(ms: number) {
  const time = Math.max(0, ms) % 800;
  let i = 0;
  while (i < 6 && time >= stages[i + 1][0]) i++;
  const t =
    (time - stages[i][0]) / ((stages[i + 1]?.[0] ?? 800) - stages[i][0]);
  const s = t * t * (3 - 2 * t);
  const [v, p] = values[i],
    [nextV, nextP] = values[i + 1];
  const volume =
    v +
    (nextV - v) *
      (i === 1 ? t * t * (2 - t) : i === 2 || i === 4 ? t * (2 - t) : s);
  const pressure =
    p + (nextP - p) * (i === 1 ? t * (2 - t) : i === 2 ? t * t : s);
  return {
    i,
    volume,
    pressure,
    mitral: i >= 4,
    aortic: i === 1 || i === 2,
    empty: (120 - volume) / 70,
    atrial: i === 6 ? s : i === 0 ? 1 - s : 0,
  };
}
