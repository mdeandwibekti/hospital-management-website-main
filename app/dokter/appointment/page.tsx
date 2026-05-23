"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockAppointments, getPasienById } from "@/lib/mock-data"
import type { Appointment, StatusAppointment } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Search,
  Clock,
  Calendar,
  CheckCircle,
  XCircle,
  Play,
  FileText,
  User,
  Phone,
  AlertCircle,
} from "lucide-react"
import { format, isToday, isTomorrow } from "date-fns"
import { id } from "date-fns/locale"
import { differenceInYears } from "date-fns"

export default function DokterAppointmentPage() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  const [appointments, setAppointments] = useState<Appointment[]>(
    mockAppointments.filter((a) => a.dokterId === dokterId)
  )
  const [search, setSearch] = useState("")
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const todayAppointments = useMemo(() => {
    return appointments
      .filter((a) => isToday(a.tanggal))
      .sort((a, b) => a.waktuMulai.localeCompare(b.waktuMulai))
  }, [appointments])

  const tomorrowAppointments = useMemo(() => {
    return appointments
      .filter((a) => isTomorrow(a.tanggal))
      .sort((a, b) => a.waktuMulai.localeCompare(b.waktuMulai))
  }, [appointments])

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter((a) => !isToday(a.tanggal) && !isTomorrow(a.tanggal) && a.tanggal > new Date())
      .sort((a, b) => a.tanggal.getTime() - b.tanggal.getTime())
  }, [appointments])

  const filteredAppointments = (list: Appointment[]) => {
    if (!search) return list
    return list.filter((a) => {
      const pasien = getPasienById(a.pasienId)
      return (
        pasien?.nama.toLowerCase().includes(search.toLowerCase()) ||
        a.keluhan.toLowerCase().includes(search.toLowerCase())
      )
    })
  }

  const updateStatus = (id: string, newStatus: StatusAppointment) => {
    setAppointments(appointments.map((a) =>
      a.id === id ? { ...a, status: newStatus } : a
    ))
    setIsDetailOpen(false)
  }

  const getStatusBadge = (status: StatusAppointment) => {
    switch (status) {
      case "menunggu":
        return <Badge variant="secondary">Menunggu</Badge>
      case "berlangsung":
        return <Badge>Berlangsung</Badge>
      case "selesai":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Selesai</Badge>
      case "batal":
        return <Badge variant="destructive">Batal</Badge>
    }
  }

  const AppointmentCard = ({ apt }: { apt: Appointment }) => {
    const pasien = getPasienById(apt.pasienId)
    return (
      <Card
        className="cursor-pointer transition-colors hover:bg-muted/50"
        onClick={() => {
          setSelectedAppointment(apt)
          setIsDetailOpen(true)
        }}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="size-12">
              <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium">{pasien?.nama}</span>
                {getStatusBadge(apt.status)}
              </div>
              <p className="text-sm text-muted-foreground truncate mt-1">{apt.keluhan}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  {apt.waktuMulai} - {apt.waktuSelesai}
                </span>
                <span>{pasien?.noRM}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Appointment Saya</h1>
          <p className="text-muted-foreground">
            Kelola jadwal pemeriksaan pasien Anda
          </p>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari nama pasien atau keluhan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="today">
          <TabsList>
            <TabsTrigger value="today" className="gap-2">
              <Calendar className="size-4" />
              Hari Ini ({todayAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="tomorrow" className="gap-2">
              Besok ({tomorrowAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="gap-2">
              Akan Datang ({upcomingAppointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="mt-4">
            {filteredAppointments(todayAppointments).length === 0 ? (
              <Card>
                <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
                  Tidak ada appointment hari ini
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredAppointments(todayAppointments).map((apt) => (
                  <AppointmentCard key={apt.id} apt={apt} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tomorrow" className="mt-4">
            {filteredAppointments(tomorrowAppointments).length === 0 ? (
              <Card>
                <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
                  Tidak ada appointment besok
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredAppointments(tomorrowAppointments).map((apt) => (
                  <AppointmentCard key={apt.id} apt={apt} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="mt-4">
            {filteredAppointments(upcomingAppointments).length === 0 ? (
              <Card>
                <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
                  Tidak ada appointment mendatang
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredAppointments(upcomingAppointments).map((apt) => (
                  <AppointmentCard key={apt.id} apt={apt} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Detail Appointment</DialogTitle>
              <DialogDescription>
                {selectedAppointment && format(selectedAppointment.tanggal, "EEEE, dd MMMM yyyy", { locale: id })}
              </DialogDescription>
            </DialogHeader>
            {selectedAppointment && (() => {
              const pasien = getPasienById(selectedAppointment.pasienId)
              return (
                <div className="space-y-4">
                  {/* Patient Info */}
                  <div className="flex items-center gap-4">
                    <Avatar className="size-14">
                      <AvatarFallback className="text-lg">
                        {pasien?.nama.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{pasien?.nama}</h3>
                      <p className="text-sm text-muted-foreground">{pasien?.noRM}</p>
                      {getStatusBadge(selectedAppointment.status)}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 text-muted-foreground" />
                      <span>
                        {selectedAppointment.waktuMulai} - {selectedAppointment.waktuSelesai}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="size-4 text-muted-foreground" />
                      <span>
                        {pasien?.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"},{" "}
                        {differenceInYears(new Date(), pasien?.tanggalLahir || new Date())} tahun
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="size-4 text-muted-foreground" />
                      <span>{pasien?.telepon}</span>
                    </div>
                    {pasien?.alergi && pasien.alergi.length > 0 && (
                      <div className="flex items-start gap-2">
                        <AlertCircle className="size-4 text-destructive mt-0.5" />
                        <div>
                          <span className="text-destructive font-medium">Alergi: </span>
                          {pasien.alergi.join(", ")}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Keluhan */}
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Keluhan</p>
                    <p className="text-sm">{selectedAppointment.keluhan}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    {selectedAppointment.status === "menunggu" && (
                      <>
                        <Button
                          className="flex-1"
                          onClick={() => updateStatus(selectedAppointment.id, "berlangsung")}
                        >
                          <Play className="mr-2 size-4" />
                          Mulai Periksa
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => updateStatus(selectedAppointment.id, "batal")}
                        >
                          <XCircle className="mr-2 size-4" />
                          Batal
                        </Button>
                      </>
                    )}
                    {selectedAppointment.status === "berlangsung" && (
                      <>
                        <Button
                          className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                          onClick={() => updateStatus(selectedAppointment.id, "selesai")}
                        >
                          <CheckCircle className="mr-2 size-4" />
                          Selesai
                        </Button>
                        <Button variant="outline">
                          <FileText className="mr-2 size-4" />
                          Rekam Medis
                        </Button>
                      </>
                    )}
                    {selectedAppointment.status === "selesai" && (
                      <Button variant="outline" className="flex-1">
                        <FileText className="mr-2 size-4" />
                        Lihat Rekam Medis
                      </Button>
                    )}
                  </div>
                </div>
              )
            })()}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
