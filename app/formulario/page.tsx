"use client"

import React, { useState } from "react"
import {
  calculateBMI,
  calculateWHR,
  calculateWHRDiagnosis,
  calculateBodyFat,
  calculateFatMass,
  calculateFatFreeMass,
  calculateMuscleMass,
  calculateProteinIntake,
  calculateBMR,
  calculateTEF,
  calculateBMR_TEF,
  calculateActivityFactor,
  calculateTotalCalories,
  normalizeSex,
  activityLevelIndex,
  translateGoal,
  translateActivities,
} from "@/lib/calculations"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Dumbbell, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react"

// ─── Types ──────────────────────────────────────────────────────────────────

type SectionId = "personal" | "pliegues" | "mediciones" | "pecho" | "actividad"

interface FormData {
  // Section 1
  nombre: string
  email: string
  direccion: string
  telefono: string
  edad: string
  tienePolimetro: string
  // Section 2 (conditional)
  pliegue_biceps: string
  pliegue_triceps: string
  pliegue_subescapular: string
  pliegue_suprailiaco: string
  // Section 3
  estatura: string
  peso: string
  medida_hombros: string
  brazo_relajado: string
  brazo_contraido: string
  cintura: string
  cadera: string
  muslo: string
  gluteo: string
  pantorrilla: string
  sexo: string
  // Section 4 (conditional)
  pectoral_inspirado: string
  pectoral_espirado: string
  // Section 5
  objetivo: string
  nivel_actividad: string
  actividades: string[]
  otro_actividad: string
}

const initialData: FormData = {
  nombre: "",
  email: "",
  direccion: "",
  telefono: "",
  edad: "",
  tienePolimetro: "",
  pliegue_biceps: "",
  pliegue_triceps: "",
  pliegue_subescapular: "",
  pliegue_suprailiaco: "",
  estatura: "",
  peso: "",
  medida_hombros: "",
  brazo_relajado: "",
  brazo_contraido: "",
  cintura: "",
  cadera: "",
  muslo: "",
  gluteo: "",
  pantorrilla: "",
  sexo: "",
  pectoral_inspirado: "",
  pectoral_espirado: "",
  objetivo: "",
  nivel_actividad: "",
  actividades: [],
  otro_actividad: "",
}

// ─── Section helpers ─────────────────────────────────────────────────────────

const SECTION_TITLES: Record<SectionId, string> = {
  personal: "Información Personal",
  pliegues: "💪 Mediciones con Plicómetro",
  mediciones: "📏 Mediciones con Cinta Métrica",
  pecho: "📏 Datos de Pecho",
  actividad: "🏋️ Actividad Física",
}

function getSections(data: FormData): SectionId[] {
  const sections: SectionId[] = ["personal"]
  if (data.tienePolimetro === "si") sections.push("pliegues")
  sections.push("mediciones")
  if (data.sexo === "hombre") sections.push("pecho")
  sections.push("actividad")
  return sections
}

function validateSection(section: SectionId, data: FormData): string | null {
  switch (section) {
    case "personal":
      if (!data.nombre.trim()) return "El nombre es requerido"
      if (!data.email.trim()) return "El correo electrónico es requerido"
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return "El correo electrónico no es válido"
      if (!data.direccion.trim()) return "La dirección es requerida"
      if (!data.telefono.trim()) return "El número de teléfono es requerido"
      if (!data.edad) return "La edad es requerida"
      if (!data.tienePolimetro) return "Indica si posees un plicómetro"
      return null
    case "pliegues":
      if (!data.pliegue_biceps) return "El pliegue cutáneo de bíceps es requerido"
      if (!data.pliegue_triceps) return "El pliegue cutáneo de tríceps es requerido"
      if (!data.pliegue_subescapular) return "El pliegue cutáneo subescapular es requerido"
      if (!data.pliegue_suprailiaco) return "El pliegue cutáneo suprailiaco es requerido"
      return null
    case "mediciones":
      if (!data.estatura) return "La estatura es requerida"
      if (!data.peso) return "El peso corporal es requerido"
      if (!data.medida_hombros) return "La medida de hombros es requerida"
      if (!data.brazo_relajado) return "La medida de brazo relajado es requerida"
      if (!data.brazo_contraido) return "La medida de brazo contraído es requerida"
      if (!data.cintura) return "La medida de cintura es requerida"
      if (!data.cadera) return "La medida de cadera es requerida"
      if (!data.muslo) return "La medida de muslo es requerida"
      if (!data.gluteo) return "La medida de glúteo es requerida"
      if (!data.pantorrilla) return "La medida de pantorrilla es requerida"
      if (!data.sexo) return "El sexo es requerido"
      return null
    case "pecho":
      return null // todos opcionales
    case "actividad":
      if (!data.objetivo) return "El objetivo es requerido"
      if (!data.nivel_actividad) return "El nivel de actividad es requerido"
      return null
  }
}

// ─── Shared UI helpers ───────────────────────────────────────────────────────

const inputCls =
  "border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"

// Prevents decimal point in integer fields
const blockDecimals = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "." || e.key === ",") e.preventDefault()
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label className="text-slate-300 text-sm leading-snug">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </Label>
      {children}
    </div>
  )
}

function RadioOption({ value, id, label }: { value: string; id: string; label: string }) {
  return (
    <div className="flex items-start space-x-2">
      <RadioGroupItem
        value={value}
        id={id}
        className="mt-0.5 border-slate-600 text-emerald-500 data-[state=checked]:border-emerald-500"
      />
      <Label htmlFor={id} className="text-slate-300 cursor-pointer font-normal leading-snug">
        {label}
      </Label>
    </div>
  )
}

// ─── Section components ──────────────────────────────────────────────────────

function Section1({ data, update }: { data: FormData; update: (u: Partial<FormData>) => void }) {
  return (
    <div className="space-y-5">
      <Field label="Nombre" required>
        <Input
          value={data.nombre}
          onChange={(e) => update({ nombre: e.target.value })}
          placeholder="Tu nombre completo"
          className={inputCls}
        />
      </Field>

      <Field label="Correo electrónico" required>
        <Input
          type="email"
          value={data.email}
          onChange={(e) => update({ email: e.target.value })}
          placeholder="correo@ejemplo.com"
          className={inputCls}
        />
      </Field>

      <Field label="Dirección" required>
        <Input
          value={data.direccion}
          onChange={(e) => update({ direccion: e.target.value })}
          placeholder="Tu dirección"
          className={inputCls}
        />
      </Field>

      <Field label="Número de teléfono" required>
        <Input
          type="tel"
          value={data.telefono}
          onChange={(e) => update({ telefono: e.target.value })}
          placeholder="+1 234 567 8900"
          className={inputCls}
        />
      </Field>

      <Field label="🎂 ¿Cuál es tu edad?" required>
        <Input
          type="number"
          step="1"
          min="1"
          max="120"
          value={data.edad}
          onChange={(e) => update({ edad: e.target.value })}
          onKeyDown={blockDecimals}
          placeholder="Ej: 25"
          className={inputCls}
        />
      </Field>

      <Field label="¿Posees un plicómetro?" required>
        <RadioGroup
          value={data.tienePolimetro}
          onValueChange={(v) => update({ tienePolimetro: v })}
          className="space-y-2 mt-1"
        >
          <RadioOption value="si" id="polimetro-si" label="Sí" />
          <RadioOption value="no" id="polimetro-no" label="No" />
        </RadioGroup>
      </Field>
    </div>
  )
}

function Section2({ data, update }: { data: FormData; update: (u: Partial<FormData>) => void }) {
  const field = (
    key: keyof FormData,
    label: string,
    placeholder: string
  ) => (
    <Field label={`💪 ${label}`} required>
      <Input
        type="number"
        step="1"
        min="0"
        value={data[key] as string}
        onChange={(e) => update({ [key]: e.target.value })}
        onKeyDown={blockDecimals}
        placeholder={placeholder}
        className={inputCls}
      />
    </Field>
  )

  return (
    <div className="space-y-5">
      {field("pliegue_biceps", "¿Cuál es tu pliegue cutáneo en bíceps en cm?", "Ej: 8")}
      {field("pliegue_triceps", "¿Cuál es tu pliegue cutáneo en tríceps en cm?", "Ej: 12")}
      {field("pliegue_subescapular", "¿Cuál es tu pliegue cutáneo en subescapular en cm?", "Ej: 15")}
      {field("pliegue_suprailiaco", "¿Cuál es tu pliegue cutáneo en suprailiaco en cm?", "Ej: 18")}
    </div>
  )
}

function Section3({ data, update }: { data: FormData; update: (u: Partial<FormData>) => void }) {
  const intField = (key: keyof FormData, label: string, placeholder: string) => (
    <Field label={label} required>
      <Input
        type="number"
        step="1"
        min="0"
        value={data[key] as string}
        onChange={(e) => update({ [key]: e.target.value })}
        onKeyDown={blockDecimals}
        placeholder={placeholder}
        className={inputCls}
      />
    </Field>
  )

  return (
    <div className="space-y-5">
      <Field label="📏 ¿Cuál es tu estatura en metros?" required>
        <Input
          type="number"
          step="0.01"
          min="0"
          value={data.estatura}
          onChange={(e) => update({ estatura: e.target.value })}
          placeholder="Ej: 1.75"
          className={inputCls}
        />
      </Field>

      {intField("peso", "⚖️ ¿Cuál es tu peso corporal en kg?", "Ej: 70")}
      {intField("medida_hombros", "💪 ¿Cuál es tu medida de hombros en cm?", "Ej: 110")}
      {intField("brazo_relajado", "💪 ¿Cuál es tu medida de brazo relajado en cm?", "Ej: 32")}
      {intField("brazo_contraido", "💪 ¿Cuál es tu medida de brazo contraído en cm?", "Ej: 35")}
      {intField("cintura", "📏 ¿Cuál es tu cintura en cm?", "Ej: 80")}
      {intField("cadera", "📏 ¿Cuál es tu cadera en cm?", "Ej: 95")}
      {intField("muslo", "📏 ¿Cuál es tu muslo en cm?", "Ej: 55")}
      {intField("gluteo", "🍑 ¿Cuál es tu glúteo en cm?", "Ej: 98")}
      {intField("pantorrilla", "🦵 ¿Cuál es tu pantorrilla en cm?", "Ej: 38")}

      <Field label="Sexo" required>
        <RadioGroup
          value={data.sexo}
          onValueChange={(v) => update({ sexo: v })}
          className="space-y-2 mt-1"
        >
          <RadioOption value="hombre" id="sexo-hombre" label="Hombre" />
          <RadioOption value="mujer" id="sexo-mujer" label="Mujer" />
        </RadioGroup>
      </Field>
    </div>
  )
}

function Section4({ data, update }: { data: FormData; update: (u: Partial<FormData>) => void }) {
  return (
    <div className="space-y-5">
      <p className="text-slate-400 text-sm">Todos los campos de esta sección son opcionales.</p>

      <Field label="📏 ¿Cuánto mide tu pectoral inspirado en cm?">
        <Input
          type="number"
          step="1"
          min="0"
          value={data.pectoral_inspirado}
          onChange={(e) => update({ pectoral_inspirado: e.target.value })}
          onKeyDown={blockDecimals}
          placeholder="Ej: 100"
          className={inputCls}
        />
      </Field>

      <Field label="📏 ¿Cuánto mide tu pectoral espirado en cm?">
        <Input
          type="number"
          step="1"
          min="0"
          value={data.pectoral_espirado}
          onChange={(e) => update({ pectoral_espirado: e.target.value })}
          onKeyDown={blockDecimals}
          placeholder="Ej: 95"
          className={inputCls}
        />
      </Field>
    </div>
  )
}

const ACTIVITIES = ["Gimnasio", "Crossfit", "BaseBall", "Natación", "Fútbol"]

function Section5({ data, update }: { data: FormData; update: (u: Partial<FormData>) => void }) {
  const toggleActivity = (activity: string, checked: boolean) => {
    update({
      actividades: checked
        ? [...data.actividades, activity]
        : data.actividades.filter((a) => a !== activity),
    })
  }

  return (
    <div className="space-y-6">
      <Field label="🏁 ¿Cuál es tu objetivo?" required>
        <RadioGroup
          value={data.objetivo}
          onValueChange={(v) => update({ objetivo: v })}
          className="space-y-2 mt-1"
        >
          <RadioOption
            value="adelgazar"
            id="obj-adelgazar"
            label="Adelgazar (disminución de grasa, agua, músculo)"
          />
          <RadioOption
            value="tonificar"
            id="obj-tonificar"
            label="Tonificar (perder grasa y ganar o fortalecer músculo para endurecerlo y definirlo)"
          />
          <RadioOption
            value="aumentar"
            id="obj-aumentar"
            label="Aumentar de peso (ganar músculo, pero considerando un posible aumento de grasa)"
          />
        </RadioGroup>
      </Field>

      <Field label="💪 ¿Cuál es tu nivel de actividad?" required>
        <RadioGroup
          value={data.nivel_actividad}
          onValueChange={(v) => update({ nivel_actividad: v })}
          className="space-y-2 mt-1"
        >
          <RadioOption value="sedentario" id="niv-sedentario" label="Sedentario" />
          <RadioOption value="ligero" id="niv-ligero" label="Ligero / Actividad muy ligera" />
          <RadioOption value="moderado" id="niv-moderado" label="Moderado" />
          <RadioOption value="activo" id="niv-activo" label="Activo" />
          <RadioOption value="muy_activo" id="niv-muy_activo" label="Muy activo / Intenso" />
        </RadioGroup>
      </Field>

      <Field label="🏋️ ¿Qué actividad física realizas?">
        <div className="space-y-3 mt-1">
          {ACTIVITIES.map((activity) => (
            <div key={activity} className="flex items-center space-x-3">
              <Checkbox
                id={`act-${activity}`}
                checked={data.actividades.includes(activity)}
                onCheckedChange={(checked) => toggleActivity(activity, checked === true)}
                className="border-slate-600 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
              />
              <Label
                htmlFor={`act-${activity}`}
                className="text-slate-300 cursor-pointer font-normal"
              >
                {activity}
              </Label>
            </div>
          ))}

          {/* Otro */}
          <div className="flex items-center space-x-3">
            <Checkbox
              id="act-otro"
              checked={data.actividades.includes("otro")}
              onCheckedChange={(checked) => {
                toggleActivity("otro", checked === true)
                if (!checked) update({ otro_actividad: "" })
              }}
              className="border-slate-600 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
            />
            <Label htmlFor="act-otro" className="text-slate-300 cursor-pointer font-normal">
              Otro
            </Label>
          </div>
          {data.actividades.includes("otro") && (
            <Input
              value={data.otro_actividad}
              onChange={(e) => update({ otro_actividad: e.target.value })}
              placeholder="Especifica la actividad"
              className={`ml-7 ${inputCls}`}
            />
          )}
        </div>
      </Field>
    </div>
  )
}

// ─── Payload builder ─────────────────────────────────────────────────────────

function buildPayload(d: FormData) {
  const pf = parseFloat
  const pi = (v: string) => parseInt(v, 10)

  const sex = normalizeSex(d.sexo)
  const age = pi(d.edad)
  const weight_kg = pf(d.peso)
  const height_m = pf(d.estatura)
  const waist_cm = pi(d.cintura)
  const hip_cm = pi(d.cadera)
  const activity_level = activityLevelIndex(d.nivel_actividad)

  const hasSkinfolds = d.tienePolimetro === "si"
  const skinfolds = hasSkinfolds
    ? {
        biceps_cm:      pi(d.pliegue_biceps),
        triceps_cm:     pi(d.pliegue_triceps),
        subscapular_cm: pi(d.pliegue_subescapular),
        suprailiac_cm:  pi(d.pliegue_suprailiaco),
      }
    : { biceps_cm: 0, triceps_cm: 0, subscapular_cm: 0, suprailiac_cm: 0 }

  // ── Calculations ──
  const bmi  = calculateBMI(weight_kg, height_m)
  const whr  = calculateWHR(waist_cm, hip_cm)
  const whr_diagnosis = calculateWHRDiagnosis(sex, whr)

  const bodyFat = hasSkinfolds ? calculateBodyFat(sex, age, skinfolds) : null
  const fat_mass_kg      = bodyFat ? calculateFatMass(weight_kg, bodyFat.percentage) : null
  const fat_free_mass_kg = bodyFat ? calculateFatFreeMass(weight_kg, fat_mass_kg!) : null
  const muscle_mass_kg   = fat_free_mass_kg !== null ? calculateMuscleMass(fat_free_mass_kg) : null
  const protein_intake_g = fat_free_mass_kg !== null ? calculateProteinIntake(fat_free_mass_kg) : null

  const bmr             = calculateBMR(weight_kg, height_m, age, sex)
  const tef             = calculateTEF(bmr)
  const bmr_tef         = calculateBMR_TEF(bmr, tef)
  const activity_factor = calculateActivityFactor(activity_level)
  const total_calories  = calculateTotalCalories(bmr_tef, activity_factor)

  return {
    form_data: {
      timestamp:             new Date().toISOString(),
      name:                  d.nombre,
      email:                 d.email,
      address:               d.direccion,
      phone:                 d.telefono,
      age,
      sex,
      height_m:              pf(d.estatura),
      weight_kg,
      has_skinfold_caliper:  hasSkinfolds,
      skinfold_biceps_cm:    hasSkinfolds ? skinfolds.biceps_cm      : null,
      skinfold_triceps_cm:   hasSkinfolds ? skinfolds.triceps_cm     : null,
      skinfold_subscapular_cm: hasSkinfolds ? skinfolds.subscapular_cm : null,
      skinfold_suprailiac_cm: hasSkinfolds ? skinfolds.suprailiac_cm  : null,
      shoulders_cm:          pi(d.medida_hombros),
      relaxed_arm_cm:        pi(d.brazo_relajado),
      contracted_arm_cm:     pi(d.brazo_contraido),
      waist_cm,
      hip_cm,
      thigh_cm:              pi(d.muslo),
      gluteus_cm:            pi(d.gluteo),
      calf_cm:               pi(d.pantorrilla),
      chest_inspired_cm:     d.pectoral_inspirado ? pi(d.pectoral_inspirado) : null,
      chest_expired_cm:      d.pectoral_espirado  ? pi(d.pectoral_espirado)  : null,
      activity_level,
      goal:                  translateGoal(d.objetivo),
      activities:            translateActivities(d.actividades, d.otro_actividad),
    },
    results: {
      bmi,
      whr,
      whr_diagnosis,
      body_fat_percentage:  bodyFat?.percentage   ?? null,
      body_fat_percentile:  bodyFat?.percentile    ?? null,
      fat_mass_kg,
      fat_free_mass_kg,
      muscle_mass_kg,
      protein_intake_g_per_day: protein_intake_g,
      bmr,
      tef,
      bmr_tef,
      activity_factor,
      total_calories,
      required_calories: total_calories, // adjust per goal when needed
    },
  }
}

// ─── Success screen ──────────────────────────────────────────────────────────

function SuccessScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/20 ring-4 ring-emerald-500/30">
            <CheckCircle2 className="h-12 w-12 text-emerald-400" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">¡Formulario enviado!</h1>
        <p className="text-slate-400 text-lg max-w-sm mx-auto">
          Gracias por completar tu evaluación física. Nos pondremos en contacto contigo pronto.
        </p>
      </div>
    </div>
  )
}

// ─── Main page ───────────────────────────────────────────────────────────────

const WEBHOOK_URL = process.env.NEXT_PUBLIC_WEBHOOK_URL ?? ""

export default function FormularioPage() {
  const [data, setData] = useState<FormData>(initialData)
  const [sectionIndex, setSectionIndex] = useState(0)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const update = (updates: Partial<FormData>) => {
    setData((prev) => ({ ...prev, ...updates }))
  }

  const sections = getSections(data)
  const currentSection = sections[sectionIndex]
  const totalSections = sections.length
  const isLastSection = sectionIndex === totalSections - 1

  const handleNext = () => {
    const err = validateSection(currentSection, data)
    if (err) { setError(err); return }
    setError("")
    setSectionIndex((prev) => prev + 1)
  }

  const handleBack = () => {
    setError("")
    setSectionIndex((prev) => prev - 1)
  }

  const handleSubmit = async () => {
    const err = validateSection(currentSection, data)
    if (err) { setError(err); return }
    setError("")
    setSubmitting(true)

    try {
      const payload = buildPayload(data)
      await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      setSubmitted(true)
    } catch {
      setError("Error al enviar el formulario. Por favor intenta de nuevo.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) return <SuccessScreen />

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10">
      <div className="mx-auto max-w-2xl">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
              <Dumbbell className="h-7 w-7 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Forte</h1>
          <p className="text-slate-400 mt-1">Formulario de evaluación física</p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-300 font-medium">{SECTION_TITLES[currentSection]}</span>
            <span className="text-slate-500">
              Sección {sectionIndex + 1} de {totalSections}
            </span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${((sectionIndex + 1) / totalSections) * 100}%` }}
            />
          </div>
        </div>

        {/* Form card */}
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white text-xl">
              {SECTION_TITLES[currentSection]}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentSection === "personal"   && <Section1 data={data} update={update} />}
            {currentSection === "pliegues"   && <Section2 data={data} update={update} />}
            {currentSection === "mediciones" && <Section3 data={data} update={update} />}
            {currentSection === "pecho"      && <Section4 data={data} update={update} />}
            {currentSection === "actividad"  && <Section5 data={data} update={update} />}

            {error && (
              <div className="mt-5 text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg p-3">
                {error}
              </div>
            )}

            {/* Navigation */}
            <div className="mt-6 flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={sectionIndex === 0}
                className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Anterior
              </Button>

              {isLastSection ? (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-70"
                >
                  {submitting ? (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white inline-block" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  )}
                  {submitting ? "Enviando..." : "Enviar formulario"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Siguiente
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
