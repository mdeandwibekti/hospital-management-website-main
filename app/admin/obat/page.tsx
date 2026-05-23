"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { mockObat } from "@/lib/mock-data"
import type { Obat, KategoriObat, SatuanObat } from "@/lib/types"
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
import { Progress } from "@/components/ui/progress"
import {
  Plus,
  Search,
  Pill,
  AlertTriangle,
  Package,
  TrendingDown,
} from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

const kategoriOptions: { value: KategoriObat; label: string }[] = [
  { value: "antibiotik", label: "Antibiotik" },
  { value: "analgesik", label: "Analgesik" },
  { value: "vitamin", label: "Vitamin" },
  { value: "antasida", label: "Antasida" },
  { value: "antihistamin", label: "Antihistamin" },
  { value: "lainnya", label: "Lainnya" },
]

const satuanOptions: { value: SatuanObat; label: string }[] = [
  { value: "tablet", label: "Tablet" },
  { value: "kapsul", label: "Kapsul" },
  { value: "botol", label: "Botol" },
  { value: "ampul", label: "Ampul" },
  { value: "tube", label: "Tube" },
  { value: "sachet", label: "Sachet" },
]

export default function AdminObatPage() {
  const [medicines, setMedicines] = useState<Obat[]>(mockObat)
  const [search, setSearch] = useState("")
  const [kategoriFilter, setKategoriFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    nama: "",
    kode: "",
    kategori: "lainnya" as KategoriObat,
    satuan: "tablet" as SatuanObat,
    harga: 0,
    stok: 0,
    stokMinimum: 10,
    kadaluarsa: "",
    deskripsi: "",
  })

  const filteredMedicines = useMemo(() => {
    return medicines.filter((m) => {
      const matchSearch =
        m.nama.toLowerCase().includes(search.toLowerCase()) ||
        m.kode.toLowerCase().includes(search.toLowerCase())
      const matchKategori = kategoriFilter === "all" || m.kategori === kategoriFilter
      return matchSearch && matchKategori
    })
  }, [medicines, search, kategoriFilter])

  const stats = useMemo(() => ({
    total: medicines.length,
    lowStock: medicines.filter((m) => m.stok <= m.stokMinimum).length,
    outOfStock: medicines.filter((m) => m.stok === 0).length,
    totalValue: medicines.reduce((sum, m) => sum + m.harga * m.stok, 0),
  }), [medicines])

  const generateKode = () => {
    const count = medicines.length + 1
    return `OBT-${count.toString().padStart(3, "0")}`
  }

  const handleAddMedicine = () => {
    const newMedicine: Obat = {
      id: `obat-${Date.now()}`,
      kode: formData.kode || generateKode(),
      nama: formData.nama,
      kategori: formData.kategori,
      satuan: formData.satuan,
      harga: formData.harga,
      stok: formData.stok,
      stokMinimum: formData.stokMinimum,
      kadaluarsa: formData.kadaluarsa ? new Date(formData.kadaluarsa) : undefined,
      deskripsi: formData.deskripsi || undefined,
      createdAt: new Date(),
    }
    setMedicines([newMedicine, ...medicines])
    setIsAddDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      nama: "",
      kode: "",
      kategori: "lainnya",
      satuan: "tablet",
      harga: 0,
      stok: 0,
      stokMinimum: 10,
      kadaluarsa: "",
      deskripsi: "",
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getStockStatus = (obat: Obat) => {
    if (obat.stok === 0) {
      return <Badge variant="destructive">Habis</Badge>
    }
    if (obat.stok <= obat.stokMinimum) {
      return <Badge className="bg-amber-500 hover:bg-amber-600">Hampir Habis</Badge>
    }
    return <Badge className="bg-emerald-500 hover:bg-emerald-600">Tersedia</Badge>
  }

  const getKategoriBadge = (kategori: KategoriObat) => {
    const label = kategoriOptions.find((k) => k.value === kategori)?.label || kategori
    return <Badge variant="outline">{label}</Badge>
  }

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Obat</h1>
            <p className="text-muted-foreground">
              Kelola stok dan data obat farmasi
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Tambah Obat
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Tambah Obat Baru</DialogTitle>
                <DialogDescription>
                  Isi data obat dengan lengkap
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="kode">Kode Obat</FieldLabel>
                    <Input
                      id="kode"
                      value={formData.kode}
                      onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                      placeholder={generateKode()}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="nama">Nama Obat *</FieldLabel>
                    <Input
                      id="nama"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      placeholder="Nama obat"
                    />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="kategori">Kategori *</FieldLabel>
                    <Select
                      value={formData.kategori}
                      onValueChange={(val) => setFormData({ ...formData, kategori: val as KategoriObat })}
                    >
                      <SelectTrigger id="kategori">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {kategoriOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="satuan">Satuan *</FieldLabel>
                    <Select
                      value={formData.satuan}
                      onValueChange={(val) => setFormData({ ...formData, satuan: val as SatuanObat })}
                    >
                      <SelectTrigger id="satuan">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {satuanOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor="harga">Harga *</FieldLabel>
                    <Input
                      id="harga"
                      type="number"
                      min={0}
                      value={formData.harga}
                      onChange={(e) => setFormData({ ...formData, harga: parseInt(e.target.value) || 0 })}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="stok">Stok Awal *</FieldLabel>
                    <Input
                      id="stok"
                      type="number"
                      min={0}
                      value={formData.stok}
                      onChange={(e) => setFormData({ ...formData, stok: parseInt(e.target.value) || 0 })}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="stokMinimum">Stok Minimum</FieldLabel>
                    <Input
                      id="stokMinimum"
                      type="number"
                      min={0}
                      value={formData.stokMinimum}
                      onChange={(e) => setFormData({ ...formData, stokMinimum: parseInt(e.target.value) || 0 })}
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="kadaluarsa">Tanggal Kadaluarsa</FieldLabel>
                  <Input
                    id="kadaluarsa"
                    type="date"
                    value={formData.kadaluarsa}
                    onChange={(e) => setFormData({ ...formData, kadaluarsa: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="deskripsi">Deskripsi</FieldLabel>
                  <Textarea
                    id="deskripsi"
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    placeholder="Deskripsi obat"
                    rows={2}
                  />
                </Field>
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button onClick={handleAddMedicine} disabled={!formData.nama}>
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
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Jenis Obat</CardTitle>
              <Pill className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Stok Hampir Habis</CardTitle>
              <AlertTriangle className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.lowStock}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Stok Habis</CardTitle>
              <TrendingDown className="size-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.outOfStock}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Nilai Stok</CardTitle>
              <Package className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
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
                  placeholder="Cari nama atau kode obat..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={kategoriFilter} onValueChange={setKategoriFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {kategoriOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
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
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Obat</TableHead>
                  <TableHead className="hidden md:table-cell">Kategori</TableHead>
                  <TableHead className="hidden lg:table-cell">Harga</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead className="hidden md:table-cell">Kadaluarsa</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMedicines.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Tidak ada data obat
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMedicines.map((obat) => (
                    <TableRow key={obat.id}>
                      <TableCell className="font-mono text-sm">{obat.kode}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{obat.nama}</div>
                          {obat.deskripsi && (
                            <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {obat.deskripsi}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{getKategoriBadge(obat.kategori)}</TableCell>
                      <TableCell className="hidden lg:table-cell">{formatCurrency(obat.harga)}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {obat.stok} {obat.satuan}
                          </div>
                          <Progress
                            value={Math.min((obat.stok / (obat.stokMinimum * 5)) * 100, 100)}
                            className="h-1.5 w-16"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {obat.kadaluarsa
                          ? format(obat.kadaluarsa, "dd/MM/yyyy", { locale: id })
                          : "-"}
                      </TableCell>
                      <TableCell>{getStockStatus(obat)}</TableCell>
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
