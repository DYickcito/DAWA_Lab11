"use client"

import { useState } from "react"
import { useAppState, TeamMember } from "@/lib/state-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Spinner } from "@/components/ui/spinner"
import { TeamForm } from "@/components/TeamForm"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function TeamTab() {
  const { teamMembers, projects, deleteTeamMember, isActionLoading } = useAppState()
  
  const [formOpen, setFormOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  
  const [deleteMemberId, setDeleteMemberId] = useState<string | null>(null)

  const handleCreate = () => {
    setSelectedMember(null)
    setFormOpen(true)
  }

  const handleEdit = (member: TeamMember) => {
    setSelectedMember(member)
    setFormOpen(true)
  }

  const handleDeleteOpen = (userId: string) => {
    setDeleteMemberId(userId)
  }

  const confirmDelete = async () => {
    if (deleteMemberId) {
      await deleteTeamMember(deleteMemberId)
      setDeleteMemberId(null)
    }
  }

  const getProjectName = (projectId: string) => {
    const proj = projects.find((p) => p.id === projectId)
    return proj ? proj.title : "Sin proyecto asignado"
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Miembros del Equipo</h2>
          <p className="text-xs text-zinc-500">Maneja las asignaciones, cargos y detalles personales de tu equipo en escala de grises.</p>
        </div>
        <Button onClick={handleCreate} className="cursor-pointer font-medium text-xs shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-1.5 h-3.5 w-3.5"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" />
            <line x1="16" y1="11" x2="22" y2="11" />
          </svg>
          Registrar Miembro
        </Button>
      </div>

      {teamMembers.length === 0 ? (
        <Card className="border-dashed border-zinc-300 py-12 flex flex-col items-center justify-center text-center">
          <p className="text-zinc-500 mb-2 font-medium">No hay miembros registrados</p>
          <p className="text-zinc-400 text-xs">Crea un miembro usando el botón "Registrar Miembro".</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member) => (
            <Card key={member.userId} className="hover:border-zinc-400 hover:shadow-sm transition-all duration-300 border bg-white dark:bg-zinc-950 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-4 space-y-4">
                {/* Header info */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border text-xs">
                      <AvatarFallback className="bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50 font-bold uppercase">
                        {member.name.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 truncate leading-none mb-1">
                        {member.name}
                      </h3>
                      <p className="text-xs text-zinc-500 font-medium truncate">{member.position}</p>
                      <span className="text-[10px] text-zinc-400 font-mono block truncate">{member.userId}</span>
                    </div>
                  </div>
                  <Badge variant={member.isActive ? "default" : "outline"} className="text-[9px] px-1.5 py-0">
                    {member.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </div>

                {/* Sub details */}
                <div className="space-y-1.5 text-xs border-t pt-3 border-zinc-100 dark:border-zinc-900">
                  <div className="flex justify-between">
                    <span className="text-zinc-400 font-medium">Email:</span>
                    <span className="text-zinc-700 dark:text-zinc-300 font-semibold truncate max-w-[70%]">{member.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 font-medium">Teléfono:</span>
                    <span className="text-zinc-700 dark:text-zinc-300 font-semibold">{member.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 font-medium">Nacimiento:</span>
                    <span className="text-zinc-700 dark:text-zinc-300 font-semibold">{member.birthdate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 font-medium">Rol:</span>
                    <span className="text-zinc-700 dark:text-zinc-300 font-semibold">{member.role}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-dashed">
                    <span className="text-zinc-400 font-medium">Proyecto:</span>
                    <Badge variant="secondary" className="max-w-[70%] truncate text-[9px] px-1 py-0">
                      {getProjectName(member.projectId)}
                    </Badge>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-1.5 border-t pt-3 border-zinc-100 dark:border-zinc-900">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteOpen(member.userId)}
                    disabled={isActionLoading}
                    className="h-7 w-7 p-0 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                    title="Eliminar miembro"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(member)}
                    disabled={isActionLoading}
                    className="text-xs h-7 cursor-pointer font-semibold"
                  >
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* --- FORM DIALOG --- */}
      <TeamForm
        open={formOpen}
        onOpenChange={setFormOpen}
        member={selectedMember}
      />

      {/* --- DELETE CONFIRMATION --- */}
      {deleteMemberId && (
        <Dialog open={!!deleteMemberId} onOpenChange={(open) => !open && setDeleteMemberId(null)}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">¿Eliminar Miembro?</DialogTitle>
              <DialogDescription className="text-xs">
                Esta acción eliminará al miembro del equipo de forma definitiva. Se desasignarán todas sus tareas activas y dejará de pertenecer a cualquier proyecto asignado.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setDeleteMemberId(null)}
                disabled={isActionLoading}
                className="cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={isActionLoading}
                className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border-zinc-900 hover:border-zinc-800 text-white font-medium"
              >
                {isActionLoading ? (
                  <span className="flex items-center gap-1.5">
                    <Spinner size="sm" variant="white" /> Eliminando...
                  </span>
                ) : (
                  "Confirmar Eliminar"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
