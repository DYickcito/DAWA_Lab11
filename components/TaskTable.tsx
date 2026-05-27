"use client"

import { useState, useMemo } from "react"
import { useAppState, Task } from "@/lib/state-context"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { TaskForm } from "@/components/TaskForm"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const statusVariant = (status: string) => {
  switch (status) {
    case "Completado":
      return "default" // Black
    case "En progreso":
      return "secondary" // Gray
    case "Pendiente":
    default:
      return "outline" // White with border
  }
}

const priorityVariant = (priority: string) => {
  switch (priority) {
    case "Urgente":
      return "destructive" // Gray destructive/warning or standard black
    case "Alta":
      return "default"
    case "Media":
      return "secondary"
    case "Baja":
    default:
      return "outline"
  }
}

export function TasksTable() {
  const { tasks, projects, teamMembers, deleteTask, updateTask, isActionLoading } = useAppState()
  
  // UI states
  const [search, setSearch] = useState("")
  const [projectFilter, setProjectFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  
  // Modal states
  const [formOpen, setFormOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const handleEdit = (task: Task) => {
    setSelectedTask(task)
    setFormOpen(true)
  }

  const handleCreate = () => {
    setSelectedTask(null)
    setFormOpen(true)
  }

  const handleDeleteOpen = (id: string) => {
    setDeleteTaskId(id)
  }

  const confirmDelete = async () => {
    if (deleteTaskId) {
      await deleteTask(deleteTaskId)
      setDeleteTaskId(null)
      // Recalculate page bounds
      setCurrentPage(1)
    }
  }

  const handleStatusToggle = async (task: Task) => {
    const nextStatus = task.status === "Completado" ? "Pendiente" : "Completado"
    await updateTask(task.id, { status: nextStatus })
  }

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchSearch = task.description.toLowerCase().includes(search.toLowerCase())
      const matchProject = projectFilter === "all" || task.projectId === projectFilter
      const matchStatus = statusFilter === "all" || task.status === statusFilter
      return matchSearch && matchProject && matchStatus
    })
  }, [tasks, search, projectFilter, statusFilter])

  // Total pages
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage) || 1

  // Paginated tasks
  const paginatedTasks = useMemo(() => {
    // Reset page if it's out of bounds
    let page = currentPage
    if (page > totalPages) {
      page = totalPages
    }
    const startIndex = (page - 1) * itemsPerPage
    return filteredTasks.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredTasks, currentPage, totalPages])

  const getProjectTitle = (projectId: string) => {
    const proj = projects.find((p) => p.id === projectId)
    return proj ? proj.title : "Proyecto eliminado"
  }

  const getAssigneeName = (userId: string) => {
    const member = teamMembers.find((m) => m.userId === userId)
    return member ? member.name : "Sin asignar"
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pb-1">
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          <Input
            placeholder="Buscar tarea..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full sm:w-[220px] text-xs h-9 focus-visible:ring-zinc-400"
          />
          <select
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="h-9 px-3 border rounded-md text-xs font-semibold bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-400 cursor-pointer"
          >
            <option value="all">Todos los proyectos</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="h-9 px-3 border rounded-md text-xs font-semibold bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-400 cursor-pointer"
          >
            <option value="all">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En progreso">En progreso</option>
            <option value="Completado">Completado</option>
          </select>
        </div>

        <Button onClick={handleCreate} className="cursor-pointer text-xs font-medium h-9 w-full sm:w-auto shadow-sm">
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
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          Nueva Tarea
        </Button>
      </div>

      {/* Table Container */}
      <div className="rounded-md border bg-white dark:bg-zinc-950 overflow-hidden shadow-sm">
        <Table>
          <TableCaption className="text-[10px] text-zinc-400 pb-2">
            Lista de tareas del proyecto ({filteredTasks.length} en total)
          </TableCaption>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
            <TableRow>
              <TableHead className="w-[50px] text-center font-bold">Resuelto</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Tarea</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Proyecto</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Estado</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Prioridad</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Asignado a</TableHead>
              <TableHead className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Fecha Límite</TableHead>
              <TableHead className="text-right font-bold text-xs text-zinc-800 dark:text-zinc-200 pr-4">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-zinc-400 italic text-xs">
                  No se encontraron tareas con los filtros seleccionados.
                </TableCell>
              </TableRow>
            ) : (
              paginatedTasks.map((task) => (
                <TableRow key={task.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors duration-200">
                  <TableCell className="text-center">
                    <Checkbox
                      checked={task.status === "Completado"}
                      onCheckedChange={() => handleStatusToggle(task)}
                      disabled={isActionLoading}
                      className="cursor-pointer"
                    />
                  </TableCell>
                  <TableCell className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 max-w-[200px] truncate">
                    <span className={task.status === "Completado" ? "line-through text-zinc-400 font-normal" : ""}>
                      {task.description}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-zinc-600 dark:text-zinc-400 max-w-[150px] truncate">
                    {getProjectTitle(task.projectId)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(task.status)} className="text-[9px] px-1.5 py-0 font-medium">
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityVariant(task.priority)} className="text-[9px] px-1.5 py-0 font-medium">
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                    {getAssigneeName(task.userId)}
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 font-mono">
                    {task.dateline}
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteOpen(task.id)}
                      disabled={isActionLoading}
                      className="h-7 w-7 p-0 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                      title="Eliminar tarea"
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
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(task)}
                      disabled={isActionLoading}
                      className="text-[10px] h-7 px-2 font-semibold cursor-pointer"
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* --- PAGINATION COMPONENT --- */}
      {totalPages > 1 && (
        <div className="pt-2">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (currentPage > 1) setCurrentPage(currentPage - 1)
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-40" : "cursor-pointer"}
                  text="Anterior"
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      href="#"
                      isActive={pageNum === currentPage}
                      onClick={(e) => {
                        e.preventDefault()
                        setCurrentPage(pageNum)
                      }}
                      className="cursor-pointer text-xs h-8 w-8 font-semibold"
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-40" : "cursor-pointer"}
                  text="Siguiente"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* --- FORM DIALOG --- */}
      <TaskForm
        open={formOpen}
        onOpenChange={setFormOpen}
        task={selectedTask}
      />

      {/* --- DELETE CONFIRMATION --- */}
      {deleteTaskId && (
        <Dialog open={!!deleteTaskId} onOpenChange={(open) => !open && setDeleteTaskId(null)}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">¿Eliminar Tarea?</DialogTitle>
              <DialogDescription className="text-xs">
                Esta acción eliminará la tarea de forma definitiva del proyecto. Esta acción no se puede deshacer.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setDeleteTaskId(null)}
                disabled={isActionLoading}
                className="cursor-pointer text-xs"
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={isActionLoading}
                className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border-zinc-900 hover:border-zinc-800 text-white font-medium text-xs"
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