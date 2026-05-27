"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

// --- TYPES ---

export interface Project {
  id: string
  title: string
  description: string
  status: "Planificado" | "En progreso" | "En revisión" | "Completado"
  progress: number
  category: "web" | "mobile" | "design" | "marketing" | "other"
  priority: "low" | "medium" | "high" | "urgent"
  teamMembers: string[] // Array of userIds
}

export interface TeamMember {
  userId: string // Unique identifier
  role: string // e.g. Admin, Colaborador, Gestor
  name: string
  email: string
  position: string // e.g. Frontend Developer, DevOps
  birthdate: string // e.g. YYYY-MM-DD
  phone: string
  projectId: string // Assigned project ID
  isActive: boolean
}

export interface Task {
  id: string
  description: string // Task details/title
  projectId: string
  status: "Pendiente" | "En progreso" | "Completado"
  priority: "Baja" | "Media" | "Alta" | "Urgente"
  userId: string // Assigned team member userId
  dateline: string // YYYY-MM-DD
}

export interface Settings {
  dashboardName: string
  simulatedLatency: number // ms
  enableNotifications: boolean
  autoSave: boolean
  themeMode: "grayscale-light" | "grayscale-dark"
}

export interface ActivityLog {
  id: string
  user: string
  action: string
  target: string
  time: string // e.g. "Hace 5 min" or ISO timestamp
}

interface StateContextType {
  projects: Project[]
  teamMembers: TeamMember[]
  tasks: Task[]
  settings: Settings
  activities: ActivityLog[]
  isLoading: boolean // Global loading state
  isActionLoading: boolean // Loading state for form actions
  
  // Projects CRUD
  addProject: (project: Omit<Project, "id" | "progress">) => Promise<void>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  
  // Team CRUD
  addTeamMember: (member: TeamMember) => Promise<boolean>
  updateTeamMember: (userId: string, updates: Partial<TeamMember>) => Promise<boolean>
  deleteTeamMember: (userId: string) => Promise<void>
  
  // Tasks CRUD
  addTask: (task: Omit<Task, "id">) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  
  // Settings
  updateSettings: (updates: Partial<Settings>) => Promise<void>
  
  // Activity logger helper
  logActivity: (user: string, action: string, target: string) => void
}

// --- INITIAL DATA ---

const defaultProjects: Project[] = [
  {
    id: "ecommerce",
    title: "E-commerce Platform",
    description: "Plataforma de comercio electrónico con Next.js",
    status: "En progreso",
    progress: 65,
    category: "web",
    priority: "high",
    teamMembers: ["maria_garcia", "juan_perez"],
  },
  {
    id: "mobile-app",
    title: "Mobile App",
    description: "Aplicación móvil con React Native",
    status: "En revisión",
    progress: 90,
    category: "mobile",
    priority: "medium",
    teamMembers: ["ana_lopez"],
  },
  {
    id: "analytics",
    title: "Dashboard Analytics",
    description: "Panel de análisis con visualizaciones de datos",
    status: "Planificado",
    progress: 20,
    category: "design",
    priority: "medium",
    teamMembers: [],
  },
  {
    id: "api-gateway",
    title: "API Gateway",
    description: "Servicios e integraciones con Node.js",
    status: "En progreso",
    progress: 45,
    category: "web",
    priority: "high",
    teamMembers: ["carlos_ruiz", "laura_martinez"],
  },
  {
    id: "design-system",
    title: "Design System",
    description: "Librería de componentes corporativos",
    status: "Completado",
    progress: 100,
    category: "design",
    priority: "low",
    teamMembers: [],
  },
  {
    id: "marketing-web",
    title: "Marketing Website",
    description: "Sitio web institucional optimizado para SEO",
    status: "En progreso",
    progress: 75,
    category: "marketing",
    priority: "medium",
    teamMembers: [],
  },
]

const defaultTeamMembers: TeamMember[] = [
  {
    userId: "maria_garcia",
    role: "Líder Técnico",
    name: "María García",
    email: "maria@example.com",
    position: "Frontend Developer",
    birthdate: "1993-04-12",
    phone: "987654321",
    projectId: "ecommerce",
    isActive: true,
  },
  {
    userId: "juan_perez",
    role: "Colaborador",
    name: "Juan Pérez",
    email: "juan@example.com",
    position: "Backend Developer",
    birthdate: "1990-08-23",
    phone: "912345678",
    projectId: "ecommerce",
    isActive: true,
  },
  {
    userId: "ana_lopez",
    role: "Colaborador",
    name: "Ana López",
    email: "ana@example.com",
    position: "UI/UX Designer",
    birthdate: "1996-11-05",
    phone: "945612378",
    projectId: "mobile-app",
    isActive: false, // Inactive/Ausente originally
  },
  {
    userId: "carlos_ruiz",
    role: "Colaborador",
    name: "Carlos Ruiz",
    email: "carlos@example.com",
    position: "DevOps Engineer",
    birthdate: "1991-02-17",
    phone: "978654123",
    projectId: "api-gateway",
    isActive: true,
  },
  {
    userId: "laura_martinez",
    role: "Gestor",
    name: "Laura Martínez",
    email: "laura@example.com",
    position: "Project Manager",
    birthdate: "1988-06-30",
    phone: "963852741",
    projectId: "api-gateway",
    isActive: true,
  },
]

const defaultTasks: Task[] = [
  {
    id: "task-1",
    description: "Implementar autenticación",
    projectId: "ecommerce",
    status: "En progreso",
    priority: "Alta",
    userId: "maria_garcia",
    dateline: "2025-11-15",
  },
  {
    id: "task-2",
    description: "Diseñar pantalla de perfil",
    projectId: "mobile-app",
    status: "Pendiente",
    priority: "Media",
    userId: "ana_lopez",
    dateline: "2025-11-20",
  },
  {
    id: "task-3",
    description: "Configurar CI/CD",
    projectId: "api-gateway",
    status: "Completado",
    priority: "Alta",
    userId: "carlos_ruiz",
    dateline: "2025-11-10",
  },
  {
    id: "task-4",
    description: "Optimizar queries SQL",
    projectId: "ecommerce",
    status: "En progreso",
    priority: "Urgente",
    userId: "juan_perez",
    dateline: "2025-11-12",
  },
  {
    id: "task-5",
    description: "Documentar API endpoints",
    projectId: "api-gateway",
    status: "Pendiente",
    priority: "Baja",
    userId: "laura_martinez",
    dateline: "2025-11-25",
  },
]

const defaultSettings: Settings = {
  dashboardName: "Dashboard de Proyectos",
  simulatedLatency: 800,
  enableNotifications: true,
  autoSave: true,
  themeMode: "grayscale-light",
}

const defaultActivities: ActivityLog[] = [
  { id: "act-1", user: "Sistema", action: "inicializó el", target: "Dashboard de Proyectos", time: "Hace 1 min" },
  { id: "act-2", user: "María García", action: "inició trabajo en", target: "Implementar autenticación", time: "Hace 5 min" },
  { id: "act-3", user: "Juan Pérez", action: "creó proyecto", target: "E-commerce Platform", time: "Hace 1 hora" },
]

// --- CONTEXT ---

const StateContext = createContext<StateContextType | undefined>(undefined)

export function StateProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [activities, setActivities] = useState<ActivityLog[]>(defaultActivities)
  const [isLoading, setIsLoading] = useState(true)
  const [isActionLoading, setIsActionLoading] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedProjects = localStorage.getItem("dashboard_projects")
      const storedTeam = localStorage.getItem("dashboard_team")
      const storedTasks = localStorage.getItem("dashboard_tasks")
      const storedSettings = localStorage.getItem("dashboard_settings")
      const storedActivities = localStorage.getItem("dashboard_activities")

      if (storedProjects) setProjects(JSON.parse(storedProjects))
      else {
        setProjects(defaultProjects)
        localStorage.setItem("dashboard_projects", JSON.stringify(defaultProjects))
      }

      if (storedTeam) setTeamMembers(JSON.parse(storedTeam))
      else {
        setTeamMembers(defaultTeamMembers)
        localStorage.setItem("dashboard_team", JSON.stringify(defaultTeamMembers))
      }

      if (storedTasks) setTasks(JSON.parse(storedTasks))
      else {
        setTasks(defaultTasks)
        localStorage.setItem("dashboard_tasks", JSON.stringify(defaultTasks))
      }

      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings)
        setSettings(parsedSettings)
      } else {
        setSettings(defaultSettings)
        localStorage.setItem("dashboard_settings", JSON.stringify(defaultSettings))
      }

      if (storedActivities) setActivities(JSON.parse(storedActivities))
      else {
        setActivities(defaultActivities)
        localStorage.setItem("dashboard_activities", JSON.stringify(defaultActivities))
      }
    } catch (e) {
      console.error("Error loading localStorage data", e)
      // Fallback
      setProjects(defaultProjects)
      setTeamMembers(defaultTeamMembers)
      setTasks(defaultTasks)
      setSettings(defaultSettings)
      setActivities(defaultActivities)
    } finally {
      setTimeout(() => setIsLoading(false), 500)
    }
  }, [])

  // Sync helpers
  const saveToStorage = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch (e) {
      console.error("Error saving to localStorage", e)
    }
  }

  // Latency simulator
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  // Activity logger
  const logActivity = (user: string, action: string, target: string) => {
    const newActivity: ActivityLog = {
      id: `act-${Date.now()}`,
      user,
      action,
      target,
      time: "Justo ahora",
    }
    setActivities((prev) => {
      const updated = [newActivity, ...prev.slice(0, 19)] // Keep last 20
      saveToStorage("dashboard_activities", updated)
      return updated
    })
  }

  // --- PROJECTS CRUD ---

  const addProject = async (projInput: Omit<Project, "id" | "progress">) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)
    
    const newProject: Project = {
      ...projInput,
      id: `proj-${Date.now()}`,
      progress: 0,
    }

    setProjects((prev) => {
      const updated = [...prev, newProject]
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    logActivity("Admin", "creó el proyecto", newProject.title)
    setIsActionLoading(false)
  }

  const updateProject = async (id: string, updates: Partial<Project>) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    setProjects((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const updatedProj = { ...p, ...updates }
          // If status changes to Completado, force 100% progress, else keep or adapt
          if (updates.status === "Completado") updatedProj.progress = 100
          return updatedProj
        }
        return p
      })
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    const targetProj = projects.find((p) => p.id === id)
    logActivity("Admin", "actualizó el proyecto", targetProj?.title || id)
    setIsActionLoading(false)
  }

  const deleteProject = async (id: string) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    const targetProj = projects.find((p) => p.id === id)
    
    setProjects((prev) => {
      const updated = prev.filter((p) => p.id !== id)
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    // Cascade delete/clean projectId in Team Members
    setTeamMembers((prev) => {
      const updated = prev.map((member) => 
        member.projectId === id ? { ...member, projectId: "" } : member
      )
      saveToStorage("dashboard_team", updated)
      return updated
    })

    // Cascade delete associated tasks
    setTasks((prev) => {
      const updated = prev.filter((task) => task.projectId !== id)
      saveToStorage("dashboard_tasks", updated)
      return updated
    })

    logActivity("Admin", "eliminó el proyecto", targetProj?.title || id)
    setIsActionLoading(false)
  }

  // --- TEAM CRUD ---

  const addTeamMember = async (member: TeamMember): Promise<boolean> => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    // Check unique userId
    const exists = teamMembers.some((m) => m.userId.toLowerCase() === member.userId.toLowerCase())
    if (exists) {
      setIsActionLoading(false)
      return false
    }

    setTeamMembers((prev) => {
      const updated = [...prev, member]
      saveToStorage("dashboard_team", updated)
      return updated
    })

    // If member is assigned to a project, add to project's team list
    if (member.projectId) {
      setProjects((prev) => {
        const updated = prev.map((p) => {
          if (p.id === member.projectId && !p.teamMembers.includes(member.userId)) {
            return { ...p, teamMembers: [...p.teamMembers, member.userId] }
          }
          return p
        })
        saveToStorage("dashboard_projects", updated)
        return updated
      })
    }

    logActivity("Admin", "registró al miembro del equipo", member.name)
    setIsActionLoading(false)
    return true
  }

  const updateTeamMember = async (userId: string, updates: Partial<TeamMember>): Promise<boolean> => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    // If updating userId (though usually fixed), ensure unique
    if (updates.userId && updates.userId !== userId) {
      const exists = teamMembers.some((m) => m.userId.toLowerCase() === updates.userId?.toLowerCase())
      if (exists) {
        setIsActionLoading(false)
        return false
      }
    }

    const oldMember = teamMembers.find((m) => m.userId === userId)
    if (!oldMember) {
      setIsActionLoading(false)
      return false
    }

    const updatedMember = { ...oldMember, ...updates }

    setTeamMembers((prev) => {
      const updated = prev.map((m) => (m.userId === userId ? updatedMember : m))
      saveToStorage("dashboard_team", updated)
      return updated
    })

    // Manage project assignment cascades
    if (updates.projectId !== undefined && oldMember.projectId !== updates.projectId) {
      // Remove from old project
      if (oldMember.projectId) {
        setProjects((prev) => {
          const updated = prev.map((p) => {
            if (p.id === oldMember.projectId) {
              return { ...p, teamMembers: p.teamMembers.filter((u) => u !== userId) }
            }
            return p
          })
          saveToStorage("dashboard_projects", updated)
          return updated
        })
      }
      // Add to new project
      if (updates.projectId) {
        setProjects((prev) => {
          const updated = prev.map((p) => {
            if (p.id === updates.projectId && !p.teamMembers.includes(userId)) {
              return { ...p, teamMembers: [...p.teamMembers, userId] }
            }
            return p
          })
          saveToStorage("dashboard_projects", updated)
          return updated
        })
      }
    }

    logActivity("Admin", "actualizó al miembro", oldMember.name)
    setIsActionLoading(false)
    return true
  }

  const deleteTeamMember = async (userId: string) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    const targetMember = teamMembers.find((m) => m.userId === userId)
    if (!targetMember) {
      setIsActionLoading(false)
      return
    }

    setTeamMembers((prev) => {
      const updated = prev.filter((m) => m.userId !== userId)
      saveToStorage("dashboard_team", updated)
      return updated
    })

    // Remove from all projects
    setProjects((prev) => {
      const updated = prev.map((p) => ({
        ...p,
        teamMembers: p.teamMembers.filter((u) => u !== userId),
      }))
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    // Unassign or delete associated tasks? The prompt does not specify,
    // let's change tasks assigned to this member to "Unassigned" (userId = "")
    setTasks((prev) => {
      const updated = prev.map((t) => (t.userId === userId ? { ...t, userId: "" } : t))
      saveToStorage("dashboard_tasks", updated)
      return updated
    })

    logActivity("Admin", "eliminó al miembro", targetMember.name)
    setIsActionLoading(false)
  }

  // --- TASKS CRUD ---

  const addTask = async (taskInput: Omit<Task, "id">) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    const newTask: Task = {
      ...taskInput,
      id: `task-${Date.now()}`,
    }

    setTasks((prev) => {
      const updated = [...prev, newTask]
      saveToStorage("dashboard_tasks", updated)
      return updated
    })

    // Calculate new progress for the project
    const projectTasks = [...tasks, newTask].filter((t) => t.projectId === newTask.projectId)
    const completedTasks = projectTasks.filter((t) => t.status === "Completado").length
    const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0
    
    setProjects((prev) => {
      const updated = prev.map((p) => (p.id === newTask.projectId ? { ...p, progress } : p))
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    logActivity("Admin", "creó la tarea", newTask.description)
    setIsActionLoading(false)
  }

  const updateTask = async (id: string, updates: Partial<Task>) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    let affectedProjectId = ""

    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === id) {
          const updatedTask = { ...t, ...updates }
          affectedProjectId = updatedTask.projectId
          return updatedTask
        }
        return t
      })
      saveToStorage("dashboard_tasks", updated)
      return updated
    })

    // Calculate project progress
    if (affectedProjectId) {
      setTimeout(() => {
        setTasks((currentTasks) => {
          const projectTasks = currentTasks.filter((t) => t.projectId === affectedProjectId)
          const completedTasks = projectTasks.filter((t) => t.status === "Completado").length
          const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0
          
          setProjects((prevProjects) => {
            const updated = prevProjects.map((p) => {
              if (p.id === affectedProjectId) {
                // If all tasks are completed, status can be set to Completado
                const status: Project["status"] = progress === 100 ? "Completado" : p.status === "Completado" ? "En progreso" : p.status
                return { ...p, progress, status }
              }
              return p
            })
            saveToStorage("dashboard_projects", updated)
            return updated
          })
          return currentTasks
        })
      }, 50)
    }

    const oldTask = tasks.find((t) => t.id === id)
    logActivity("Admin", "actualizó la tarea", oldTask?.description || id)
    setIsActionLoading(false)
  }

  const deleteTask = async (id: string) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    const oldTask = tasks.find((t) => t.id === id)
    if (!oldTask) {
      setIsActionLoading(false)
      return
    }

    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id)
      saveToStorage("dashboard_tasks", updated)
      return updated
    })

    // Recompute progress for the affected project
    const remainingTasks = tasks.filter((t) => t.projectId === oldTask.projectId && t.id !== id)
    const completedTasks = remainingTasks.filter((t) => t.status === "Completado").length
    const progress = remainingTasks.length > 0 ? Math.round((completedTasks / remainingTasks.length) * 100) : 0

    setProjects((prev) => {
      const updated = prev.map((p) => (p.id === oldTask.projectId ? { ...p, progress } : p))
      saveToStorage("dashboard_projects", updated)
      return updated
    })

    logActivity("Admin", "eliminó la tarea", oldTask.description)
    setIsActionLoading(false)
  }

  // --- SETTINGS ---

  const updateSettings = async (updates: Partial<Settings>) => {
    setIsActionLoading(true)
    await delay(settings.simulatedLatency)

    setSettings((prev) => {
      const updated = { ...prev, ...updates }
      saveToStorage("dashboard_settings", updated)
      return updated
    })

    logActivity("Admin", "actualizó la configuración del", "Sistema")
    setIsActionLoading(false)
  }

  return (
    <StateContext.Provider
      value={{
        projects,
        teamMembers,
        tasks,
        settings,
        activities,
        isLoading,
        isActionLoading,
        addProject,
        updateProject,
        deleteProject,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        addTask,
        updateTask,
        deleteTask,
        updateSettings,
        logActivity,
      }}
    >
      {children}
    </StateContext.Provider>
  )
}

export function useAppState() {
  const context = useContext(StateContext)
  if (!context) {
    throw new Error("useAppState must be used within a StateProvider")
  }
  return context
}
