"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, PlusCircle, Dumbbell } from "lucide-react";

export type Activity = {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  category: string;
  schedule: string;
  capacity: number;
};

interface ActivitiesViewProps {
  activities: Activity[];
  onAddActivity: (activity: Omit<Activity, "id">) => void;
  onToggleActive: (id: string) => void;
}

export function ActivitiesView({
  activities,
  onAddActivity,
  onToggleActive,
}: ActivitiesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState<Omit<Activity, "id">>({
    name: "",
    description: "",
    active: true,
    category: "General",
    schedule: "",
    capacity: 20,
  });

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return activities.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.description || "").toLowerCase().includes(q)
    );
  }, [activities, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onAddActivity({
      name: formData.name.trim(),
      description: formData.description?.trim() || "",
      active: formData.active,
      category: formData.category,
      schedule: formData.schedule,
      capacity: Number(formData.capacity) || 0,
    });
    setFormData({
      name: "",
      description: "",
      active: true,
      category: "General",
      schedule: "",
      capacity: 20,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Total Actividades
            </CardTitle>
            <Dumbbell className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {activities.length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Activas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {activities.filter((a) => a.active).length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Inactivas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {activities.filter((a) => !a.active).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white">Registrar Actividad</CardTitle>
          <CardDescription className="text-slate-400">
            Añade nuevas actividades al catálogo del gimnasio
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="activity-name" className="text-slate-300">
                Nombre
              </Label>
              <Input
                id="activity-name"
                placeholder="Ej: Yoga, HIIT, Pilates"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                required
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="activity-desc" className="text-slate-300">
                Descripción (opcional)
              </Label>
              <Input
                id="activity-desc"
                placeholder="Breve detalle"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label className="text-slate-300">Categoría</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-900">
                  <SelectItem value="General" className="text-white">
                    General
                  </SelectItem>
                  <SelectItem value="Máquinas" className="text-white">
                    Máquinas
                  </SelectItem>
                  <SelectItem value="CrossFit" className="text-white">
                    CrossFit
                  </SelectItem>
                  <SelectItem value="Boxeo" className="text-white">
                    Boxeo
                  </SelectItem>
                  <SelectItem value="Spinning" className="text-white">
                    Spinning
                  </SelectItem>
                  <SelectItem value="Natación" className="text-white">
                    Natación
                  </SelectItem>
                  <SelectItem value="Sauna" className="text-white">
                    Sauna
                  </SelectItem>
                  <SelectItem value="Yoga" className="text-white">
                    Yoga
                  </SelectItem>
                  <SelectItem value="HIIT" className="text-white">
                    HIIT
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="activity-schedule" className="text-slate-300">
                Horario
              </Label>
              <Input
                id="activity-schedule"
                placeholder="Ej: L-V 7:00–21:00"
                value={formData.schedule}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, schedule: e.target.value }))
                }
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="activity-capacity" className="text-slate-300">
                Capacidad
              </Label>
              <Input
                id="activity-capacity"
                type="number"
                min={0}
                placeholder="Ej: 20"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    capacity: Number(e.target.value),
                  }))
                }
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <Label className="text-slate-300">Estado</Label>
              <div className="flex items-center gap-3">
                <Switch
                  checked={formData.active}
                  onCheckedChange={(v) =>
                    setFormData((prev) => ({ ...prev, active: v }))
                  }
                />
                <span className="text-sm text-slate-400">
                  {formData.active ? "Activa" : "Inactiva"}
                </span>
              </div>
            </div>
            <div className="md:col-span-3">
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Actividad
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white">Listado de Actividades</CardTitle>
          <CardDescription className="text-slate-400">
            Busca y gestiona las actividades disponibles
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Buscar por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-slate-700 bg-slate-800/50 pl-10 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                {searchQuery
                  ? "No se encontraron actividades"
                  : "No hay actividades"}
              </div>
            ) : (
              filtered.map((a) => (
                <Card key={a.id} className="border-slate-700 bg-slate-800/30">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-white">{a.name}</h3>
                          <Badge
                            variant={a.active ? "default" : "outline"}
                            className={
                              a.active
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "border-slate-600 text-slate-300"
                            }
                          >
                            {a.active ? "Activa" : "Inactiva"}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="border-slate-600 text-slate-300"
                          >
                            {a.category}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="border-slate-600 text-slate-300"
                          >
                            Cap: {a.capacity}
                          </Badge>
                        </div>
                        {a.description ? (
                          <p className="text-sm text-slate-400">
                            {a.description}
                          </p>
                        ) : null}
                        {a.schedule ? (
                          <p className="text-xs text-slate-500">
                            Horario: {a.schedule}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={a.active}
                          onCheckedChange={() => onToggleActive(a.id)}
                        />
                        <span className="text-sm text-slate-400">
                          {a.active ? "Desactivar" : "Activar"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
