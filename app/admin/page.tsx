"use client"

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
import {
  mockPasien,
  mockAppointments,
  mockKamar,
  mockObat,
  mockRawatInap,
  getPasienById,
  getUserById,
} from "@/lib/mock-data"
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

export default function AdminDashboard() {
  // Calculate stats
  const totalPasien = mockPasien.length
  const pasienRawatInap = mockPasien.filter((p) => p.status === "rawat_inap").length
  const appointmentHariIni = mockAppointments.filter(
    (a) => format(a.tanggal, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
  ).length
  const kamarTersedia = mockKamar.filter((k) => k.status === "tersedia").length
  const totalKamar = mockKamar.length
  const obatHampirHabis = mockObat.filter((o) => o.stok <= o.stokMinimum).length

  // Data for charts
  const kamarByKelas = mockKamar.reduce((acc, kamar) => {
    const existing = acc.find((item) => item.kelas === kamar.kelas)
    if (existing) {
      existing.terisi += kamar.terisi
      existing.tersedia += kamar.kapasitas - kamar.terisi
    } else {
      acc.push({
        kelas: kamar.kelas,
        terisi: kamar.terisi,
        tersedia: kamar.kapasitas - kamar.terisi,
      })
    }
    return acc
  }, [] as { kelas: string; terisi: number; tersedia: number }[])

  const appointmentByStatus = [
    { name: "Menunggu", value: mockAppointments.filter((a) => a.status === "menunggu").length, color: "#f59e0b" },
    { name: "Berlangsung", value: mockAppointments.filter((a) => a.status === "berlangsung").length, color: "#3b82f6" },
    { name: "Selesai", value: mockAppointments.filter((a) => a.status === "selesai").length, color: "#22c55e" },
    { name: "Batal", value: mockAppointments.filter((a) => a.status === "batal").length, color: "#ef4444" },
  ].filter((item) => item.value > 0)

  // Recent appointments
  const recentAppointments = mockAppointments
    .filter((a) => format(a.tanggal, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd"))
    .slice(0, 5)

  // Active rawat inap
  const activeRawatInap = mockRawatInap.filter((ri) => ri.status === "aktif").slice(0, 5)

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

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Pasien"
            value={totalPasien}
            description="Pasien terdaftar"
            icon={Users}
            trend={{ value: 12, label: "dari bulan lalu" }}
          />
          <StatsCard
            title="Appointment Hari Ini"
            value={appointmentHariIni}
            description="Jadwal pemeriksaan"
            icon={Calendar}
          />
          <StatsCard
            title="Rawat Inap Aktif"
            value={pasienRawatInap}
            description={`${kamarTersedia} kamar tersedia dari ${totalKamar}`}
            icon={BedDouble}
          />
          <StatsCard
            title="Obat Hampir Habis"
            value={obatHampirHabis}
            description="Perlu restok segera"
            icon={Pill}
            iconClassName={obatHampirHabis > 0 ? "bg-destructive/10" : undefined}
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
                  Tidak ada appointment hari ini
                </p>
              ) : (
                <div className="space-y-4">
                  {recentAppointments.map((apt) => {
                    const pasien = getPasienById(apt.pasienId)
                    const dokter = getUserById(apt.dokterId)
                    return (
                      <div key={apt.id} className="flex items-center gap-4">
                        <Avatar className="size-10">
                          <AvatarFallback>
                            {pasien?.nama.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{pasien?.nama}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {dokter?.nama} - {apt.keluhan}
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
                            {apt.waktuMulai}
                          </span>
                        </div>
                      </div>
                    )
                  })}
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
                  Tidak ada pasien rawat inap aktif
                </p>
              ) : (
                <div className="space-y-4">
                  {activeRawatInap.map((ri) => {
                    const pasien = getPasienById(ri.pasienId)
                    const dokter = getUserById(ri.dokterId)
                    const kamar = mockKamar.find((k) => k.id === ri.kamarId)
                    return (
                      <div key={ri.id} className="flex items-center gap-4">
                        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                          <Activity className="size-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{pasien?.nama}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {ri.diagnosis}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline">{kamar?.nomorKamar}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(ri.tanggalMasuk, "dd MMM", { locale: id })}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
