"use client"

import type React from "react"
import { useState } from "react"
import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth"
import { auth, googleProvider } from "@/lib/firebase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Dumbbell, LogIn } from "lucide-react"

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Usuario o contraseña incorrectos",
  "auth/user-not-found": "Usuario o contraseña incorrectos",
  "auth/wrong-password": "Usuario o contraseña incorrectos",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e inténtalo de nuevo",
  "auth/popup-closed-by-user": "Se cerró la ventana de Google. Inténtalo de nuevo",
  "auth/cancelled-popup-request": "",
}

interface LoginFormProps {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [formData, setFormData] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState<"email" | "google" | null>(null)

  if (!auth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <p className="text-amber-400 font-medium mb-2">Firebase no está configurado</p>
          <p className="text-slate-400 text-sm">
            Agrega las variables <code className="text-slate-300">NEXT_PUBLIC_FIREBASE_*</code> en{" "}
            <code className="text-slate-300">.env.local</code> y reinicia el servidor.
          </p>
        </div>
      </div>
    )
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading("email")

    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password)
      onSuccess()
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? ""
      setError(FIREBASE_ERROR_MESSAGES[code] ?? "Error al iniciar sesión")
    } finally {
      setLoading(null)
    }
  }

  const handleGoogleLogin = async () => {
    setError("")
    setLoading("google")

    try {
      await signInWithPopup(auth, googleProvider)
      onSuccess()
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? ""
      const message = FIREBASE_ERROR_MESSAGES[code]
      if (message !== "") setError(message ?? "Error al iniciar sesión con Google")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900/50 backdrop-blur">
        <CardHeader className="space-y-3">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
              <Dumbbell className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-center text-2xl text-white">Sistema de Gestión</CardTitle>
          <CardDescription className="text-center text-slate-400">
            Ingresa tus credenciales para acceder al panel administrativo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Google Sign-In */}
          <Button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading !== null}
            variant="outline"
            className="w-full border-slate-700 bg-slate-800/50 text-white hover:bg-slate-800"
          >
            {loading === "google" ? (
              "Conectando..."
            ) : (
              <>
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continuar con Google
              </>
            )}
          </Button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-800" />
            <span className="text-xs text-slate-500">o con email</span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          {/* Email/Password */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@ejemplo.com"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                required
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                required
                className="border-slate-700 bg-slate-800/50 text-white placeholder:text-slate-500"
              />
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg p-3">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading !== null}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <LogIn className="mr-2 h-4 w-4" />
              {loading === "email" ? "Iniciando sesión..." : "Iniciar Sesión"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
