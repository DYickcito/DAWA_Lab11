"use client"

import { useState } from "react"
import { useAppState } from "@/lib/state-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Spinner } from "@/components/ui/spinner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function SettingsTab() {
  const { settings, updateSettings, isActionLoading } = useAppState()
  
  const [formData, setFormData] = useState({
    dashboardName: settings.dashboardName,
    simulatedLatency: settings.simulatedLatency,
    enableNotifications: settings.enableNotifications,
    autoSave: settings.autoSave,
    themeMode: settings.themeMode,
  })

  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaveSuccess(false)
    
    // Call context settings updater
    await updateSettings(formData)
    setSaveSuccess(true)

    // Clear success message after 4s
    setTimeout(() => {
      setSaveSuccess(false)
    }, 4000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {saveSuccess && (
        <Alert className="border-zinc-300 bg-zinc-50 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 animate-in fade-in slide-in-from-top-2 duration-300">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 text-zinc-950 dark:text-zinc-50"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <AlertTitle className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Configuraciones Guardadas</AlertTitle>
          <AlertDescription className="text-xs text-zinc-600 dark:text-zinc-400">
            Los cambios se han guardado con éxito. Se simuló una latencia de {formData.simulatedLatency}ms con el componente Spinner.
          </AlertDescription>
        </Alert>
      )}

      <Card className="border bg-white dark:bg-zinc-950 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Preferencias de la Cuenta</CardTitle>
          <CardDescription className="text-xs">
            Personaliza el comportamiento del dashboard. Los cambios se sincronizan en localStorage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Dashboard Name */}
            <div className="grid gap-1.5">
              <Label htmlFor="dashboardName" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Nombre del Dashboard / Organización
              </Label>
              <Input
                id="dashboardName"
                value={formData.dashboardName}
                onChange={(e) => setFormData({ ...formData, dashboardName: e.target.value })}
                disabled={isActionLoading}
                className="focus-visible:ring-zinc-400 text-xs"
              />
            </div>

            {/* Simulated Latency */}
            <div className="grid gap-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="simulatedLatency" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Latencia de Servidor Simulada (ms)
                </Label>
                <span className="text-xs font-mono font-bold text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded border">
                  {formData.simulatedLatency} ms
                </span>
              </div>
              <input
                id="simulatedLatency"
                type="range"
                min="200"
                max="2500"
                step="100"
                value={formData.simulatedLatency}
                onChange={(e) => setFormData({ ...formData, simulatedLatency: parseInt(e.target.value) })}
                disabled={isActionLoading}
                className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-950 dark:accent-zinc-50"
              />
              <p className="text-[10px] text-zinc-400 italic">
                Controla la duración de la animación del Spinner en cada acción (crear, editar, borrar).
              </p>
            </div>

            {/* Notification and AutoSave switches */}
            <div className="space-y-3.5 border-t pt-4 border-zinc-100 dark:border-zinc-900">
              {/* Notifications */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications" className="font-bold text-xs text-zinc-800 dark:text-zinc-200">
                    Notificaciones en Tiempo Real
                  </Label>
                  <p className="text-[10px] text-zinc-500">Recibe notificaciones en el navegador al completar tareas.</p>
                </div>
                <Switch
                  id="notifications"
                  checked={formData.enableNotifications}
                  onCheckedChange={(checked) => setFormData({ ...formData, enableNotifications: checked })}
                  disabled={isActionLoading}
                />
              </div>

              {/* AutoSave */}
              <div className="flex items-center justify-between border-t pt-3.5 border-dashed">
                <div className="space-y-0.5">
                  <Label htmlFor="autoSave" className="font-bold text-xs text-zinc-800 dark:text-zinc-200">
                    Guardado Automático en LocalStorage
                  </Label>
                  <p className="text-[10px] text-zinc-500">Sincroniza los cambios localmente en segundo plano.</p>
                </div>
                <Switch
                  id="autoSave"
                  checked={formData.autoSave}
                  onCheckedChange={(checked) => setFormData({ ...formData, autoSave: checked })}
                  disabled={isActionLoading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="border-t pt-4 flex justify-end">
              <Button type="submit" disabled={isActionLoading} className="cursor-pointer min-w-[150px] text-xs font-semibold shadow-sm">
                {isActionLoading ? (
                  <span className="flex items-center gap-1.5">
                    <Spinner size="sm" variant="white" /> Guardando...
                  </span>
                ) : (
                  "Guardar Configuración"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
