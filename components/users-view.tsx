"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, CreditCard, Calendar, Dumbbell, UtensilsCrossed } from "lucide-react"
import type { Member } from "@/app/page"

interface UsersViewProps {
  members: Member[]
  onUpdatePayment: (id: string) => void
}

export function UsersView({ members, onUpdatePayment }: UsersViewProps) {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredMembers = useMemo(() => {
    const query = searchQuery.toLowerCase()
    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.phone.includes(query),
    )
  }, [members, searchQuery])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })
  }

  const getDaysAgo = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const diffTime = today.getTime() - date.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-white">Usuarios</CardTitle>
        <CardDescription className="text-slate-400">Busca y administra los usuarios registrados</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Buscar por nombre, email o teléfono..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-slate-700 bg-slate-800/50 pl-10 text-white placeholder:text-slate-500"
          />
        </div>

        <div className="space-y-3">
          {filteredMembers.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              {searchQuery ? "No se encontraron usuarios" : "No hay usuarios registrados"}
            </div>
          ) : (
            filteredMembers.map((member) => {
              const daysAgo = getDaysAgo(member.lastPayment)
              const isExpiringSoon = daysAgo > 25 && member.status === "activo"

              return (
                <Card key={member.id} className="border-slate-700 bg-slate-800/30">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-balance font-semibold text-white">{member.name}</h3>
                          <Badge
                            variant={member.status === "activo" ? "default" : "destructive"}
                            className={member.status === "activo" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                          >
                            {member.status}
                          </Badge>
                          <Badge variant="outline" className="border-slate-600 text-slate-300">
                            {member.membershipType}
                          </Badge>
                        </div>

                        <div className="grid gap-1 text-sm text-slate-400 md:grid-cols-2">
                          <div>📧 {member.email}</div>
                          <div>📱 {member.phone}</div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Inicio: {formatDate(member.startDate)}
                          </div>
                          <div
                            className={`flex items-center gap-1 ${
                              member.status === "vencido"
                                ? "text-red-400"
                                : isExpiringSoon
                                  ? "text-yellow-400"
                                  : "text-emerald-400"
                            }`}
                          >
                            <CreditCard className="h-3 w-3" />
                            Último pago: {formatDate(member.lastPayment)} ({daysAgo} días)
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
                          onClick={() => {}}
                        >
                          <Dumbbell className="mr-2 h-4 w-4" />
                          Workouts
                        </Button>
                        <Button
                          variant="outline"
                          className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
                          onClick={() => {}}
                        >
                          <UtensilsCrossed className="mr-2 h-4 w-4" />
                          Meals
                        </Button>
                        <Button
                          onClick={() => onUpdatePayment(member.id)}
                          className="bg-emerald-600 hover:bg-emerald-700"
                        >
                          Registrar Pago
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
