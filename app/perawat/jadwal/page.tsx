"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockJadwalPerawat, getKamarById } from "@/lib/mock-data"
import type { JadwalPerawat } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, BedDouble, ChevronLeft, ChevronRight } from "lucide-react"
import { format, addWeeks, subWeeks, startOfWeek, addDays, isToday, isSameDay } from "date-fns"
import { id } from "date-fns/locale"

export default function PerawatJadwalPage() {
  const { user } = useAuth()
  const perawatId = user?.id || "perawat-1"
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))

  const jadwalSemua = mockJadwalPerawat.filter((j) => j.perawatId === perawatId)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getJadwalForDay = (date: Date): JadwalPerawat | undefined =>
    jadwalSemua.find((j) => isSameDay(j.tanggal, date))

  const getShiftBadge = (shift: string) => {
    switch (shift) {
      case "pagi": return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pagi (06:00–14:00)</Badge>
      case "siang": return <Badge className="bg-blue-500 hover:bg-blue-600">Siang (14:00–22:00)</Badge>
      case "malam": return <Badge className="bg-indigo-700 hover:bg-indigo-800">Malam (22:00–06:00)</Badge>
      default: return <Badge variant="secondary">{shift}</Badge>
    }
  }

  const totalShiftMingguIni = weekDays.filter((d) => getJadwalForDay(d)).length

  return (
    <DashboardLayout requiredRole="perawat">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Jadwal Jaga</h1>
          <p className="text-muted-foreground">Jadwal shift dan penugasan kamar Anda</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Jadwal</CardTitle>
              <Calendar className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jadwalSemua.length}</div>
              <p className="text-xs text-muted-foreground">semua jadwal</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Minggu Ini</CardTitle>
              <Clock className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalShiftMingguIni}</div>
              <p className="text-xs text-muted-foreground">shift dijadwalkan</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Shift Hari Ini</CardTitle>
              <BedDouble className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">
                {jadwalSemua.find((j) => isToday(j.tanggal))?.shift || "-"}
              </div>
              <p className="text-xs text-muted-foreground">
                {jadwalSemua.find((j) => isToday(j.tanggal)) ? "Hari ini berjaga" : "Libur hari ini"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Calendar */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Kalender Mingguan</CardTitle>
                <CardDescription>
                  {format(weekStart, "dd MMM", { locale: id })} – {format(addDays(weekStart, 6), "dd MMM yyyy", { locale: id })}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => setWeekStart((w) => subWeeks(w, 1))}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
                  Hari Ini
                </Button>
                <Button variant="outline" size="icon" onClick={() => setWeekStart((w) => addWeeks(w, 1))}>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {weekDays.map((day) => {
                const jadwal = getJadwalForDay(day)
                const today = isToday(day)
                return (
                  <div
                    key={day.toISOString()}
                    className={`rounded-lg border p-4 transition-colors ${today ? "border-primary bg-primary/5" : ""} ${!jadwal ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex size-10 flex-shrink-0 flex-col items-center justify-center rounded-full text-sm font-bold ${today ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                          <span className="text-xs leading-none">{format(day, "EEE", { locale: id }).slice(0, 3)}</span>
                          <span className="leading-none">{format(day, "d")}</span>
                        </div>
                        <div className="min-w-0">
                          {jadwal ? (
                            <>
                              {getShiftBadge(jadwal.shift)}
                              <div className="mt-1 flex flex-wrap gap-1">
                                {jadwal.kamarIds.map((kid) => {
                                  const kamar = getKamarById(kid)
                                  return kamar ? (
                                    <span key={kid} className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs">
                                      Kamar {kamar.nomorKamar}
                                    </span>
                                  ) : null
                                })}
                              </div>
                              {jadwal.catatan && (
                                <p className="mt-1 text-xs text-muted-foreground">{jadwal.catatan}</p>
                              )}
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">Libur / Tidak ada jadwal</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}