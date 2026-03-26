"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { User, Calendar, FilePlus2 } from "lucide-react";
import type { Member } from "@/app/page";
import type { GymClass } from "@/components/create-class-button";
import type { Activity } from "@/components/activities-view";

interface DashboardViewProps {
  members: Member[];
  classes: GymClass[];
  activities: Activity[];
}

export function DashboardView({
  members,
  classes,
  activities,
}: DashboardViewProps) {
  const stats = useMemo(() => {
    const active = members.filter((m) => m.status === "activo").length;
    const expired = members.filter((m) => m.status === "vencido").length;
    return { total: members.length, active, expired };
  }, [members]);

  const spanishDays = [
    "domingo",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado",
  ];
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const todayDay = spanishDays[today.getDay()];

  const classesToday = useMemo(() => {
    return classes.filter((c) => {
      if (c.kind === "especial") return c.date === todayStr;
      return c.day === todayDay;
    });
  }, [classes, todayStr, todayDay]);

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");

  const getActivityName = (id: string) =>
    activities.find((a) => a.id === id)?.name ?? "Actividad";

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2">
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-sm font-medium text-slate-300">
              Miembros Activos
            </CardTitle>
            <User className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="py-3">
            <div className="text-xl font-bold text-white">{stats.active}</div>
          </CardContent>
        </Card>

        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-sm font-medium text-slate-300">
              Miembros sin renovar
            </CardTitle>
            <User className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent className="py-3">
            <div className="text-xl font-bold text-white">{stats.expired}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-sm font-medium text-slate-300">
              Clases del día
            </CardTitle>
            <CardDescription className="text-slate-400">
              {todayDay.charAt(0).toUpperCase() + todayDay.slice(1)} ·{" "}
              {today.toLocaleDateString()}
            </CardDescription>
          </div>
          <Calendar className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent className="space-y-3">
          {classesToday.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              No hay clases programadas para hoy
            </div>
          ) : (
            classesToday.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-800/40 p-3"
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={!!checked[c.id]}
                    onCheckedChange={(v) =>
                      setChecked((prev) => ({ ...prev, [c.id]: !!v }))
                    }
                  />
                  <div>
                    <div className="font-medium text-white">
                      {getActivityName(c.activityId)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {c.kind === "especial"
                        ? `Hora: ${c.time}`
                        : `Hora: ${c.time}`}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
                  onClick={() => {
                    setOpenNoteId(c.id);
                    setNoteDraft(notes[c.id] ?? "");
                  }}
                >
                  <FilePlus2 className="mr-2 h-4 w-4" />
                  Agregar nota
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!openNoteId}
        onOpenChange={(o) => !o && setOpenNoteId(null)}
      >
        <DialogContent className="bg-slate-900 border-slate-800 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">Agregar nota</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label className="text-slate-300">Nota</Label>
            <Input
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Escribe una nota"
              className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
            />
          </div>
          <DialogFooter>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => {
                if (openNoteId) {
                  setNotes((prev) => ({
                    ...prev,
                    [openNoteId]: noteDraft.trim(),
                  }));
                  setOpenNoteId(null);
                  setNoteDraft("");
                }
              }}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
