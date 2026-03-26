"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

export function SettingsView() {
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState("oscuro");

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="text-white">Configuraciones</CardTitle>
        <CardDescription className="text-slate-400">
          Preferencias básicas de la aplicación
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-slate-300">Tema</Label>
          <Select value={theme} onValueChange={setTheme}>
            <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-slate-700 bg-slate-900">
              <SelectItem value="oscuro" className="text-white">
                Oscuro
              </SelectItem>
              <SelectItem value="claro" className="text-white">
                Claro
              </SelectItem>
              <SelectItem value="sistema" className="text-white">
                Sistema
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-slate-300">Notificaciones</Label>
          <div className="flex items-center gap-3">
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
            <span className="text-sm text-slate-400">
              {notifications ? "Activadas" : "Desactivadas"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
