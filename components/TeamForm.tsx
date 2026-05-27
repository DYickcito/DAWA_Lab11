"use client"

import { useState, useEffect } from "react"
import { useAppState, TeamMember } from "@/lib/state-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface TeamFormProps {
  member?: TeamMember | null // If present, edit mode
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TeamForm({ member, open, onOpenChange }: TeamFormProps) {
  const { projects, addTeamMember, updateTeamMember, isActionLoading } = useAppState()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<TeamMember>({
    userId: "",
    name: "",
    email: "",
    role: "Colaborador",
    position: "",
    birthdate: "",
    phone: "",
    projectId: "",
    isActive: true,
  })

  // Sub-state to manage birthdate Calendar visibility
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    if (member) {
      setFormData(member)
      if (member.birthdate) {
        setSelectedDate(new Date(member.birthdate + "T12:00:00")) // avoid timezone shift
      } else {
        setSelectedDate(undefined)
      }
    } else {
      setFormData({
        userId: "",
        name: "",
        email: "",
        role: "Colaborador",
        position: "",
        birthdate: "",
        phone: "",
        projectId: "",
        isActive: true,
      })
      setSelectedDate(undefined)
    }
    setErrorMsg(null)
    setShowCalendar(false)
  }, [member, open])

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
    if (date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      setFormData((prev) => ({ ...prev, birthdate: `${year}-${month}-${day}` }))
    } else {
      setFormData((prev) => ({ ...prev, birthdate: "" }))
    }
    setShowCalendar(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    // Form Validations
    if (!formData.userId.trim()) {
      setErrorMsg("El ID de Usuario es requerido y debe ser único.")
      return
    }
    // Check spacing or valid username pattern
    if (/\s/.test(formData.userId)) {
      setErrorMsg("El ID de Usuario no debe contener espacios en blanco.")
      return
    }
    if (!formData.name.trim()) {
      setErrorMsg("El Nombre es obligatorio.")
      return
    }
    if (!formData.email.trim()) {
      setErrorMsg("El Correo Electrónico es obligatorio.")
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setErrorMsg("Por favor, ingresa un correo electrónico válido.")
      return
    }
    if (!formData.position.trim()) {
      setErrorMsg("El Cargo / Especialidad es obligatorio (ej. Frontend Developer).")
      return
    }
    if (!formData.birthdate) {
      setErrorMsg("Por favor, selecciona una fecha de nacimiento usando el Calendario.")
      return
    }
    if (!formData.phone.trim()) {
      setErrorMsg("El Teléfono es obligatorio.")
      return
    }

    let success = false
    if (member) {
      // Edit mode
      success = await updateTeamMember(member.userId, formData)
      if (!success) {
        setErrorMsg("Error al actualizar. Posiblemente el ID de Usuario ya está en uso.")
        return
      }
    } else {
      // Create mode
      success = await addTeamMember(formData)
      if (!success) {
        setErrorMsg("El ID de Usuario ya se encuentra registrado. Elige otro.")
        return
      }
    }

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {member ? "Editar Miembro de Equipo" : "Registrar Miembro de Equipo"}
            </DialogTitle>
            <DialogDescription>
              Introduce los detalles de registro. Todo se procesará en escala de grises.
            </DialogDescription>
          </DialogHeader>

          {/* Validation Alert */}
          {errorMsg && (
            <Alert variant="destructive" className="py-2.5 border-zinc-300 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50">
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
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <AlertTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Error en el Formulario</AlertTitle>
              <AlertDescription className="text-xs text-zinc-600 dark:text-zinc-400">{errorMsg}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3 py-1">
            {/* UserId */}
            <div className="grid gap-1.5">
              <Label htmlFor="userId" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                ID de Usuario (Único) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="userId"
                placeholder="ej. juan_perez"
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value.toLowerCase() })}
                disabled={!!member || isActionLoading}
                className="focus-visible:ring-zinc-400 font-mono text-xs"
              />
            </div>

            {/* Name & Email */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="name" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Nombre Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Juan Pérez"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={isActionLoading}
                  className="focus-visible:ring-zinc-400 text-xs"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="email" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Correo Electrónico <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="juan@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={isActionLoading}
                  className="focus-visible:ring-zinc-400 text-xs"
                />
              </div>
            </div>

            {/* Position & Phone */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="position" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Cargo / Especialidad <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="position"
                  placeholder="Backend Developer"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  disabled={isActionLoading}
                  className="focus-visible:ring-zinc-400 text-xs"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="phone" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Teléfono de Contacto <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  placeholder="987654321"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={isActionLoading}
                  className="focus-visible:ring-zinc-400 text-xs"
                />
              </div>
            </div>

            {/* Birthdate (CALENDAR) */}
            <div className="grid gap-1.5 relative">
              <Label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Fecha de Nacimiento <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Selecciona con el Calendario..."
                  value={formData.birthdate}
                  readOnly
                  className="bg-zinc-50 dark:bg-zinc-900 cursor-not-allowed focus-visible:ring-0 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCalendar(!showCalendar)}
                  disabled={isActionLoading}
                  className="cursor-pointer font-semibold text-xs"
                >
                  {showCalendar ? "Ocultar" : "Calendario"}
                </Button>
              </div>

              {showCalendar && (
                <div className="absolute z-50 mt-1.5 p-1 bg-white dark:bg-zinc-950 border rounded-lg shadow-xl top-full left-0 right-0 flex justify-center">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date > new Date()} // cannot be in the future
                    captionLayout="dropdown" // Let's make it dropdown layout to select years easily!
                  />
                </div>
              )}
            </div>

            {/* Role & ProjectId */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="role" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Rol de Permisos
                </Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400 text-xs">
                    <SelectValue placeholder="Selecciona Rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Líder Técnico">Líder Técnico</SelectItem>
                    <SelectItem value="Colaborador">Colaborador</SelectItem>
                    <SelectItem value="Gestor">Gestor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="projectId" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Asignar a Proyecto
                </Label>
                <Select
                  value={formData.projectId || "none"}
                  onValueChange={(value) => setFormData({ ...formData, projectId: value === "none" ? "" : value })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400 text-xs">
                    <SelectValue placeholder="Sin Proyecto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin Proyecto</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* IsActive Switch */}
            <div className="flex items-center justify-between border rounded-md p-2.5 bg-zinc-50/50 dark:bg-zinc-900/50">
              <div className="space-y-0.5">
                <Label htmlFor="isActive" className="font-bold text-xs text-zinc-800 dark:text-zinc-200">
                  Estado Activo
                </Label>
                <p className="text-[10px] text-zinc-500">¿El miembro está disponible actualmente?</p>
              </div>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                disabled={isActionLoading}
              />
            </div>
          </div>

          <DialogFooter className="border-t pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isActionLoading}
              className="cursor-pointer text-xs"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isActionLoading} className="cursor-pointer min-w-[120px] text-xs">
              {isActionLoading ? (
                <span className="flex items-center gap-1.5">
                  <Spinner size="sm" variant="white" /> Guardando...
                </span>
              ) : member ? (
                "Guardar Cambios"
              ) : (
                "Registrar Miembro"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
