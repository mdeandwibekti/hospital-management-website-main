"use client"

import { useState, useMemo, useEffect } from "react" // Tambahkan useEffect
import { DashboardLayout } from "@/components/dashboard/layout"
import type { Pasien, JenisKelamin, StatusPasien, GolonganDarah } from "@/lib/types"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Pencil,
  FileText,
  Users,
  UserCheck,
  BedDouble,
} from "lucide-react"
import { format, differenceInYears } from "date-fns"
import { id } from "date-fns/locale"

export default function AdminPasienPage() {
  // Ubah default state menjadi array kosong, data akan diisi dari database MySQL
  const [patients, setPatients] = useState<Pasien[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Pasien | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    nama: "",
    nik: "",
    tanggalLahir: "",
    jenisKelamin: "L" as JenisKelamin,
    golonganDarah: "" as GolonganDarah | "",
    alamat: "",
    telepon: "",
    email: "",
    pekerjaan: "",
    namaKeluarga: "",
    teleponKeluarga: "",
    alergi: "",
  })

  // 1. Ambil data pasien dari Database MySQL saat komponen dimuat
  const fetchPatients = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/pasien")
      if (response.ok) {
        const data = await response.json()
        setPatients(data)
      } else {
        console.error("Gagal memuat data dari database.")
      }
    } catch (error) {
      console.error("Terjadi kesalahan jaringan:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const matchSearch =
        p.nama.toLowerCase().includes(search.toLowerCase()) ||
        p.noRM.toLowerCase().includes(search.toLowerCase()) ||
        p.nik.includes(search)
      const matchStatus = statusFilter === "all" || p.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [patients, search, statusFilter])

  const stats = useMemo(() => ({
    total: patients.length,
    aktif: patients.filter((p) => p.status === "aktif").length,
    rawatInap: patients.filter((p) => p.status === "rawat_inap").length,
  }), [patients])

  const generateNoRM = () => {
    const year = new Date().getFullYear()
    const count = patients.length + 1
    return `RM-${year}-${count.toString().padStart(4, "0")}`
  }

  // 2. Ubah fungsi simpan agar menembak ke Route API Backend kita
  const handleAddPatient = async () => {
    const pId = `pasien-${Date.now()}`
    const pNoRM = generateNoRM()

    const newPatient = {
      id: pId,
      noRM: pNoRM,
      nik: formData.nik,
      nama: formData.nama,
      tanggalLahir: formData.tanggalLahir, // Dikirim berupa string YYYY-MM-DD ke API
      jenisKelamin: formData.jenisKelamin,
      golonganDarah: formData.golonganDarah || null,
      alamat: formData.alamat,
      telepon: formData.telepon,
      email: formData.email || null,
      pekerjaan: formData.pekerjaan || null,
      namaKeluarga: formData.namaKeluarga || null,
      teleponKeluarga: formData.teleponKeluarga || null,
      alergi: formData.alergi ? formData.alergi.split(",").map((a) => a.trim()) : [],
      status: "aktif",
    }

    try {
      const response = await fetch("/api/pasien", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPatient),
      })

      if (response.ok) {
        alert("Data pasien berhasil disimpan ke database MySQL!")
        setIsAddDialogOpen(false)
        resetForm()
        fetchPatients() // Segarkan list pasien agar data terbaru langsung ditarik dari database
      } else {
        const errorData = await response.json()
        alert(`Gagal menyimpan ke database: ${errorData.error}`)
      }
    } catch (error) {
      console.error("Error jaringan:", error)
      alert("Gagal terhubung ke API backend.")
    }
  }

  const resetForm = () => {
    setFormData({
      nama: "",
      nik: "",
      tanggalLahir: "",
      jenisKelamin: "L",
      golonganDarah: "",
      alamat: "",
      telepon: "",
      email: "",
      pekerjaan: "",
      namaKeluarga: "",
      teleponKeluarga: "",
      alergi: "",
    })
  }

  const getStatusBadge = (status: StatusPasien) => {
    switch (status) {
      case "aktif":
        return <Badge variant="secondary">Aktif</Badge>
      case "rawat_inap":
        return <Badge>Rawat Inap</Badge>
      case "selesai":
        return <Badge variant="outline">Selesai</Badge>
    }
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Pasien</h1>
            <p className="text-muted-foreground">
              Kelola data pasien rumah sakit langsung dari database MySQL
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Tambah Pasien
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Tambah Pasien Baru</DialogTitle>
                <DialogDescription>
                  Isi data pasien dengan lengkap dan benar
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-4 px-1">
                  <FieldGroup>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="nama">Nama Lengkap *</FieldLabel>
                        <Input
                          id="nama"
                          value={formData.nama}
                          onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                          placeholder="Masukkan nama lengkap"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="nik">NIK *</FieldLabel>
                        <Input
                          id="nik"
                          value={formData.nik}
                          onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                          placeholder="16 digit NIK"
                          maxLength={16}
                        />
                      </Field>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field>
                        <FieldLabel htmlFor="tanggalLahir">Tanggal Lahir *</FieldLabel>
                        <Input
                          id="tanggalLahir"
                          type="date"
                          value={formData.tanggalLahir}
                          onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="jenisKelamin">Jenis Kelamin *</FieldLabel>
                        <Select
                          value={formData.jenisKelamin}
                          onValueChange={(val) => setFormData({ ...formData, jenisKelamin: val as JenisKelamin })}
                        >
                          <SelectTrigger id="jenisKelamin">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="L">Laki-laki</SelectItem>
                              <SelectItem value="P">Perempuan</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="golonganDarah">Golongan Darah</FieldLabel>
                        <Select
                          value={formData.golonganDarah}
                          onValueChange={(val) => setFormData({ ...formData, golonganDarah: val as GolonganDarah })}
                        >
                          <SelectTrigger id="golonganDarah">
                            <SelectValue placeholder="Pilih" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="A">A</SelectItem>
                              <SelectItem value="B">B</SelectItem>
                              <SelectItem value="AB">AB</SelectItem>
                              <SelectItem value="O">O</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="alamat">Alamat *</FieldLabel>
                      <Textarea
                        id="alamat"
                        value={formData.alamat}
                        onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                        placeholder="Alamat lengkap"
                        rows={2}
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="telepon">No. Telepon *</FieldLabel>
                        <Input
                          id="telepon"
                          value={formData.telepon}
                          onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                          placeholder="08xxxxxxxxxx"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="email@example.com"
                        />
                      </Field>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="pekerjaan">Pekerjaan</FieldLabel>
                      <Input
                        id="pekerjaan"
                        value={formData.pekerjaan}
                        onChange={(e) => setFormData({ ...formData, pekerjaan: e.target.value })}
                        placeholder="Pekerjaan pasien"
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="namaKeluarga">Nama Keluarga</FieldLabel>
                        <Input
                          id="namaKeluarga"
                          value={formData.namaKeluarga}
                          onChange={(e) => setFormData({ ...formData, namaKeluarga: e.target.value })}
                          placeholder="Nama keluarga/wali"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="teleponKeluarga">Telepon Keluarga</FieldLabel>
                        <Input
                          id="teleponKeluarga"
                          value={formData.teleponKeluarga}
                          onChange={(e) => setFormData({ ...formData, teleponKeluarga: e.target.value })}
                          placeholder="08xxxxxxxxxx"
                        />
                      </Field>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="alergi">Alergi</FieldLabel>
                      <Input
                        id="alergi"
                        value={formData.alergi}
                        onChange={(e) => setFormData({ ...formData, alergi: e.target.value })}
                        placeholder="Pisahkan dengan koma (misal: Penisilin, Seafood)"
                      />
                    </Field>
                  </FieldGroup>
                </div>
              </ScrollArea>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button onClick={handleAddPatient} disabled={!formData.nama || !formData.nik || !formData.tanggalLahir || !formData.alamat || !formData.telepon}>
                  Simpan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pasien</CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pasien Aktif</CardTitle>
              <UserCheck className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.aktif}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Rawat Inap</CardTitle>
              <BedDouble className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rawatInap}</div>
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
                  placeholder="Cari nama, No. RM, atau NIK..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="aktif">Aktif</SelectItem>
                    <SelectItem value="rawat_inap">Rawat Inap</SelectItem>
                    <SelectItem value="selesai">Selesai</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-12 space-y-2">
                <Spinner className="size-6 text-primary" />
                <p className="text-sm text-muted-foreground">Mengambil data pasien dari database...</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No. RM</TableHead>
                    <TableHead>Nama Pasien</TableHead>
                    <TableHead className="hidden md:table-cell">Umur/JK</TableHead>
                    <TableHead className="hidden lg:table-cell">Telepon</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        Tidak ada data pasien di database
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell className="font-mono text-sm">{patient.noRM}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="text-xs">
                                {patient.nama.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{patient.nama}</div>
                              <div className="text-xs text-muted-foreground md:hidden">
                                {differenceInYears(new Date(), new Date(patient.tanggalLahir))} thn, {patient.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {differenceInYears(new Date(), new Date(patient.tanggalLahir))} thn, {patient.jenisKelamin === "L" ? "L" : "P"}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">{patient.telepon}</TableCell>
                        <TableCell>{getStatusBadge(patient.status)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="size-8 p-0">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedPatient(patient)
                                    setIsDetailOpen(true)
                                  }}
                                >
                                  <Eye className="mr-2 size-4" />
                                  Lihat Detail
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Pencil className="mr-2 size-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <FileText className="mr-2 size-4" />
                                  Rekam Medis
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Detail Pasien</DialogTitle>
            </DialogHeader>
            {selectedPatient && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="size-16">
                    <AvatarFallback className="text-xl">
                      {selectedPatient.nama.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedPatient.nama}</h3>
                    <p className="text-sm text-muted-foreground">{selectedPatient.noRM}</p>
                    {getStatusBadge(selectedPatient.status)}
                  </div>
                </div>
                <div className="grid gap-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">NIK</div>
                    <div className="font-medium">{selectedPatient.nik}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">Tanggal Lahir</div>
                    <div className="font-medium">
                      {format(new Date(selectedPatient.tanggalLahir), "dd MMMM yyyy", { locale: id })} ({differenceInYears(new Date(), new Date(selectedPatient.tanggalLahir))} tahun)
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">Jenis Kelamin</div>
                    <div className="font-medium">
                      {selectedPatient.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}
                    </div>
                  </div>
                  {selectedPatient.golonganDarah && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-muted-foreground">Golongan Darah</div>
                      <div className="font-medium">{selectedPatient.golonganDarah}</div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">Alamat</div>
                    <div className="font-medium">{selectedPatient.alamat}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">Telepon</div>
                    <div className="font-medium">{selectedPatient.telepon}</div>
                  </div>
                  {selectedPatient.email && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-muted-foreground">Email</div>
                      <div className="font-medium">{selectedPatient.email}</div>
                    </div>
                  )}
                  {selectedPatient.alergi && (Array.isArray(selectedPatient.alergi) ? selectedPatient.alergi.length > 0 : String(selectedPatient.alergi).length > 0) && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-muted-foreground">Alergi</div>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(selectedPatient.alergi) 
                          ? selectedPatient.alergi.map((a) => <Badge key={a} variant="destructive" className="text-xs">{a}</Badge>)
                          : String(selectedPatient.alergi).split(",").map((a) => <Badge key={a} variant="destructive" className="text-xs">{a}</Badge>)
                        }
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}