"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Users,
  Calendar,
  BedDouble,
  Pill,
  Activity,
  ArrowRight,
  Clock,
} from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import Link from "next/link"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

// ── Tipe data dari API ──────────────────────────────────────────
interface DashboardStats {
  totalPasien: number
  appointmentHariIni: number
  pasienRawatInap: number
  kamarTersedia: number
  totalKamar: number
  obatHampirHabis: number
}

interface KamarKelas {
  kelas: string
  terisi: number
  tersedia: number
}

interface AppointmentStatus {
  name: string
  value: number
  color: string
}

interface RecentAppointment {
  id: string
  waktu_mulai: string
  keluhan: string
  status: string
  pasien_nama: string
  dokter_nama: string
}

interface ActiveRawatInap {
  id: string
  tanggal_masuk: string
  diagnosis: string
  pasien_nama: string
  nomor_kamar: string
}

// ── Default kosong agar tidak crash saat loading ────────────────
const defaultStats: DashboardStats = {
  totalPasien: 0,
  appointmentHariIni: 0,
  pasienRawatInap: 0,
  kamarTersedia: 0,
  totalKamar: 0,
  obatHampirHabis: 0,
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(defaultStats)
  const [kamarByKelas, setKamarByKelas] = useState<KamarKelas[]>([])
  const [appointmentByStatus, setAppointmentByStatus] = useState<AppointmentStatus[]>([])
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([])
  const [activeRawatInap, setActiveRawatInap] = useState<ActiveRawatInap[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // ── Fetch semua data dari API dashboard ──────────────────────
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setIsLoading(true)
        const res = await fetch("/api/dashboard/stats")
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (data.error) throw new Error(data.error)

        setStats(data.stats)
        setKamarByKelas(data.kamarByKelas ?? [])
        setAppointmentByStatus(data.appointmentByStatus ?? [])
        setRecentAppointments(data.recentAppointments ?? [])
        setActiveRawatInap(data.activeRawatInap ?? [])
      } catch (err: any) {
        setErrorMsg("Gagal memuat data dashboard: " + err.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Dashboard Admin</h1>
          <p className="text-muted-foreground">
            Selamat datang! Berikut ringkasan aktivitas rumah sakit hari ini.
          </p>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="rounded-md bg-destructive/15 px-4 py-3 text-sm text-destructive">
            {errorMsg}
          </div>
        )}

        {/* Loading Skeleton sederhana */}
        {isLoading && (
          <div className="text-sm text-muted-foreground animate-pulse">
            Memuat data dari database...
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Pasien"
            value={stats.totalPasien}
            description="Pasien terdaftar"
            icon={Users}
            trend={{ value: 12, label: "dari bulan lalu" }}
          />
          <StatsCard
            title="Appointment Hari Ini"
            value={stats.appointmentHariIni}
            description="Jadwal pemeriksaan"
            icon={Calendar}
          />
          <StatsCard
            title="Rawat Inap Aktif"
            value={stats.pasienRawatInap}
            description={`${stats.kamarTersedia} kamar tersedia dari ${stats.totalKamar}`}
            icon={BedDouble}
          />
          <StatsCard
            title="Obat Hampir Habis"
            value={stats.obatHampirHabis}
            description="Perlu restok segera"
            icon={Pill}
            iconClassName={stats.obatHampirHabis > 0 ? "bg-destructive/10" : undefined}
          />
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Occupancy Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Okupansi Kamar</CardTitle>
              <CardDescription>Status kamar berdasarkan kelas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {kamarByKelas.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    {isLoading ? "Memuat..." : "Belum ada data kamar"}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={kamarByKelas}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="kelas" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "var(--radius)",
                        }}
                      />
                      <Bar dataKey="terisi" name="Terisi" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="tersedia" name="Tersedia" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Appointment Status Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Status Appointment</CardTitle>
              <CardDescription>Distribusi status appointment hari ini</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {appointmentByStatus.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    {isLoading ? "Memuat..." : "Belum ada appointment hari ini"}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={appointmentByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {appointmentByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Today's Appointments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Appointment Hari Ini</CardTitle>
                <CardDescription>Jadwal pemeriksaan terbaru</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/appointment">
                  Lihat Semua
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentAppointments.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  {isLoading ? "Memuat..." : "Tidak ada appointment hari ini"}
                </p>
              ) : (
                <div className="space-y-4">
                  {recentAppointments.map((apt) => (
                    <div key={apt.id} className="flex items-center gap-4">
                      <Avatar className="size-10">
                        <AvatarFallback>
                          {apt.pasien_nama?.charAt(0) ?? "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{apt.pasien_nama}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {apt.dokter_nama} — {apt.keluhan}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge
                          variant={
                            apt.status === "menunggu"
                              ? "secondary"
                              : apt.status === "berlangsung"
                              ? "default"
                              : apt.status === "selesai"
                              ? "outline"
                              : "destructive"
                          }
                        >
                          {apt.status}
                        </Badge>
                        <span className="flex items-center text-xs text-muted-foreground">
                          <Clock className="mr-1 size-3" />
                          {apt.waktu_mulai}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Inpatients */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Rawat Inap Aktif</CardTitle>
                <CardDescription>Pasien yang sedang dirawat</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/kamar">
                  Lihat Semua
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {activeRawatInap.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  {isLoading ? "Memuat..." : "Tidak ada pasien rawat inap aktif"}
                </p>
              ) : (
                <div className="space-y-4">
                  {activeRawatInap.map((ri) => (
                    <div key={ri.id} className="flex items-center gap-4">
                      <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                        <Activity className="size-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{ri.pasien_nama}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {ri.diagnosis}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant="outline">{ri.nomor_kamar}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(ri.tanggal_masuk), "dd MMM", { locale: id })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}