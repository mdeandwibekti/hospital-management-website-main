"use client"

import { DashboardLayout } from "@/components/dashboard/layout"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import {
  Calendar,
  Clock,
  FileText,
  Users,
  ArrowRight,
  BedDouble,
  Stethoscope,
} from "lucide-react"
import {
  mockAppointments,
  mockRawatInap,
  mockRekamMedis,
  mockJadwalDokter,
  getPasienById,
} from "@/lib/mock-data"
import { format, isToday, isTomorrow } from "date-fns"
import { id } from "date-fns/locale"
import Link from "next/link"

export default function DokterDashboard() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  // Get doctor's data
  const myAppointments = mockAppointments.filter((a) => a.dokterId === dokterId)
  const todayAppointments = myAppointments.filter((a) => isToday(a.tanggal))
  const tomorrowAppointments = myAppointments.filter((a) => isTomorrow(a.tanggal))
  const myRawatInap = mockRawatInap.filter((ri) => ri.dokterId === dokterId && ri.status === "aktif")
  const myRekamMedis = mockRekamMedis.filter((rm) => rm.dokterId === dokterId)
  const myJadwal = mockJadwalDokter.filter((j) => j.dokterId === dokterId && j.aktif)

  const getHariLabel = (hari: string) => {
    const labels: Record<string, string> = {
      senin: "Senin",
      selasa: "Selasa",
      rabu: "Rabu",
      kamis: "Kamis",
      jumat: "Jumat",
      sabtu: "Sabtu",
      minggu: "Minggu",
    }
    return labels[hari] || hari
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "menunggu":
        return <Badge variant="secondary">Menunggu</Badge>
      case "berlangsung":
        return <Badge>Berlangsung</Badge>
      case "selesai":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Selesai</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Stethoscope className="size-7 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Selamat Datang, {user?.nama}</h1>
            <p className="text-muted-foreground">
              {user?.spesialisasi} | {format(new Date(), "EEEE, dd MMMM yyyy", { locale: id })}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Appointment Hari Ini"
            value={todayAppointments.length}
            description={`${todayAppointments.filter((a) => a.status === "menunggu").length} menunggu`}
            icon={Calendar}
          />
          <StatsCard
            title="Appointment Besok"
            value={tomorrowAppointments.length}
            description="Jadwal besok"
            icon={Clock}
          />
          <StatsCard
            title="Pasien Rawat Inap"
            value={myRawatInap.length}
            description="Dalam perawatan"
            icon={BedDouble}
          />
          <StatsCard
            title="Total Rekam Medis"
            value={myRekamMedis.length}
            description="Catatan dibuat"
            icon={FileText}
          />
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Today's Appointments */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Appointment Hari Ini</CardTitle>
                <CardDescription>Jadwal pemeriksaan Anda</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dokter/appointment">
                  Lihat Semua
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {todayAppointments.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-muted-foreground">
                  Tidak ada appointment hari ini
                </div>
              ) : (
                <div className="space-y-4">
                  {todayAppointments.slice(0, 5).map((apt) => {
                    const pasien = getPasienById(apt.pasienId)
                    return (
                      <div key={apt.id} className="flex items-center gap-4 rounded-lg border p-4">
                        <Avatar className="size-12">
                          <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{pasien?.nama}</span>
                            {getStatusBadge(apt.status)}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{apt.keluhan}</p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="size-3" />
                            {apt.waktuMulai} - {apt.waktuSelesai}
                            <span className="text-muted-foreground/50">|</span>
                            <span>{pasien?.noRM}</span>
                          </div>
                        </div>
                        <Button size="sm" asChild>
                          <Link href={`/dokter/appointment`}>Periksa</Link>
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Schedule & Quick Actions */}
          <div className="space-y-6">
            {/* My Schedule */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Jadwal Praktik</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {myJadwal.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada jadwal</p>
                ) : (
                  myJadwal.map((jadwal) => (
                    <div key={jadwal.id} className="flex items-center justify-between text-sm">
                      <span className="font-medium">{getHariLabel(jadwal.hari)}</span>
                      <span className="text-muted-foreground">
                        {jadwal.waktuMulai} - {jadwal.waktuSelesai}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Active Inpatients */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Pasien Rawat Inap</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dokter/rawat-inap">
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {myRawatInap.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Tidak ada pasien rawat inap</p>
                ) : (
                  <div className="space-y-3">
                    {myRawatInap.slice(0, 3).map((ri) => {
                      const pasien = getPasienById(ri.pasienId)
                      return (
                        <div key={ri.id} className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarFallback className="text-xs">
                              {pasien?.nama.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{pasien?.nama}</p>
                            <p className="text-xs text-muted-foreground truncate">{ri.diagnosis}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Aksi Cepat</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button variant="outline" className="justify-start" asChild>
                  <Link href="/dokter/rekam-medis">
                    <FileText className="mr-2 size-4" />
                    Buat Rekam Medis
                  </Link>
                </Button>
                <Button variant="outline" className="justify-start" asChild>
                  <Link href="/dokter/resep">
                    <Users className="mr-2 size-4" />
                    Tulis Resep Obat
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
