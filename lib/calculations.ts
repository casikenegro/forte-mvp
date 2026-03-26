// Body composition & energy calculations ported from the Google Apps Script webhook handler.

export type Sex = "male" | "female"

function r2(n: number): number {
  return Math.round(n * 100) / 100
}

// ─── IMC / BMI ────────────────────────────────────────────────────────────────

export function calculateBMI(weight_kg: number, height_m: number): number {
  return r2(weight_kg / (height_m * height_m))
}

// ─── ICC / WHR ────────────────────────────────────────────────────────────────

export function calculateWHR(waist_cm: number, hip_cm: number): number {
  return r2(waist_cm / hip_cm)
}

export function calculateWHRDiagnosis(sex: Sex, whr: number): string {
  if (sex === "male") {
    if (whr > 0.95) return "high_risk"
    if (whr > 0.9) return "moderate_risk"
  } else {
    if (whr > 0.85) return "high_risk"
    if (whr > 0.8) return "moderate_risk"
  }
  return "low_risk"
}

// ─── Body fat % — Durnin-Womersley (4-site skinfold) ─────────────────────────

interface Skinfolds {
  biceps_cm: number
  triceps_cm: number
  subscapular_cm: number
  suprailiac_cm: number
}

export function calculateBodyFat(
  sex: Sex,
  age: number,
  skinfolds: Skinfolds
): { percentage: number; percentile: number } | null {
  const sum =
    skinfolds.biceps_cm +
    skinfolds.triceps_cm +
    skinfolds.subscapular_cm +
    skinfolds.suprailiac_cm

  if (!sum) return null

  const coefs: Record<Sex, Array<{ maxAge: number; a: number; b: number }>> = {
    male: [
      { maxAge: 19, a: 1.162,  b: 0.063  },
      { maxAge: 29, a: 1.1631, b: 0.0632 },
      { maxAge: 39, a: 1.1422, b: 0.0544 },
      { maxAge: 49, a: 1.162,  b: 0.07   },
    ],
    female: [
      { maxAge: 19, a: 1.159,  b: 0.0717 },
      { maxAge: 29, a: 1.1599, b: 0.0717 },
      { maxAge: 39, a: 1.1423, b: 0.0682 },
      { maxAge: 49, a: 1.133,  b: 0.0612 },
    ],
  }

  const coef =
    coefs[sex].find((c) => age <= c.maxAge) ?? coefs[sex][coefs[sex].length - 1]

  const density = coef.a - coef.b * Math.log10(sum)
  const percentage = r2(495 / density - 450)

  return { percentage, percentile: bodyFatPercentile(sex, age, percentage) }
}

function bodyFatPercentile(sex: Sex, age: number, bodyFat: number): number {
  const tables: Record<Sex, Array<{ range: [number, number]; v: number[] }>> = {
    male: [
      { range: [18, 24], v: [8,  9,  10, 12, 16, 20, 23, 25, 26, 28] },
      { range: [25, 29], v: [9,  10, 11, 13, 18, 23, 25, 26, 29, 29] },
      { range: [30, 34], v: [16, 17, 18, 20, 23, 26, 27, 28, 30, 30] },
      { range: [35, 39], v: [15, 17, 18, 20, 23, 25, 27, 27, 29, 29] },
      { range: [40, 44], v: [14, 16, 18, 21, 26, 30, 32, 34, 36, 36] },
      { range: [45, 49], v: [15, 17, 19, 21, 26, 30, 32, 34, 36, 36] },
      { range: [50, 54], v: [15, 17, 19, 22, 27, 31, 33, 35, 37, 37] },
      { range: [55, 59], v: [15, 18, 20, 22, 27, 31, 33, 35, 37, 37] },
    ],
    female: [
      { range: [18, 24], v: [17, 19, 21, 23, 27, 33, 35, 37, 40, 40] },
      { range: [25, 29], v: [18, 20, 21, 24, 29, 34, 37, 39, 41, 41] },
      { range: [30, 34], v: [21, 23, 25, 27, 31, 36, 38, 40, 42, 42] },
      { range: [35, 39], v: [22, 24, 25, 28, 32, 37, 39, 40, 42, 42] },
      { range: [40, 44], v: [25, 28, 29, 31, 35, 39, 41, 42, 43, 43] },
      { range: [45, 49], v: [26, 28, 29, 32, 36, 39, 41, 42, 44, 44] },
      { range: [50, 54], v: [27, 30, 32, 35, 39, 43, 46, 47, 48, 48] },
      { range: [55, 59], v: [27, 30, 32, 35, 39, 44, 45, 47, 49, 49] },
    ],
  }

  const table = tables[sex]
  let row = table.find((r) => age >= r.range[0] && age <= r.range[1])
  if (!row) row = age < table[0].range[0] ? table[0] : table[table.length - 1]

  const { v } = row
  if (bodyFat <= v[0]) return 5
  if (bodyFat <= v[1]) return 10
  if (bodyFat <= v[2]) return 15
  if (bodyFat <= v[3]) return 25
  if (bodyFat <= v[4]) return 50
  if (bodyFat <= v[5]) return 75
  if (bodyFat <= v[6]) return 85
  if (bodyFat <= v[7]) return 90
  return 95
}

// ─── Body composition ─────────────────────────────────────────────────────────

export function calculateFatMass(weight_kg: number, bodyFatPct: number): number {
  return r2((bodyFatPct / 100) * weight_kg)
}

export function calculateFatFreeMass(weight_kg: number, fatMass: number): number {
  return r2(weight_kg - fatMass)
}

/** Skeletal muscle mass ≈ 52% of fat-free mass */
export function calculateMuscleMass(fatFreeMass: number): number {
  return r2(fatFreeMass * 0.52)
}

/** Daily protein intake: 2 g per kg of fat-free mass */
export function calculateProteinIntake(fatFreeMass: number): number {
  return r2(fatFreeMass * 2)
}

// ─── Energy expenditure — Harris-Benedict ────────────────────────────────────

export function calculateBMR(
  weight_kg: number,
  height_m: number,
  age: number,
  sex: Sex
): number {
  const h = height_m * 100
  return sex === "male"
    ? r2(66 + 13.7 * weight_kg + 5 * h - 6.8 * age)
    : r2(655 + 9.6 * weight_kg + 1.8 * h - 4.7 * age)
}

/** Thermic Effect of Food = 10% of BMR */
export function calculateTEF(bmr: number): number {
  return r2(bmr * 0.1)
}

export function calculateBMR_TEF(bmr: number, tef: number): number {
  return r2(bmr + tef)
}

/**
 * Physical Activity Factor
 * 0 = sedentary    → 1.2
 * 1 = light        → 1.375
 * 2 = moderate     → 1.55
 * 3 = active       → 1.725
 * 4 = very active  → 1.9
 */
export function calculateActivityFactor(level: number): number {
  const factors = [1.2, 1.375, 1.55, 1.725, 1.9]
  return factors[level] ?? 1.55
}

export function calculateTotalCalories(bmr_tef: number, activityFactor: number): number {
  return r2(bmr_tef * activityFactor)
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function normalizeSex(value: string): Sex {
  return value === "hombre" ? "male" : "female"
}

/** Map form string value to 0-4 numeric index */
export function activityLevelIndex(value: string): number {
  const map: Record<string, number> = {
    sedentario: 0,
    ligero:     1,
    moderado:   2,
    activo:     3,
    muy_activo: 4,
  }
  return map[value] ?? 1
}

export function translateGoal(value: string): string {
  const map: Record<string, string> = {
    adelgazar: "lose_weight",
    tonificar: "tone",
    aumentar:  "gain_weight",
  }
  return map[value] ?? value
}

export function translateActivities(
  activities: string[],
  otherText: string
): string[] {
  const map: Record<string, string> = {
    Gimnasio: "gym",
    Crossfit:  "crossfit",
    BaseBall:  "baseball",
    Natación:  "swimming",
    Fútbol:    "soccer",
  }
  return activities.map((a) =>
    a === "otro" ? otherText.trim() || "other" : (map[a] ?? a.toLowerCase())
  )
}
