"use client"

import { useState, useEffect } from "react"
import { useAppState, Task } from "@/lib/state-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

interface TaskFormProps {
  task?: Task | null // If present, edit mode
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TaskForm({ task, open, onOpenChange }: TaskFormProps) {
  const { projects, teamMembers, addTask, updateTask, isActionLoading } = useAppState()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<Omit<Task, "id">>({
    description: "",
    projectId: "",
    status: "Pendiente",
    priority: "Media",
    userId: "",
    dateline: "",
  })

  // Sub-state to manage dateline Calendar visibility
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    if (task) {
      setFormData({
        description: task.description,
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
        userId: task.userId,
        dateline: task.dateline,
      })
      if (task.dateline) {
        setSelectedDate(new Date(task.dateline + "T12:00:00")) // avoid timezone shift
      } else {
        setSelectedDate(undefined)
      }
    } else {
      setFormData({
        description: "",
        projectId: "",
        status: "Pendiente",
        priority: "Media",
        userId: "",
        dateline: "",
      })
      setSelectedDate(undefined)
    }
    setErrorMsg(null)
    setShowCalendar(false)
  }, [task, open])

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
    if (date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      setFormData((prev) => ({ ...prev, dateline: `${year}-${month}-${day}` }))
    } else {
      setFormData((prev) => ({ ...prev, dateline: "" }))
    }
    setShowCalendar(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    // Form Validations
    if (!formData.description.trim()) {
      setErrorMsg("La descripción de la tarea es obligatoria.")
      return
    }
    if (!formData.projectId) {
      setErrorMsg("Debe asignar la tarea a un proyecto.")
      return
    }
    if (!formData.userId) {
      setErrorMsg("Debe asignar la tarea a un miembro del equipo.")
      return
    }
    if (!formData.dateline) {
      setErrorMsg("Por favor, selecciona una fecha límite usando el Calendario.")
      return
    }

    try {
      if (task) {
        // Edit mode
        await updateTask(task.id, formData)
      } else {
        // Create mode
        await addTask(formData)
      }
      onOpenChange(false)
    } catch (err) {
      setErrorMsg("Ocurrió un error al guardar la tarea.")
    }
  }

  // Active members or already assigned member (for editing)
  const availableMembers = teamMembers.filter((m) => m.isActive || (task && m.userId === task.userId))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {task ? "Editar Tarea" : "Nueva Tarea"}
            </DialogTitle>
            <DialogDescription>
              Completa los detalles de la tarea para la planificación de tu equipo.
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
              <AlertTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Validación Incompleta</AlertTitle>
              <AlertDescription className="text-xs text-zinc-600 dark:text-zinc-400">{errorMsg}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3 py-1">
            {/* Description */}
            <div className="grid gap-1.5">
              <Label htmlFor="description" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Descripción / Tarea <span className="text-red-500">*</span>
              </Label>
              <Input
                id="description"
                placeholder="ej. Crear los endpoints de la API"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={isActionLoading}
                className="focus-visible:ring-zinc-400 text-xs"
              />
            </div>

            {/* ProjectId Selection */}
            <div className="grid gap-1.5">
              <Label htmlFor="projectId" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Proyecto <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.projectId}
                onValueChange={(value) => setFormData({ ...formData, projectId: value })}
                disabled={isActionLoading}
              >
                <SelectTrigger className="focus:ring-zinc-400 text-xs">
                  <SelectValue placeholder="Selecciona un Proyecto" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* UserId (Assignee) Selection */}
            <div className="grid gap-1.5">
              <Label htmlFor="userId" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Asignado a <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.userId}
                onValueChange={(value) => setFormData({ ...formData, userId: value })}
                disabled={isActionLoading}
              >
                <SelectTrigger className="focus:ring-zinc-400 text-xs">
                  <SelectValue placeholder="Selecciona Responsable" />
                </SelectTrigger>
                <SelectContent>
                  {availableMembers.length === 0 ? (
                    <SelectItem value="no_members" disabled>
                      No hay miembros activos
                    </SelectItem>
                  ) : (
                    availableMembers.map((m) => (
                      <SelectItem key={m.userId} value={m.userId}>
                        {m.name} ({m.position})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Dateline (CALENDAR) */}
            <div className="grid gap-1.5 relative">
              <Label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Fecha Límite <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Selecciona con el Calendario..."
                  value={formData.dateline}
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
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))} // cannot be in the past
                  />
                </div>
              )}
            </div>

            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="status" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Estado
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400 text-xs">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pendiente">Pendiente</SelectItem>
                    <SelectItem value="En progreso">En progreso</SelectItem>
                    <SelectItem value="Completado">Completado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="priority" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Prioridad
                </Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400 text-xs">
                    <SelectValue placeholder="Prioridad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baja">Baja</SelectItem>
                    <SelectItem value="Media">Media</SelectItem>
                    <SelectItem value="Alta">Alta</SelectItem>
                    <SelectItem value="Urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
              ) : task ? (
                "Guardar Cambios"
              ) : (
                "Crear Tarea"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
