"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { mockAppointments, mockPasien, mockUsers, getPasienById, getUserById, getDokter } from "@/lib/mock-data"
import type { Appointment, StatusAppointment } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Hourglass,
} from "lucide-react"
import { format, isToday, isTomorrow } from "date-fns"
import { id } from "date-fns/locale"

export default function AdminAppointmentPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const dokterList = getDokter()

  // Form state
  const [formData, setFormData] = useState({
    pasienId: "",
    dokterId: "",
    tanggal: "",
    waktuMulai: "",
    keluhan: "",
  })

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const pasien = getPasienById(a.pasienId)
      const dokter = getUserById(a.dokterId)
      const matchSearch =
        pasien?.nama.toLowerCase().includes(search.toLowerCase()) ||
        dokter?.nama.toLowerCase().includes(search.toLowerCase()) ||
        a.keluhan.toLowerCase().includes(search.toLowerCase())
      const matchStatus = statusFilter === "all" || a.status === statusFilter
      
      let matchDate = true
      if (dateFilter === "today") {
        matchDate = isToday(a.tanggal)
      } else if (dateFilter === "tomorrow") {
        matchDate = isTomorrow(a.tanggal)
      }
      
      return matchSearch && matchStatus && matchDate
    }).sort((a, b) => {
      // Sort by date and time
      const dateCompare = a.tanggal.getTime() - b.tanggal.getTime()
      if (dateCompare !== 0) return dateCompare
      return a.waktuMulai.localeCompare(b.waktuMulai)
    })
  }, [appointments, search, statusFilter, dateFilter])

  const stats = useMemo(() => ({
    total: appointments.length,
    menunggu: appointments.filter((a) => a.status === "menunggu").length,
    berlangsung: appointments.filter((a) => a.status === "berlangsung").length,
    selesai: appointments.filter((a) => a.status === "selesai").length,
    hariIni: appointments.filter((a) => isToday(a.tanggal)).length,
  }), [appointments])

  const handleAddAppointment = () => {
    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      pasienId: formData.pasienId,
      dokterId: formData.dokterId,
      tanggal: new Date(formData.tanggal),
      waktuMulai: formData.waktuMulai,
      waktuSelesai: calculateEndTime(formData.waktuMulai),
      keluhan: formData.keluhan,
      status: "menunggu",
      createdAt: new Date(),
    }
    setAppointments([newAppointment, ...appointments])
    setIsAddDialogOpen(false)
    resetForm()
  }

  const calculateEndTime = (startTime: string): string => {
    const [hours, minutes] = startTime.split(":").map(Number)
    const endMinutes = minutes + 30
    const endHours = hours + Math.floor(endMinutes / 60)
    return `${endHours.toString().padStart(2, "0")}:${(endMinutes % 60).toString().padStart(2, "0")}`
  }

  const resetForm = () => {
    setFormData({
      pasienId: "",
      dokterId: "",
      tanggal: "",
      waktuMulai: "",
      keluhan: "",
    })
  }

  const updateStatus = (id: string, newStatus: StatusAppointment) => {
    setAppointments(appointments.map((a) =>
      a.id === id ? { ...a, status: newStatus } : a
    ))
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

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return "Hari Ini"
    if (isTomorrow(date)) return "Besok"
    return format(date, "dd MMM yyyy", { locale: id })
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Appointment</h1>
            <p className="text-muted-foreground">
              Kelola jadwal pemeriksaan pasien
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Buat Appointment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Buat Appointment Baru</DialogTitle>
                <DialogDescription>
                  Jadwalkan pemeriksaan pasien
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="pasien">Pasien *</FieldLabel>
                  <Select
                    value={formData.pasienId}
                    onValueChange={(val) => setFormData({ ...formData, pasienId: val })}
                  >
                    <SelectTrigger id="pasien">
                      <SelectValue placeholder="Pilih pasien" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {mockPasien.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.nama} ({p.noRM})
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="dokter">Dokter *</FieldLabel>
                  <Select
                    value={formData.dokterId}
                    onValueChange={(val) => setFormData({ ...formData, dokterId: val })}
                  >
                    <SelectTrigger id="dokter">
                      <SelectValue placeholder="Pilih dokter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {dokterList.map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.nama} - {d.spesialisasi}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="tanggal">Tanggal *</FieldLabel>
                    <Input
                      id="tanggal"
                      type="date"
                      value={formData.tanggal}
                      onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                      min={format(new Date(), "yyyy-MM-dd")}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="waktu">Waktu *</FieldLabel>
                    <Input
                      id="waktu"
                      type="time"
                      value={formData.waktuMulai}
                      onChange={(e) => setFormData({ ...formData, waktuMulai: e.target.value })}
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="keluhan">Keluhan *</FieldLabel>
                  <Textarea
                    id="keluhan"
                    value={formData.keluhan}
                    onChange={(e) => setFormData({ ...formData, keluhan: e.target.value })}
                    placeholder="Deskripsikan keluhan pasien"
                    rows={3}
                  />
                </Field>
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button
                  onClick={handleAddAppointment}
                  disabled={!formData.pasienId || !formData.dokterId || !formData.tanggal || !formData.waktuMulai || !formData.keluhan}
                >
                  Simpan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Hari Ini</CardTitle>
              <Calendar className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.hariIni}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Menunggu</CardTitle>
              <Hourglass className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.menunggu}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Berlangsung</CardTitle>
              <Clock className="size-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.berlangsung}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Selesai</CardTitle>
              <CheckCircle className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.selesai}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari nama pasien, dokter, atau keluhan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Tanggal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Tanggal</SelectItem>
                    <SelectItem value="today">Hari Ini</SelectItem>
                    <SelectItem value="tomorrow">Besok</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="menunggu">Menunggu</SelectItem>
                    <SelectItem value="berlangsung">Berlangsung</SelectItem>
                    <SelectItem value="selesai">Selesai</SelectItem>
                    <SelectItem value="batal">Batal</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pasien</TableHead>
                  <TableHead>Dokter</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="hidden md:table-cell">Waktu</TableHead>
                  <TableHead className="hidden lg:table-cell">Keluhan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Tidak ada appointment
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAppointments.map((apt) => {
                    const pasien = getPasienById(apt.pasienId)
                    const dokter = getUserById(apt.dokterId)
                    return (
                      <TableRow key={apt.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="text-xs">
                                {pasien?.nama.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{pasien?.nama}</div>
                              <div className="text-xs text-muted-foreground">{pasien?.noRM}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{dokter?.nama}</div>
                            <div className="text-xs text-muted-foreground">{dokter?.spesialisasi}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{getDateLabel(apt.tanggal)}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="size-3 text-muted-foreground" />
                            {apt.waktuMulai} - {apt.waktuSelesai}
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <span className="truncate max-w-[200px] block text-sm">
                            {apt.keluhan}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(apt.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {apt.status === "menunggu" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="size-8 p-0"
                                  onClick={() => updateStatus(apt.id, "berlangsung")}
                                  title="Mulai"
                                >
                                  <Clock className="size-4 text-blue-500" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="size-8 p-0"
                                  onClick={() => updateStatus(apt.id, "batal")}
                                  title="Batalkan"
                                >
                                  <XCircle className="size-4 text-destructive" />
                                </Button>
                              </>
                            )}
                            {apt.status === "berlangsung" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="size-8 p-0"
                                onClick={() => updateStatus(apt.id, "selesai")}
                                title="Selesai"
                              >
                                <CheckCircle className="size-4 text-emerald-500" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
