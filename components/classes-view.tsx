"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { GymClass } from "@/components/create-class-button"
import type { Activity } from "@/components/activities-view"

interface ClassesViewProps {
  classes: GymClass[]
  activities: Activity[]
}

export function ClassesView({ classes, activities }: ClassesViewProps) {
  const getActivityName = (id: string) =>
    activities.find((a) => a.id === id)?.name ?? "Actividad"

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-white">Clases</CardTitle>
        <CardDescription className="text-slate-400">
          Listado de clases creadas: especiales y recurrentes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {classes.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            No hay clases registradas
          </div>
        ) : (
          classes.map((c) => (
            <Card key={c.id} className="border-slate-700 bg-slate-800/30">
              <CardContent className="p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-white">{getActivityName(c.activityId)}</h3>
                      <Badge
                        variant="outline"
                        className="border-slate-600 text-slate-300"
                      >
                        {c.kind === "especial" ? "Especial" : "Recurrente"}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400">
                      {c.kind === "especial"
                        ? `Fecha: ${c.date} · Hora: ${c.time}`
                        : `Día: ${c.day} · Hora: ${c.time}`}
                    </p>
                    <p className="text-xs text-slate-500">Instructor: {c.instructor}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  )
}
