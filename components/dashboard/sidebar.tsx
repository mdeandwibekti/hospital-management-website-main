"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LayoutDashboard,
  Users,
  Calendar,
  BedDouble,
  FileText,
  Pill,
  BarChart3,
  Settings,
  LogOut,
  Stethoscope,
  ClipboardList,
  Activity,
  ChevronDown,
  Building2,
} from "lucide-react"
import type { UserRole } from "@/lib/types"

interface NavItem {
  title: string
  href: string
  icon: React.ElementType
}

const navItemsByRole: Record<UserRole, NavItem[]> = {
  admin: [
    { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { title: "Pasien", href: "/admin/pasien", icon: Users },
    { title: "Staff", href: "/admin/staff", icon: Stethoscope },
    { title: "Kamar", href: "/admin/kamar", icon: BedDouble },
    { title: "Obat", href: "/admin/obat", icon: Pill },
    { title: "Appointment", href: "/admin/appointment", icon: Calendar },
    { title: "Laporan", href: "/admin/laporan", icon: BarChart3 },
  ],
  dokter: [
    { title: "Dashboard", href: "/dokter", icon: LayoutDashboard },
    { title: "Jadwal Saya", href: "/dokter/jadwal", icon: Calendar },
    { title: "Appointment", href: "/dokter/appointment", icon: ClipboardList },
    { title: "Rekam Medis", href: "/dokter/rekam-medis", icon: FileText },
    { title: "Rawat Inap", href: "/dokter/rawat-inap", icon: BedDouble },
    { title: "Resep Obat", href: "/dokter/resep", icon: Pill },
  ],
  perawat: [
    { title: "Dashboard", href: "/perawat", icon: LayoutDashboard },
    { title: "Jadwal Jaga", href: "/perawat/jadwal", icon: Calendar },
    { title: "Rawat Inap", href: "/perawat/rawat-inap", icon: BedDouble },
    { title: "Tindakan", href: "/perawat/tindakan", icon: Activity },
    { title: "Vital Sign", href: "/perawat/vital-sign", icon: ClipboardList },
  ],
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { user, logout, switchRole } = useAuth()

  if (!user) return null

  const navItems = navItemsByRole[user.role]
  const initials = user.nama
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const roleLabel = {
    admin: "Administrator",
    dokter: "Dokter",
    perawat: "Perawat",
  }

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Building2 className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold">SIMRS</span>
          <span className="text-xs text-sidebar-foreground/70">Sistem Informasi RS</span>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="size-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <Separator className="bg-sidebar-border" />

      {/* User Menu */}
      <div className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-auto w-full justify-start gap-3 px-2 py-2 text-left hover:bg-sidebar-accent"
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col truncate">
                <span className="truncate text-sm font-medium">{user.nama}</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  {roleLabel[user.role]}
                </span>
              </div>
              <ChevronDown className="size-4 text-sidebar-foreground/50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Akun Saya</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Settings className="mr-2 size-4" />
                Pengaturan
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Demo: Ganti Role
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => switchRole("admin")}>
                <LayoutDashboard className="mr-2 size-4" />
                Login sebagai Admin
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => switchRole("dokter")}>
                <Stethoscope className="mr-2 size-4" />
                Login sebagai Dokter
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => switchRole("perawat")}>
                <Activity className="mr-2 size-4" />
                Login sebagai Perawat
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 size-4" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
