"use client"

import { useAppState } from "@/lib/state-context"
import { TasksTable } from "@/components/TaskTable"
import { ProjectForm } from "@/components/ProjectForm"
import { OverviewTab } from "@/components/OverviewTab"
import { ProjectsTab } from "@/components/ProjectsTab"
import { TeamTab } from "@/components/TeamTab"
import { SettingsTab } from "@/components/SettingsTab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Spinner } from "@/components/ui/spinner"

export default function DashboardPage() {
  const { settings, isLoading } = useAppState()

  // Full-page loading spinner on initial mount
  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-4 transition-all duration-300">
        <Spinner size="xl" className="text-zinc-900 dark:text-zinc-100" />
        <p className="text-zinc-500 font-mono text-xs animate-pulse">Cargando base de datos local...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-8 transition-colors duration-250">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {settings.dashboardName}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 font-medium">
              Administración de operaciones, equipos y tareas en escala de grises premium.
            </p>
          </div>
          <div className="flex items-center">
            {/* Quick Project Creation */}
            <ProjectForm />
          </div>
        </div>

        {/* Tabs Navigation */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1 border rounded-lg max-w-md grid grid-cols-5 h-10 shadow-sm">
            <TabsTrigger
              value="overview"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm rounded-md transition-all cursor-pointer text-zinc-600 dark:text-zinc-400 data-[state=active]:text-zinc-950 dark:data-[state=active]:text-zinc-50"
            >
              Resumen
            </TabsTrigger>
            <TabsTrigger
              value="projects"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm rounded-md transition-all cursor-pointer text-zinc-600 dark:text-zinc-400 data-[state=active]:text-zinc-950 dark:data-[state=active]:text-zinc-50"
            >
              Proyectos
            </TabsTrigger>
            <TabsTrigger
              value="team"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm rounded-md transition-all cursor-pointer text-zinc-600 dark:text-zinc-400 data-[state=active]:text-zinc-950 dark:data-[state=active]:text-zinc-50"
            >
              Equipo
            </TabsTrigger>
            <TabsTrigger
              value="tasks"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm rounded-md transition-all cursor-pointer text-zinc-600 dark:text-zinc-400 data-[state=active]:text-zinc-950 dark:data-[state=active]:text-zinc-50"
            >
              Tareas
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm rounded-md transition-all cursor-pointer text-zinc-600 dark:text-zinc-400 data-[state=active]:text-zinc-950 dark:data-[state=active]:text-zinc-50"
            >
              Ajustes
            </TabsTrigger>
          </TabsList>

          {/* Tab: Overview (Resumen) */}
          <TabsContent value="overview" className="space-y-4 animate-in fade-in-50 duration-200">
            <OverviewTab />
          </TabsContent>

          {/* Tab: Projects */}
          <TabsContent value="projects" className="space-y-4 animate-in fade-in-50 duration-200">
            <ProjectsTab />
          </TabsContent>

          {/* Tab: Team */}
          <TabsContent value="team" className="space-y-4 animate-in fade-in-50 duration-200">
            <TeamTab />
          </TabsContent>

          {/* Tab: Tasks */}
          <TabsContent value="tasks" className="space-y-4 animate-in fade-in-50 duration-200">
            <TasksTable />
          </TabsContent>

          {/* Tab: Settings */}
          <TabsContent value="settings" className="space-y-4 animate-in fade-in-50 duration-200">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}