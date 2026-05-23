"use client"

import { DashboardLayout } from "@/components/dashboard/layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  mockPasien,
  mockAppointments,
  mockKamar,
  mockObat,
  mockRawatInap,
  mockRekamMedis,
  getDokter,
} from "@/lib/mock-data"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, subMonths } from "date-fns"
import { id } from "date-fns/locale"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  Users,
  Calendar,
  BedDouble,
  Pill,
  TrendingUp,
  FileText,
} from "lucide-react"

export default function AdminLaporanPage() {
  // Calculate monthly patient registrations
  const currentMonth = new Date()
  const lastMonth = subMonths(currentMonth, 1)
  
  const patientsByMonth = [
    { bulan: format(subMonths(currentMonth, 5), "MMM", { locale: id }), jumlah: 12 },
    { bulan: format(subMonths(currentMonth, 4), "MMM", { locale: id }), jumlah: 18 },
    { bulan: format(subMonths(currentMonth, 3), "MMM", { locale: id }), jumlah: 15 },
    { bulan: format(subMonths(currentMonth, 2), "MMM", { locale: id }), jumlah: 22 },
    { bulan: format(lastMonth, "MMM", { locale: id }), jumlah: 28 },
    { bulan: format(currentMonth, "MMM", { locale: id }), jumlah: mockPasien.length },
  ]

  // Appointments by day of week
  const appointmentsByDay = [
    { hari: "Sen", jumlah: 15 },
    { hari: "Sel", jumlah: 22 },
    { hari: "Rab", jumlah: 18 },
    { hari: "Kam", jumlah: 25 },
    { hari: "Jum", jumlah: 20 },
    { hari: "Sab", jumlah: 12 },
    { hari: "Min", jumlah: 5 },
  ]

  // Room occupancy by class
  const roomOccupancy = mockKamar.reduce((acc, kamar) => {
    const existing = acc.find((item) => item.kelas === kamar.kelas)
    if (existing) {
      existing.total += kamar.kapasitas
      existing.terisi += kamar.terisi
    } else {
      acc.push({
        kelas: kamar.kelas,
        total: kamar.kapasitas,
        terisi: kamar.terisi,
      })
    }
    return acc
  }, [] as { kelas: string; total: number; terisi: number }[])

  // Medicine categories distribution
  const medicinesByCategory = mockObat.reduce((acc, obat) => {
    const existing = acc.find((item) => item.kategori === obat.kategori)
    if (existing) {
      existing.jumlah++
    } else {
      acc.push({ kategori: obat.kategori, jumlah: 1 })
    }
    return acc
  }, [] as { kategori: string; jumlah: number }[])

  const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

  // Doctor performance
  const doctorPerformance = getDokter().map((dokter) => {
    const appointments = mockAppointments.filter((a) => a.dokterId === dokter.id)
    const rekamMedis = mockRekamMedis.filter((rm) => rm.dokterId === dokter.id)
    const rawatInap = mockRawatInap.filter((ri) => ri.dokterId === dokter.id)
    return {
      nama: dokter.nama.replace("Dr. ", "").split(",")[0],
      spesialisasi: dokter.spesialisasi,
      appointments: appointments.length,
      rekamMedis: rekamMedis.length,
      rawatInap: rawatInap.length,
    }
  })

  // Summary stats
  const summaryStats = {
    totalPasien: mockPasien.length,
    totalAppointment: mockAppointments.length,
    totalRawatInap: mockRawatInap.length,
    totalRekamMedis: mockRekamMedis.length,
    kamarTerpakai: mockKamar.reduce((sum, k) => sum + k.terisi, 0),
    totalKapasitas: mockKamar.reduce((sum, k) => sum + k.kapasitas, 0),
    obatHampirHabis: mockObat.filter((o) => o.stok <= o.stokMinimum).length,
    totalJenisObat: mockObat.length,
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Laporan & Statistik</h1>
          <p className="text-muted-foreground">
            Analisis data dan performa rumah sakit
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pasien</CardTitle>
              <Users className="size-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.totalPasien}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="size-3 text-emerald-500" />
                +12% dari bulan lalu
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Appointment</CardTitle>
              <Calendar className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.totalAppointment}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Bulan ini
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Okupansi Kamar</CardTitle>
              <BedDouble className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round((summaryStats.kamarTerpakai / summaryStats.totalKapasitas) * 100)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {summaryStats.kamarTerpakai}/{summaryStats.totalKapasitas} tempat tidur
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Rekam Medis</CardTitle>
              <FileText className="size-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.totalRekamMedis}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total catatan medis
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for different reports */}
        <Tabs defaultValue="pasien" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pasien">Pasien</TabsTrigger>
            <TabsTrigger value="appointment">Appointment</TabsTrigger>
            <TabsTrigger value="kamar">Kamar</TabsTrigger>
            <TabsTrigger value="dokter">Dokter</TabsTrigger>
          </TabsList>

          {/* Patient Report */}
          <TabsContent value="pasien" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Registrasi Pasien per Bulan</CardTitle>
                  <CardDescription>Tren pendaftaran pasien 6 bulan terakhir</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={patientsByMonth}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="bulan" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "var(--radius)",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="jumlah"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--primary))" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Status Pasien</CardTitle>
                  <CardDescription>Status pasien saat ini</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Aktif", value: mockPasien.filter((p) => p.status === "aktif").length },
                            { name: "Rawat Inap", value: mockPasien.filter((p) => p.status === "rawat_inap").length },
                            { name: "Selesai", value: mockPasien.filter((p) => p.status === "selesai").length },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {[0, 1, 2].map((index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Appointment Report */}
          <TabsContent value="appointment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Appointment per Hari</CardTitle>
                <CardDescription>Rata-rata jumlah appointment berdasarkan hari</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={appointmentsByDay}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="hari" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "var(--radius)",
                        }}
                      />
                      <Bar dataKey="jumlah" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Room Report */}
          <TabsContent value="kamar" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Okupansi Kamar per Kelas</CardTitle>
                <CardDescription>Perbandingan kapasitas dan terisi</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={roomOccupancy}>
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
                      <Bar dataKey="total" name="Kapasitas" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="terisi" name="Terisi" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Doctor Report */}
          <TabsContent value="dokter" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performa Dokter</CardTitle>
                <CardDescription>Statistik aktivitas per dokter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {doctorPerformance.map((dokter, index) => (
                    <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div>
                        <div className="font-medium">{dokter.nama}</div>
                        <div className="text-sm text-muted-foreground">{dokter.spesialisasi}</div>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <div className="text-center">
                          <div className="font-bold">{dokter.appointments}</div>
                          <div className="text-xs text-muted-foreground">Appointment</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{dokter.rekamMedis}</div>
                          <div className="text-xs text-muted-foreground">Rekam Medis</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{dokter.rawatInap}</div>
                          <div className="text-xs text-muted-foreground">Rawat Inap</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
