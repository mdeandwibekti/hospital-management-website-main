"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { mockKamar, mockRawatInap, getPasienById, getUserById } from "@/lib/mock-data"
import type { Kamar, KelasKamar, StatusKamar } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Progress } from "@/components/ui/progress"
import {
  Plus,
  Search,
  BedDouble,
  Users,
  Wrench,
  CheckCircle,
  User,
} from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

export default function AdminKamarPage() {
  const [rooms, setRooms] = useState<Kamar[]>(mockKamar)
  const [search, setSearch] = useState("")
  const [kelasFilter, setKelasFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    nomorKamar: "",
    kelas: "III" as KelasKamar,
    kapasitas: 1,
    hargaPerHari: 0,
    fasilitas: "",
  })

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchSearch = r.nomorKamar.toLowerCase().includes(search.toLowerCase())
      const matchKelas = kelasFilter === "all" || r.kelas === kelasFilter
      const matchStatus = statusFilter === "all" || r.status === statusFilter
      return matchSearch && matchKelas && matchStatus
    })
  }, [rooms, search, kelasFilter, statusFilter])

  const stats = useMemo(() => {
    const totalBeds = rooms.reduce((sum, r) => sum + r.kapasitas, 0)
    const occupiedBeds = rooms.reduce((sum, r) => sum + r.terisi, 0)
    return {
      total: rooms.length,
      tersedia: rooms.filter((r) => r.status === "tersedia" || (r.status === "terisi" && r.terisi < r.kapasitas)).length,
      penuh: rooms.filter((r) => r.terisi >= r.kapasitas).length,
      maintenance: rooms.filter((r) => r.status === "maintenance").length,
      occupancy: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
    }
  }, [rooms])

  const handleAddRoom = () => {
    const newRoom: Kamar = {
      id: `kamar-${Date.now()}`,
      nomorKamar: formData.nomorKamar,
      kelas: formData.kelas,
      kapasitas: formData.kapasitas,
      terisi: 0,
      hargaPerHari: formData.hargaPerHari,
      fasilitas: formData.fasilitas ? formData.fasilitas.split(",").map((f) => f.trim()) : undefined,
      status: "tersedia",
    }
    setRooms([...rooms, newRoom])
    setIsAddDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      nomorKamar: "",
      kelas: "III",
      kapasitas: 1,
      hargaPerHari: 0,
      fasilitas: "",
    })
  }

  const getStatusBadge = (status: StatusKamar) => {
    switch (status) {
      case "tersedia":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Tersedia</Badge>
      case "terisi":
        return <Badge>Terisi</Badge>
      case "maintenance":
        return <Badge variant="secondary">Maintenance</Badge>
    }
  }

  const getKelasBadge = (kelas: KelasKamar) => {
    const colors: Record<KelasKamar, string> = {
      VIP: "bg-amber-500 hover:bg-amber-600",
      I: "bg-blue-500 hover:bg-blue-600",
      II: "bg-indigo-500 hover:bg-indigo-600",
      III: "bg-slate-500 hover:bg-slate-600",
      ICU: "bg-red-500 hover:bg-red-600",
    }
    return <Badge className={colors[kelas]}>{kelas}</Badge>
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  // Get current occupants for a room
  const getRoomOccupants = (roomId: string) => {
    return mockRawatInap.filter((ri) => ri.kamarId === roomId && ri.status === "aktif")
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Kamar</h1>
            <p className="text-muted-foreground">
              Kelola kamar dan rawat inap
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Tambah Kamar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Kamar Baru</DialogTitle>
                <DialogDescription>
                  Isi data kamar dengan lengkap
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="nomorKamar">Nomor Kamar *</FieldLabel>
                    <Input
                      id="nomorKamar"
                      value={formData.nomorKamar}
                      onChange={(e) => setFormData({ ...formData, nomorKamar: e.target.value })}
                      placeholder="Contoh: VIP-03"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="kelas">Kelas Kamar *</FieldLabel>
                    <Select
                      value={formData.kelas}
                      onValueChange={(val) => setFormData({ ...formData, kelas: val as KelasKamar })}
                    >
                      <SelectTrigger id="kelas">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="VIP">VIP</SelectItem>
                          <SelectItem value="I">Kelas I</SelectItem>
                          <SelectItem value="II">Kelas II</SelectItem>
                          <SelectItem value="III">Kelas III</SelectItem>
                          <SelectItem value="ICU">ICU</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="kapasitas">Kapasitas *</FieldLabel>
                    <Input
                      id="kapasitas"
                      type="number"
                      min={1}
                      value={formData.kapasitas}
                      onChange={(e) => setFormData({ ...formData, kapasitas: parseInt(e.target.value) || 1 })}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="hargaPerHari">Harga per Hari *</FieldLabel>
                    <Input
                      id="hargaPerHari"
                      type="number"
                      min={0}
                      value={formData.hargaPerHari}
                      onChange={(e) => setFormData({ ...formData, hargaPerHari: parseInt(e.target.value) || 0 })}
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="fasilitas">Fasilitas</FieldLabel>
                  <Input
                    id="fasilitas"
                    value={formData.fasilitas}
                    onChange={(e) => setFormData({ ...formData, fasilitas: e.target.value })}
                    placeholder="Pisahkan dengan koma (AC, TV, WiFi)"
                  />
                </Field>
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button onClick={handleAddRoom} disabled={!formData.nomorKamar || formData.kapasitas < 1}>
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
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Kamar</CardTitle>
              <BedDouble className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tersedia</CardTitle>
              <CheckCircle className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.tersedia}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Maintenance</CardTitle>
              <Wrench className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.maintenance}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Okupansi</CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.occupancy}%</div>
              <Progress value={stats.occupancy} className="mt-2 h-2" />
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
                  placeholder="Cari nomor kamar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={kelasFilter} onValueChange={setKelasFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Kelas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Kelas</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                    <SelectItem value="I">Kelas I</SelectItem>
                    <SelectItem value="II">Kelas II</SelectItem>
                    <SelectItem value="III">Kelas III</SelectItem>
                    <SelectItem value="ICU">ICU</SelectItem>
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
                    <SelectItem value="tersedia">Tersedia</SelectItem>
                    <SelectItem value="terisi">Terisi</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Room Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex h-32 items-center justify-center">
                <p className="text-muted-foreground">Tidak ada kamar ditemukan</p>
              </CardContent>
            </Card>
          ) : (
            filteredRooms.map((room) => {
              const occupants = getRoomOccupants(room.id)
              return (
                <Card key={room.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BedDouble className="size-5 text-muted-foreground" />
                        <CardTitle className="text-lg">{room.nomorKamar}</CardTitle>
                      </div>
                      <div className="flex gap-2">
                        {getKelasBadge(room.kelas)}
                        {getStatusBadge(room.status)}
                      </div>
                    </div>
                    <CardDescription>
                      {formatCurrency(room.hargaPerHari)} / hari
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Capacity */}
                    <div>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Kapasitas</span>
                        <span className="font-medium">{room.terisi} / {room.kapasitas}</span>
                      </div>
                      <Progress value={(room.terisi / room.kapasitas) * 100} className="h-2" />
                    </div>

                    {/* Facilities */}
                    {room.fasilitas && room.fasilitas.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {room.fasilitas.map((f) => (
                          <Badge key={f} variant="outline" className="text-xs">
                            {f}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Current Occupants */}
                    {occupants.length > 0 && (
                      <div className="border-t pt-3">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">Pasien:</p>
                        <div className="space-y-2">
                          {occupants.map((ri) => {
                            const pasien = getPasienById(ri.pasienId)
                            return (
                              <div key={ri.id} className="flex items-center gap-2 text-sm">
                                <User className="size-3 text-muted-foreground" />
                                <span className="truncate">{pasien?.nama}</span>
                                <span className="text-xs text-muted-foreground">
                                  ({format(ri.tanggalMasuk, "dd/MM", { locale: id })})
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
