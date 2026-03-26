"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Activity } from "@/components/activities-view";
import type { GymClass } from "@/components/create-class-button";
import type { TrainingPlan } from "@/app/page";

interface PlansViewProps {
  plans: TrainingPlan[];
  activities: Activity[];
  classes: GymClass[];
  onAddPlan: (plan: Omit<TrainingPlan, "id">) => void;
}

export function PlansView({
  plans,
  activities,
  classes,
  onAddPlan,
}: PlansViewProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [itemType, setItemType] = useState<"activity" | "class">("activity");
  const [itemId, setItemId] = useState<string>("");
  const [items, setItems] = useState<
    Array<{ type: "activity" | "class"; id: string }>
  >([]);

  const addItem = () => {
    if (!itemId) return;
    setItems((prev) => [...prev, { type: itemType, id: itemId }]);
    setItemId("");
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || items.length === 0) return;
    onAddPlan({
      name: name.trim(),
      description: description.trim(),
      items,
    });
    setName("");
    setDescription("");
    setItems([]);
    setItemId("");
    setItemType("activity");
  };

  const labelForItem = (type: "activity" | "class", id: string) => {
    if (type === "activity")
      return activities.find((a) => a.id === id)?.name ?? "Actividad";
    const c = classes.find((cl) => cl.id === id);
    if (!c) return "Clase";
    return `${
      activities.find((a) => a.id === c.activityId)?.name ?? "Clase"
    } · ${c.kind === "especial" ? c.time : c.day + " " + c.time}`;
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white">
            Crear Plan de Entrenamiento
          </CardTitle>
          <CardDescription className="text-slate-400">
            Un plan puede incluir actividades y/o clases específicas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-1">
              <Label className="text-slate-300">Nombre del plan</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Plan Fuerza Intermedio"
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label className="text-slate-300">Descripción (opcional)</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Breve detalle"
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label className="text-slate-300">Añadir elemento</Label>
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={itemType}
                  onValueChange={(v) => setItemType(v as "activity" | "class")}
                >
                  <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-slate-700 bg-slate-900">
                    <SelectItem value="activity" className="text-white">
                      Actividad
                    </SelectItem>
                    <SelectItem value="class" className="text-white">
                      Clase
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Select value={itemId} onValueChange={setItemId}>
                  <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                    <SelectValue
                      placeholder={
                        itemType === "activity"
                          ? "Selecciona actividad"
                          : "Selecciona clase"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="border-slate-700 bg-slate-900">
                    {(itemType === "activity" ? activities : classes).map(
                      (it: Activity | GymClass) => {
                        const id = (it as any).id as string;
                        return (
                          <SelectItem
                            key={id}
                            value={id}
                            className="text-white"
                          >
                            {itemType === "activity"
                              ? (it as Activity).name
                              : labelForItem("class", id)}
                          </SelectItem>
                        );
                      }
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                onClick={addItem}
                className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Añadir al plan
              </Button>
            </div>

            <div className="md:col-span-3 space-y-3">
              <Label className="text-slate-300">Elementos del plan</Label>
              <div className="space-y-2">
                {items.length === 0 ? (
                  <div className="rounded-md border border-slate-800 bg-slate-800/40 p-3 text-slate-500">
                    Aún no has añadido elementos
                  </div>
                ) : (
                  items.map((it, idx) => (
                    <div
                      key={`${it.type}-${it.id}-${idx}`}
                      className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-800/40 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className="border-slate-600 text-slate-300"
                        >
                          {it.type === "activity" ? "Actividad" : "Clase"}
                        </Badge>
                        <span className="text-white">
                          {labelForItem(it.type, it.id)}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
                        onClick={() => removeItem(idx)}
                      >
                        Quitar
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Guardar Plan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white">Planes creados</CardTitle>
          <CardDescription className="text-slate-400">
            Gestiona tus planes de entrenamiento
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {plans.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              No hay planes creados
            </div>
          ) : (
            plans.map((p) => (
              <Card key={p.id} className="border-slate-700 bg-slate-800/30">
                <CardContent className="p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1 space-y-2">
                      <h3 className="font-semibold text-white">{p.name}</h3>
                      {p.description ? (
                        <p className="text-sm text-slate-400">
                          {p.description}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        {p.items.map(
                          (
                            it: { type: "activity" | "class"; id: string },
                            idx: number
                          ) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="border-slate-600 text-slate-300"
                            >
                              {it.type === "activity" ? "Act." : "Clase"} ·{" "}
                              {labelForItem(it.type, it.id)}
                            </Badge>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
