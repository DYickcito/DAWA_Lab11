"use client"

import { useState } from "react"
import { useAppState } from "@/lib/state-context"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Checkbox } from "@/components/ui/checkbox"

export function ProjectForm() {
  const { teamMembers, addProject, isActionLoading } = useAppState()
  const [open, setOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "" as any,
    priority: "" as any,
    teamMembers: [] as string[],
  })

  const handleMemberToggle = (userId: string, checked: boolean) => {
    setFormData((prev) => {
      const current = prev.teamMembers
      if (checked) {
        return { ...prev, teamMembers: [...current, userId] }
      } else {
        return { ...prev, teamMembers: current.filter((id) => id !== userId) }
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    // Form Validation using Alert
    if (!formData.title.trim()) {
      setErrorMsg("El nombre del proyecto es obligatorio.")
      return
    }
    if (!formData.category) {
      setErrorMsg("Por favor, selecciona una categoría.")
      return
    }
    if (!formData.priority) {
      setErrorMsg("Por favor, selecciona la prioridad del proyecto.")
      return
    }

    try {
      await addProject({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        status: "Planificado", // Default status
        teamMembers: formData.teamMembers,
      })

      // Reset and close
      setFormData({
        title: "",
        description: "",
        category: "" as any,
        priority: "" as any,
        teamMembers: [],
      })
      setOpen(false)
    } catch (err) {
      setErrorMsg("Ocurrió un error al crear el proyecto.")
    }
  }

  // Only active team members can be assigned
  const activeMembers = teamMembers.filter((m) => m.isActive)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="cursor-pointer transition-all duration-200 shadow-sm font-medium">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-2 h-4 w-4"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Nuevo Proyecto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">Crear Nuevo Proyecto</DialogTitle>
            <DialogDescription>
              Completa la información del proyecto. Los cambios se guardarán localmente.
            </DialogDescription>
          </DialogHeader>

          {/* Validation Alert */}
          {errorMsg && (
            <Alert variant="destructive" className="py-2.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <AlertTitle className="text-sm font-semibold">Error de Validación</AlertTitle>
              <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3.5 py-2">
            <div className="grid gap-1.5">
              <Label htmlFor="title" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Nombre del Proyecto <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Mi Proyecto Increíble"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                disabled={isActionLoading}
                className="focus-visible:ring-zinc-400"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="description" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Descripción
              </Label>
              <Input
                id="description"
                placeholder="Breve descripción del proyecto..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={isActionLoading}
                className="focus-visible:ring-zinc-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="category" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Categoría <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web">Desarrollo Web</SelectItem>
                    <SelectItem value="mobile">Desarrollo Mobile</SelectItem>
                    <SelectItem value="design">Diseño</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="priority" className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                  Prioridad <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  disabled={isActionLoading}
                >
                  <SelectTrigger className="focus:ring-zinc-400">
                    <SelectValue placeholder="Prioridad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baja</SelectItem>
                    <SelectItem value="medium">Media</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Team Members Selection */}
            <div className="grid gap-2 border-t pt-3 mt-1">
              <Label className="font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                Miembros del Equipo
              </Label>
              {activeMembers.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">No hay miembros activos disponibles para asignar.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-[120px] overflow-y-auto pr-1 border rounded-md p-2 bg-zinc-50/50 dark:bg-zinc-900/50">
                  {activeMembers.map((member) => (
                    <div key={member.userId} className="flex items-center space-x-2">
                      <Checkbox
                        id={`member-${member.userId}`}
                        checked={formData.teamMembers.includes(member.userId)}
                        onCheckedChange={(checked) => handleMemberToggle(member.userId, !!checked)}
                        disabled={isActionLoading}
                      />
                      <label
                        htmlFor={`member-${member.userId}`}
                        className="text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none truncate"
                      >
                        {member.name}
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="border-t pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isActionLoading}
              className="cursor-pointer"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isActionLoading} className="cursor-pointer min-w-[120px]">
              {isActionLoading ? (
                <span className="flex items-center gap-1.5">
                  <Spinner size="sm" variant="white" /> Creando...
                </span>
              ) : (
                "Crear Proyecto"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}