"use client"

import { useAppState } from "@/lib/state-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function OverviewTab() {
  const { projects, teamMembers, tasks, activities } = useAppState()

  // Dynamically computed metrics
  const totalProjects = projects.length
  const completedTasks = tasks.filter((t) => t.status === "Completado").length
  
  // Simulated hours calculation based on real task list
  const inProgressTasks = tasks.filter((t) => t.status === "En progreso").length
  const totalHours = completedTasks * 12 + inProgressTasks * 4 + 48 // base offset of 48h
  
  const activeMembers = teamMembers.filter((m) => m.isActive).length

  return (
    <div className="space-y-6">
      {/* Dynamic Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Projects */}
        <Card className="border bg-white dark:bg-zinc-950 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-800 transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Total Proyectos
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-zinc-400"
            >
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">{totalProjects}</div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Proyectos registrados en local
            </p>
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card className="border bg-white dark:bg-zinc-950 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-800 transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Tareas Completadas
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-zinc-400"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              {completedTasks} <span className="text-zinc-400 text-sm font-normal">/ {tasks.length}</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">
              {tasks.length > 0
                ? `${Math.round((completedTasks / tasks.length) * 100)}% de efectividad global`
                : "Sin tareas asignadas"}
            </p>
          </CardContent>
        </Card>

        {/* Simulated Hours */}
        <Card className="border bg-white dark:bg-zinc-950 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-800 transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Horas Invertidas
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-zinc-400"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">{totalHours}h</div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Estimadas de tareas activas y cerradas
            </p>
          </CardContent>
        </Card>

        {/* Active Members */}
        <Card className="border bg-white dark:bg-zinc-950 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-800 transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Miembros Activos
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-zinc-400"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              {activeMembers} <span className="text-zinc-400 text-sm font-normal">/ {teamMembers.length}</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Disponibles para asignaciones de desarrollo
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Dynamic Recent Activity Feed */}
      <Card className="border bg-white dark:bg-zinc-950 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">Actividad Reciente</CardTitle>
          <CardDescription className="text-xs">
            Registro cronológico en tiempo real de operaciones sobre proyectos y tareas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center gap-3.5 p-2 rounded-lg hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors duration-150 border border-transparent hover:border-zinc-100 dark:hover:border-zinc-900">
                <Avatar className="h-8 w-8 text-xs border">
                  <AvatarFallback className="bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 font-bold uppercase">
                    {activity.user[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold leading-none text-zinc-900 dark:text-zinc-50 mb-1">
                    {activity.user}
                  </p>
                  <p className="text-xs text-zinc-500 truncate dark:text-zinc-400">
                    {activity.action} <span className="font-semibold text-zinc-700 dark:text-zinc-300">{activity.target}</span>
                  </p>
                </div>
                <div className="text-[10px] text-zinc-400 font-medium whitespace-nowrap">
                  {activity.time}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
