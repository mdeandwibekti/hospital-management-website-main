"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, UserRole } from "./types"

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
    // Memeriksa localStorage untuk sesi login aktif saat halaman dimuat/refresh
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUser(parsed) // Mengembalikan objek user penuh yang disimpan sebelumnya
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsLoading(false)
  }, []) // <--- ✅ Bagian typo 'lock' sudah dihapus dengan benar di sini

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Mengirim email & password ke API Route backend MySQL
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const data = await response.json()
        
        // Simpan data user hasil database ke state global dan localStorage
        setUser(data.user)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user))
        return true
      } else {
        const errorData = await response.json()
        console.error("Gagal Login:", errorData.error)
        return false
      }
    } catch (error) {
      console.error("Error Jaringan saat Login:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const switchRole = async (role: UserRole) => {
    // Membantu proses perpindahan role secara dinamis langsung dari basis data riil
    try {
      const response = await fetch("/api/users")
      if (response.ok) {
        const usersList: User[] = await response.json()
        const userWithRole = usersList.find((u) => u.role === role)
        if (userWithRole) {
          setUser(userWithRole)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(userWithRole))
        }
      }
    } catch (error) {
      console.error("Gagal beralih hak akses:", error)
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

// Akun pembantu pengisian demo (Tetap disesuaikan dengan isi tabel users MySQL Workbench Anda)
export const demoCredentials = [
  { role: "admin", email: "admin@simrs.id", password: "admin123" },
  { role: "dokter", email: "ahmad.yusuf@simrs.id", password: "dokter123" },
  { role: "perawat", email: "dewi.lestari@simrs.id", password: "perawat123" },
] as const