"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Activity } from "@/components/activities-view";
import { PlusCircle } from "lucide-react";

export type GymClass = {
  id: string;
  activityId: string;
  kind: "especial" | "recurrente";
  date?: string;
  day?: string;
  time: string;
  instructor: string;
};

interface CreateClassButtonProps {
  activities: Activity[];
  onAddClass: (gymClass: Omit<GymClass, "id">) => void;
}

export function CreateClassButton({
  activities,
  onAddClass,
}: CreateClassButtonProps) {
  const [open, setOpen] = useState(false);
  const [activityId, setActivityId] = useState(activities[0]?.id ?? "");
  const [kind, setKind] = useState<"especial" | "recurrente">("especial");
  const [date, setDate] = useState("");
  const [day, setDay] = useState("lunes");
  const [time, setTime] = useState("");
  const [instructor, setInstructor] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityId || !instructor.trim()) return;
    if (kind === "especial" && (!date || !time)) return;
    if (kind === "recurrente" && (!day || !time)) return;
    onAddClass({
      activityId,
      kind,
      date: kind === "especial" ? date : undefined,
      day: kind === "recurrente" ? day : undefined,
      time,
      instructor: instructor.trim(),
    });
    setOpen(false);
    setDate("");
    setDay("lunes");
    setTime("");
    setInstructor("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
          onClick={() => setOpen(true)}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Crear Clase
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Nueva Clase</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-300">Actividad</Label>
            <Select value={activityId} onValueChange={setActivityId}>
              <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-slate-700 bg-slate-900">
                {activities.map((a) => (
                  <SelectItem key={a.id} value={a.id} className="text-white">
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Tipo de clase</Label>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <RadioGroup
                  value={kind}
                  onValueChange={(v) => setKind(v as "especial" | "recurrente")}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="especial" id="clase-especial" />
                    <Label htmlFor="clase-especial" className="text-slate-300">
                      Especial (fecha y hora)
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="recurrente" id="clase-recurrente" />
                    <Label
                      htmlFor="clase-recurrente"
                      className="text-slate-300"
                    >
                      Recurrente (día y hora)
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {kind === "especial" ? (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="class-date" className="text-slate-300">
                    Fecha
                  </Label>
                  <Input
                    id="class-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="class-time" className="text-slate-300">
                    Hora
                  </Label>
                  <Input
                    id="class-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-slate-300">Día</Label>
                  <Select value={day} onValueChange={setDay}>
                    <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-slate-700 bg-slate-900">
                      {[
                        "lunes",
                        "martes",
                        "miércoles",
                        "jueves",
                        "viernes",
                        "sábado",
                        "domingo",
                      ].map((d) => (
                        <SelectItem key={d} value={d} className="text-white">
                          {d.charAt(0).toUpperCase() + d.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="class-time2" className="text-slate-300">
                    Hora
                  </Label>
                  <Input
                    id="class-time2"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-instructor" className="text-slate-300">
              Instructor
            </Label>
            <Input
              id="class-instructor"
              placeholder="Nombre del instructor"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              required
              className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
            />
          </div>

          <DialogFooter>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white w-full"
            >
              Crear
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
