"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, UserRole } from "./types"
import { mockUsers } from "./mock-data"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  switchRole: (role: UserRole) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = "simrs_current_user"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check localStorage for existing session
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        const foundUser = mockUsers.find((u) => u.id === parsed.id)
        if (foundUser) {
          setUser(foundUser)
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))
    
    // For demo purposes, any password works
    // In real app, you'd validate against a backend
    const foundUser = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
    
    if (foundUser && password.length >= 1) {
      setUser(foundUser)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: foundUser.id }))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const switchRole = (role: UserRole) => {
    // For demo purposes - allows switching between roles
    const userWithRole = mockUsers.find((u) => u.role === role)
    if (userWithRole) {
      setUser(userWithRole)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: userWithRole.id }))
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

// Demo credentials helper
export const demoCredentials = [
  { role: "admin", email: "admin@simrs.id", password: "admin123" },
  { role: "dokter", email: "ahmad.yusuf@simrs.id", password: "dokter123" },
  { role: "perawat", email: "dewi.lestari@simrs.id", password: "perawat123" },
] as const
