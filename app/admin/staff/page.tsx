"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { mockUsers } from "@/lib/mock-data"
import type { User, UserRole } from "@/lib/types"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Plus,
  Search,
  Users,
  Stethoscope,
  Activity,
  Shield,
  Mail,
  Phone,
} from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<User[]>(mockUsers)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    role: "perawat" as UserRole,
    telepon: "",
    spesialisasi: "",
    nomorSTR: "",
  })

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const matchSearch =
        s.nama.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.spesialisasi?.toLowerCase().includes(search.toLowerCase())
      const matchRole = roleFilter === "all" || s.role === roleFilter
      return matchSearch && matchRole
    })
  }, [staff, search, roleFilter])

  const stats = useMemo(() => ({
    total: staff.length,
    admin: staff.filter((s) => s.role === "admin").length,
    dokter: staff.filter((s) => s.role === "dokter").length,
    perawat: staff.filter((s) => s.role === "perawat").length,
  }), [staff])

  const handleAddStaff = () => {
    const newStaff: User = {
      id: `${formData.role}-${Date.now()}`,
      nama: formData.nama,
      email: formData.email,
      role: formData.role,
      telepon: formData.telepon || undefined,
      spesialisasi: formData.spesialisasi || undefined,
      nomorSTR: formData.nomorSTR || undefined,
      createdAt: new Date(),
    }
    setStaff([newStaff, ...staff])
    setIsAddDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      nama: "",
      email: "",
      role: "perawat",
      telepon: "",
      spesialisasi: "",
      nomorSTR: "",
    })
  }

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-500 hover:bg-purple-600">Admin</Badge>
      case "dokter":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Dokter</Badge>
      case "perawat":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Perawat</Badge>
    }
  }

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <Shield className="size-4" />
      case "dokter":
        return <Stethoscope className="size-4" />
      case "perawat":
        return <Activity className="size-4" />
    }
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Staff</h1>
            <p className="text-muted-foreground">
              Kelola data dokter, perawat, dan admin
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Tambah Staff
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Staff Baru</DialogTitle>
                <DialogDescription>
                  Isi data staff dengan lengkap
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="nama">Nama Lengkap *</FieldLabel>
                    <Input
                      id="nama"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      placeholder="Nama lengkap"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="role">Role *</FieldLabel>
                    <Select
                      value={formData.role}
                      onValueChange={(val) => setFormData({ ...formData, role: val as UserRole })}
                    >
                      <SelectTrigger id="role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="dokter">Dokter</SelectItem>
                          <SelectItem value="perawat">Perawat</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="email">Email *</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@rumahsakit.id"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="telepon">No. Telepon</FieldLabel>
                    <Input
                      id="telepon"
                      value={formData.telepon}
                      onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                      placeholder="08xxxxxxxxxx"
                    />
                  </Field>
                </div>
                {formData.role === "dokter" && (
                  <Field>
                    <FieldLabel htmlFor="spesialisasi">Spesialisasi</FieldLabel>
                    <Input
                      id="spesialisasi"
                      value={formData.spesialisasi}
                      onChange={(e) => setFormData({ ...formData, spesialisasi: e.target.value })}
                      placeholder="Contoh: Penyakit Dalam, Anak, Bedah"
                    />
                  </Field>
                )}
                {(formData.role === "dokter" || formData.role === "perawat") && (
                  <Field>
                    <FieldLabel htmlFor="nomorSTR">Nomor STR</FieldLabel>
                    <Input
                      id="nomorSTR"
                      value={formData.nomorSTR}
                      onChange={(e) => setFormData({ ...formData, nomorSTR: e.target.value })}
                      placeholder="Nomor Surat Tanda Registrasi"
                    />
                  </Field>
                )}
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button onClick={handleAddStaff} disabled={!formData.nama || !formData.email}>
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
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Staff</CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Dokter</CardTitle>
              <Stethoscope className="size-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.dokter}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Perawat</CardTitle>
              <Activity className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.perawat}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Admin</CardTitle>
              <Shield className="size-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.admin}</div>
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
                  placeholder="Cari nama, email, atau spesialisasi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Role</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="dokter">Dokter</SelectItem>
                    <SelectItem value="perawat">Perawat</SelectItem>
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
                  <TableHead>Staff</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Kontak</TableHead>
                  <TableHead className="hidden lg:table-cell">Spesialisasi/STR</TableHead>
                  <TableHead className="hidden lg:table-cell">Terdaftar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStaff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      Tidak ada data staff
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStaff.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10">
                            <AvatarFallback>
                              {s.nama.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{s.nama}</div>
                            <div className="text-xs text-muted-foreground md:hidden">{s.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRoleIcon(s.role)}
                          {getRoleBadge(s.role)}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Mail className="size-3 text-muted-foreground" />
                            {s.email}
                          </div>
                          {s.telepon && (
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="size-3 text-muted-foreground" />
                              {s.telepon}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="space-y-1">
                          {s.spesialisasi && (
                            <Badge variant="outline">{s.spesialisasi}</Badge>
                          )}
                          {s.nomorSTR && (
                            <div className="text-xs text-muted-foreground">
                              STR: {s.nomorSTR}
                            </div>
                          )}
                          {!s.spesialisasi && !s.nomorSTR && (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {format(s.createdAt, "dd MMM yyyy", { locale: id })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
