"use client"

import { useState } from "react"
import { useAppState, Project, TeamMember, Task } from "@/lib/state-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function ProjectsTab() {
  const { projects, teamMembers, tasks, deleteProject, isActionLoading } = useAppState()
  
  // Selected project for details modal
  const [detailsProj, setDetailsProj] = useState<Project | null>(null)
  // Selected project for deletion confirmation modal
  const [deleteProjId, setDeleteProjId] = useState<string | null>(null)

  const handleOpenDetails = (project: Project) => {
    setDetailsProj(project)
  }

  const handleOpenDelete = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeleteProjId(projectId)
  }

  const confirmDelete = async () => {
    if (deleteProjId) {
      await deleteProject(deleteProjId)
      setDeleteProjId(null)
    }
  }

  const getStatusBadgeVariant = (status: Project["status"]) => {
    switch (status) {
      case "Completado":
        return "default" // Black solid
      case "En progreso":
        return "secondary" // Gray fill
      case "En revisión":
        return "outline" // Grayscale outline
      case "Planificado":
      default:
        return "outline"
    }
  }

  const getPriorityBadge = (priority: Project["priority"]) => {
    switch (priority) {
      case "urgent":
        return <Badge className="bg-zinc-950 text-white font-bold border-zinc-950 text-[10px] uppercase">Urgente</Badge>
      case "high":
        return <Badge className="bg-zinc-800 text-zinc-100 text-[10px] uppercase">Alta</Badge>
      case "medium":
        return <Badge className="bg-zinc-200 text-zinc-800 hover:bg-zinc-200 border-none text-[10px] uppercase">Media</Badge>
      case "low":
      default:
        return <Badge variant="outline" className="text-zinc-600 dark:text-zinc-400 text-[10px] uppercase">Baja</Badge>
    }
  }

  // Get members assigned to a project
  const getProjectMembers = (memberIds: string[]): TeamMember[] => {
    return teamMembers.filter((member) => memberIds.includes(member.userId))
  }

  // Get tasks assigned to a project
  const getProjectTasks = (projectId: string): Task[] => {
    return tasks.filter((task) => task.projectId === projectId)
  }

  return (
    <div className="space-y-6">
      {projects.length === 0 ? (
        <Card className="border-dashed border-zinc-300 py-12 flex flex-col items-center justify-center text-center">
          <p className="text-zinc-500 mb-2 font-medium">No hay proyectos creados</p>
          <p className="text-zinc-400 text-xs">Crea un proyecto usando el botón de arriba.</p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const projectMembers = getProjectMembers(project.teamMembers)
            
            return (
              <Card key={project.id} className="group hover:border-zinc-400 hover:shadow-md transition-all duration-350 flex flex-col justify-between overflow-hidden border bg-white dark:bg-zinc-950">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 max-w-[70%]">
                      <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
                        {project.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 min-h-[32px]">
                        {project.description || "Sin descripción."}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <Badge variant={getStatusBadgeVariant(project.status)} className="text-[10px] py-0.5 px-2 font-semibold">
                        {project.status}
                      </Badge>
                      {getPriorityBadge(project.priority)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-zinc-500 font-medium">Progreso</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-900 dark:bg-zinc-100 transition-all duration-500"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Team Avatars & Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-900">
                    <div className="flex items-center gap-2">
                      {projectMembers.length === 0 ? (
                        <span className="text-[11px] text-zinc-400 italic">Sin equipo</span>
                      ) : (
                        <div className="flex -space-x-1.5 overflow-hidden">
                          {projectMembers.slice(0, 3).map((member) => (
                            <Avatar key={member.userId} className="h-6 w-6 border-2 border-white dark:border-zinc-950 text-[10px]">
                              <AvatarFallback className="bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 font-medium uppercase">
                                {member.name.split(" ").map((n) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {projectMembers.length > 3 && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white dark:border-zinc-950 bg-zinc-200 text-[9px] font-bold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                              +{projectMembers.length - 3}
                            </div>
                          )}
                        </div>
                      )}
                      {projectMembers.length > 0 && (
                        <span className="text-[11px] text-zinc-500 font-medium">
                          {projectMembers.length} {projectMembers.length === 1 ? "miembro" : "miembros"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => handleOpenDelete(project.id, e)}
                        disabled={isActionLoading}
                        className="h-7 w-7 p-0 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                        title="Eliminar proyecto"
                      >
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
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </Button>
                      <Button
                        size="sm"
                        variant="link"
                        onClick={() => handleOpenDetails(project)}
                        disabled={isActionLoading}
                        className="text-xs text-zinc-900 hover:text-zinc-600 dark:text-zinc-200 dark:hover:text-zinc-400 p-0 font-semibold cursor-pointer"
                      >
                        Ver detalles
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* --- DIALOG: PROJECT DETAILS --- */}
      {detailsProj && (
        <Dialog open={!!detailsProj} onOpenChange={(open) => !open && setDetailsProj(null)}>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader className="border-b pb-3">
              <div className="flex items-center justify-between gap-3">
                <DialogTitle className="text-xl font-bold tracking-tight">{detailsProj.title}</DialogTitle>
                <div className="flex gap-2">
                  <Badge variant={getStatusBadgeVariant(detailsProj.status)}>
                    {detailsProj.status}
                  </Badge>
                </div>
              </div>
              <DialogDescription className="text-xs mt-1 dark:text-zinc-400">
                Detalles técnicos y asignaciones del proyecto
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Descripción</h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-900 p-3 rounded-md border">
                  {detailsProj.description || "Este proyecto no tiene una descripción detallada registrada."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Meta details */}
                <div className="space-y-1 bg-zinc-50/50 dark:bg-zinc-900/50 p-2.5 rounded border text-xs">
                  <span className="text-zinc-400 block font-medium">Categoría</span>
                  <span className="font-semibold capitalize text-zinc-800 dark:text-zinc-200">
                    {detailsProj.category === "web" && "Desarrollo Web"}
                    {detailsProj.category === "mobile" && "Desarrollo Mobile"}
                    {detailsProj.category === "design" && "Diseño UI/UX"}
                    {detailsProj.category === "marketing" && "Marketing"}
                    {detailsProj.category === "other" && "Otro"}
                  </span>
                </div>
                <div className="space-y-1 bg-zinc-50/50 dark:bg-zinc-900/50 p-2.5 rounded border text-xs">
                  <span className="text-zinc-400 block font-medium">Prioridad</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {detailsProj.priority === "urgent" && "⚡ Urgente"}
                    {detailsProj.priority === "high" && "🔴 Alta"}
                    {detailsProj.priority === "medium" && "🟡 Media"}
                    {detailsProj.priority === "low" && "🟢 Baja"}
                  </span>
                </div>
              </div>

              {/* Team Members */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Miembros del Equipo ({getProjectMembers(detailsProj.teamMembers).length})
                </h4>
                {getProjectMembers(detailsProj.teamMembers).length === 0 ? (
                  <p className="text-xs text-zinc-500 italic p-2 bg-zinc-50 dark:bg-zinc-900 rounded border">No hay miembros asignados directamente a este proyecto.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                    {getProjectMembers(detailsProj.teamMembers).map((member) => (
                      <div key={member.userId} className="flex items-center gap-2 p-2 border rounded-md bg-white dark:bg-zinc-900">
                        <Avatar className="h-6 w-6 text-[10px]">
                          <AvatarFallback className="bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 font-bold uppercase">
                            {member.name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{member.name}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{member.position}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tasks List */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Tareas del Proyecto ({getProjectTasks(detailsProj.id).length})
                </h4>
                {getProjectTasks(detailsProj.id).length === 0 ? (
                  <p className="text-xs text-zinc-500 italic p-2 bg-zinc-50 dark:bg-zinc-900 rounded border">No hay tareas asignadas para este proyecto.</p>
                ) : (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {getProjectTasks(detailsProj.id).map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-2 border rounded bg-zinc-50/50 dark:bg-zinc-900/50 text-xs">
                        <div className="flex flex-col max-w-[65%] gap-0.5">
                          <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate">{task.description}</span>
                          <span className="text-[10px] text-zinc-500 truncate">
                            Asignado: {teamMembers.find((m) => m.userId === task.userId)?.name || "Sin asignar"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge className="text-[9px] scale-90 px-1 py-0" variant={task.status === "Completado" ? "default" : task.status === "En progreso" ? "secondary" : "outline"}>
                            {task.status}
                          </Badge>
                          <span className="text-[9px] text-zinc-400">{task.dateline}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="border-t pt-3">
              <Button onClick={() => setDetailsProj(null)} className="cursor-pointer">
                Cerrar detalles
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* --- DIALOG: DELETE CONFIRMATION --- */}
      {deleteProjId && (
        <Dialog open={!!deleteProjId} onOpenChange={(open) => !open && setDeleteProjId(null)}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">¿Eliminar Proyecto?</DialogTitle>
              <DialogDescription className="text-xs">
                Esta acción eliminará el proyecto de forma permanente. Las tareas asociadas también serán eliminadas y los miembros del equipo serán desasignados. Esta acción no se puede deshacer.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setDeleteProjId(null)}
                disabled={isActionLoading}
                className="cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={isActionLoading}
                className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border-zinc-900 hover:border-zinc-800 font-medium text-white"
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
