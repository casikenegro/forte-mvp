"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Member } from "@/app/page"
import { UserPlus } from "lucide-react"

interface RegisterFormProps {
  onAddMember: (member: Omit<Member, "id">) => void
}

export function RegisterForm({ onAddMember }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    membershipType: "básica" as "básica" | "premium" | "vip",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const today = new Date().toISOString().split("T")[0]
    const newMember: Omit<Member, "id"> = {
      ...formData,
      startDate: today,
      lastPayment: today,
      status: "activo",
    }

    onAddMember(newMember)

    // Reset form
    setFormData({
      name: "",
      email: "",
      phone: "",
      membershipType: "básica",
    })
  }

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur mx-auto max-w-2xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
            <UserPlus className="h-5 w-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-white">Registrar Nuevo Miembro</CardTitle>
            <CardDescription className="text-slate-400">
              Completa el formulario para añadir un nuevo usuario
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-300">
              Nombre Completo
            </Label>
            <Input
              id="name"
              placeholder="Ej: Juan Pérez"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              required
              className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">
              Correo Electrónico
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Ej: juan@email.com"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              required
              className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-slate-300">
              Teléfono
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Ej: +34 612 345 678"
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              required
              className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="membership" className="text-slate-300">
              Tipo de Membresía
            </Label>
            <Select
              value={formData.membershipType}
              onValueChange={(value: "básica" | "premium" | "vip") =>
                setFormData((prev) => ({ ...prev, membershipType: value }))
              }
            >
              <SelectTrigger className="border-slate-700 bg-slate-800/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-slate-700 bg-slate-900">
                <SelectItem value="básica" className="text-white">
                  Básica
                </SelectItem>
                <SelectItem value="premium" className="text-white">
                  Premium
                </SelectItem>
                <SelectItem value="vip" className="text-white">
                  VIP
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
            <UserPlus className="mr-2 h-4 w-4" />
            Registrar Miembro
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
