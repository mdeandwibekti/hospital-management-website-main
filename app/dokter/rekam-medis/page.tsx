"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockRekamMedis, mockPasien, mockObat, getPasienById, getObatById } from "@/lib/mock-data"
import type { RekamMedis, ResepObat } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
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
import {
  Search,
  Plus,
  FileText,
  Calendar,
  Thermometer,
  Heart,
  Scale,
  Ruler,
  Activity,
  Pill,
  Eye,
} from "lucide-react"
import { format, differenceInYears } from "date-fns"
import { id } from "date-fns/locale"

export default function DokterRekamMedisPage() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  const [rekamMedisList, setRekamMedisList] = useState<RekamMedis[]>(
    mockRekamMedis.filter((rm) => rm.dokterId === dokterId)
  )
  const [search, setSearch] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedRekamMedis, setSelectedRekamMedis] = useState<RekamMedis | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    pasienId: "",
    keluhan: "",
    diagnosis: "",
    tindakan: "",
    tekananDarah: "",
    suhuBadan: "",
    beratBadan: "",
    tinggiBadan: "",
    denyutNadi: "",
    catatan: "",
    resep: [] as { obatId: string; jumlah: number; aturanPakai: string }[],
  })

  const [tempResep, setTempResep] = useState({ obatId: "", jumlah: 1, aturanPakai: "" })

  const filteredRekamMedis = useMemo(() => {
    return rekamMedisList
      .filter((rm) => {
        const pasien = getPasienById(rm.pasienId)
        return (
          pasien?.nama.toLowerCase().includes(search.toLowerCase()) ||
          rm.diagnosis.toLowerCase().includes(search.toLowerCase()) ||
          rm.keluhan.toLowerCase().includes(search.toLowerCase())
        )
      })
      .sort((a, b) => b.tanggal.getTime() - a.tanggal.getTime())
  }, [rekamMedisList, search])

  const handleAddRekamMedis = () => {
    const newRekamMedis: RekamMedis = {
      id: `rm-${Date.now()}`,
      pasienId: formData.pasienId,
      dokterId: dokterId,
      tanggal: new Date(),
      keluhan: formData.keluhan,
      diagnosis: formData.diagnosis,
      tindakan: formData.tindakan || undefined,
      tekananDarah: formData.tekananDarah || undefined,
      suhuBadan: formData.suhuBadan ? parseFloat(formData.suhuBadan) : undefined,
      beratBadan: formData.beratBadan ? parseFloat(formData.beratBadan) : undefined,
      tinggiBadan: formData.tinggiBadan ? parseFloat(formData.tinggiBadan) : undefined,
      denyutNadi: formData.denyutNadi ? parseInt(formData.denyutNadi) : undefined,
      catatan: formData.catatan || undefined,
      resep: formData.resep.length > 0 ? formData.resep : undefined,
      createdAt: new Date(),
    }
    setRekamMedisList([newRekamMedis, ...rekamMedisList])
    setIsAddDialogOpen(false)
    resetForm()
  }

  const addResepItem = () => {
    if (tempResep.obatId && tempResep.jumlah > 0 && tempResep.aturanPakai) {
      setFormData({
        ...formData,
        resep: [...formData.resep, { ...tempResep }],
      })
      setTempResep({ obatId: "", jumlah: 1, aturanPakai: "" })
    }
  }

  const removeResepItem = (index: number) => {
    setFormData({
      ...formData,
      resep: formData.resep.filter((_, i) => i !== index),
    })
  }

  const resetForm = () => {
    setFormData({
      pasienId: "",
      keluhan: "",
      diagnosis: "",
      tindakan: "",
      tekananDarah: "",
      suhuBadan: "",
      beratBadan: "",
      tinggiBadan: "",
      denyutNadi: "",
      catatan: "",
      resep: [],
    })
    setTempResep({ obatId: "", jumlah: 1, aturanPakai: "" })
  }

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Rekam Medis</h1>
            <p className="text-muted-foreground">
              Kelola catatan medis pasien Anda
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" />
                Buat Rekam Medis
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Buat Rekam Medis Baru</DialogTitle>
                <DialogDescription>
                  Catat hasil pemeriksaan pasien
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="space-y-4">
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
                      <FieldLabel htmlFor="keluhan">Keluhan *</FieldLabel>
                      <Textarea
                        id="keluhan"
                        value={formData.keluhan}
                        onChange={(e) => setFormData({ ...formData, keluhan: e.target.value })}
                        placeholder="Keluhan pasien"
                        rows={2}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="diagnosis">Diagnosis *</FieldLabel>
                      <Textarea
                        id="diagnosis"
                        value={formData.diagnosis}
                        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                        placeholder="Hasil diagnosis"
                        rows={2}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="tindakan">Tindakan</FieldLabel>
                      <Textarea
                        id="tindakan"
                        value={formData.tindakan}
                        onChange={(e) => setFormData({ ...formData, tindakan: e.target.value })}
                        placeholder="Tindakan yang dilakukan"
                        rows={2}
                      />
                    </Field>
                  </FieldGroup>

                  {/* Vital Signs */}
                  <div className="rounded-lg border p-4">
                    <h4 className="font-medium mb-3">Tanda Vital</h4>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field>
                        <FieldLabel htmlFor="tekananDarah">Tekanan Darah</FieldLabel>
                        <Input
                          id="tekananDarah"
                          value={formData.tekananDarah}
                          onChange={(e) => setFormData({ ...formData, tekananDarah: e.target.value })}
                          placeholder="120/80"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="suhuBadan">Suhu (C)</FieldLabel>
                        <Input
                          id="suhuBadan"
                          type="number"
                          step="0.1"
                          value={formData.suhuBadan}
                          onChange={(e) => setFormData({ ...formData, suhuBadan: e.target.value })}
                          placeholder="36.5"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="denyutNadi">Nadi (x/mnt)</FieldLabel>
                        <Input
                          id="denyutNadi"
                          type="number"
                          value={formData.denyutNadi}
                          onChange={(e) => setFormData({ ...formData, denyutNadi: e.target.value })}
                          placeholder="80"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="beratBadan">Berat (kg)</FieldLabel>
                        <Input
                          id="beratBadan"
                          type="number"
                          step="0.1"
                          value={formData.beratBadan}
                          onChange={(e) => setFormData({ ...formData, beratBadan: e.target.value })}
                          placeholder="70"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="tinggiBadan">Tinggi (cm)</FieldLabel>
                        <Input
                          id="tinggiBadan"
                          type="number"
                          value={formData.tinggiBadan}
                          onChange={(e) => setFormData({ ...formData, tinggiBadan: e.target.value })}
                          placeholder="170"
                        />
                      </Field>
                    </div>
                  </div>

                  {/* Resep Obat */}
                  <div className="rounded-lg border p-4">
                    <h4 className="font-medium mb-3">Resep Obat</h4>
                    <div className="space-y-3">
                      <div className="grid gap-2 sm:grid-cols-4">
                        <Select
                          value={tempResep.obatId}
                          onValueChange={(val) => setTempResep({ ...tempResep, obatId: val })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih obat" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {mockObat.map((o) => (
                                <SelectItem key={o.id} value={o.id}>
                                  {o.nama}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <Input
                          type="number"
                          min={1}
                          value={tempResep.jumlah}
                          onChange={(e) => setTempResep({ ...tempResep, jumlah: parseInt(e.target.value) || 1 })}
                          placeholder="Jumlah"
                        />
                        <Input
                          value={tempResep.aturanPakai}
                          onChange={(e) => setTempResep({ ...tempResep, aturanPakai: e.target.value })}
                          placeholder="Aturan pakai"
                        />
                        <Button type="button" onClick={addResepItem}>
                          Tambah
                        </Button>
                      </div>
                      {formData.resep.length > 0 && (
                        <div className="space-y-2">
                          {formData.resep.map((r, i) => {
                            const obat = getObatById(r.obatId)
                            return (
                              <div key={i} className="flex items-center justify-between rounded bg-muted p-2 text-sm">
                                <span>
                                  {obat?.nama} - {r.jumlah} {obat?.satuan} - {r.aturanPakai}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeResepItem(i)}
                                >
                                  Hapus
                                </Button>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="catatan">Catatan Tambahan</FieldLabel>
                    <Textarea
                      id="catatan"
                      value={formData.catatan}
                      onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                      placeholder="Catatan tambahan"
                      rows={2}
                    />
                  </Field>
                </div>
              </ScrollArea>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button
                  onClick={handleAddRekamMedis}
                  disabled={!formData.pasienId || !formData.keluhan || !formData.diagnosis}
                >
                  Simpan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari nama pasien atau diagnosis..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        {/* Records List */}
        <div className="grid gap-4">
          {filteredRekamMedis.length === 0 ? (
            <Card>
              <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
                Tidak ada rekam medis ditemukan
              </CardContent>
            </Card>
          ) : (
            filteredRekamMedis.map((rm) => {
              const pasien = getPasienById(rm.pasienId)
              return (
                <Card key={rm.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="size-12">
                          <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{pasien?.nama}</span>
                            <Badge variant="outline">{pasien?.noRM}</Badge>
                          </div>
                          <p className="text-sm font-medium text-primary mt-1">{rm.diagnosis}</p>
                          <p className="text-sm text-muted-foreground">{rm.keluhan}</p>
                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3" />
                              {format(rm.tanggal, "dd MMM yyyy", { locale: id })}
                            </span>
                            {rm.resep && rm.resep.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Pill className="size-3" />
                                {rm.resep.length} obat
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedRekamMedis(rm)
                          setIsDetailOpen(true)
                        }}
                      >
                        <Eye className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Detail Rekam Medis</DialogTitle>
              <DialogDescription>
                {selectedRekamMedis && format(selectedRekamMedis.tanggal, "EEEE, dd MMMM yyyy", { locale: id })}
              </DialogDescription>
            </DialogHeader>
            {selectedRekamMedis && (() => {
              const pasien = getPasienById(selectedRekamMedis.pasienId)
              return (
                <ScrollArea className="max-h-[60vh]">
                  <div className="space-y-4">
                    {/* Patient Info */}
                    <div className="flex items-center gap-4">
                      <Avatar className="size-12">
                        <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{pasien?.nama}</h3>
                        <p className="text-sm text-muted-foreground">{pasien?.noRM}</p>
                      </div>
                    </div>

                    {/* Vital Signs */}
                    {(selectedRekamMedis.tekananDarah || selectedRekamMedis.suhuBadan || selectedRekamMedis.denyutNadi) && (
                      <div className="grid grid-cols-3 gap-2">
                        {selectedRekamMedis.tekananDarah && (
                          <div className="rounded-lg bg-muted p-3 text-center">
                            <Activity className="mx-auto size-4 text-muted-foreground" />
                            <p className="mt-1 text-sm font-medium">{selectedRekamMedis.tekananDarah}</p>
                            <p className="text-xs text-muted-foreground">mmHg</p>
                          </div>
                        )}
                        {selectedRekamMedis.suhuBadan && (
                          <div className="rounded-lg bg-muted p-3 text-center">
                            <Thermometer className="mx-auto size-4 text-muted-foreground" />
                            <p className="mt-1 text-sm font-medium">{selectedRekamMedis.suhuBadan}°C</p>
                            <p className="text-xs text-muted-foreground">Suhu</p>
                          </div>
                        )}
                        {selectedRekamMedis.denyutNadi && (
                          <div className="rounded-lg bg-muted p-3 text-center">
                            <Heart className="mx-auto size-4 text-muted-foreground" />
                            <p className="mt-1 text-sm font-medium">{selectedRekamMedis.denyutNadi}</p>
                            <p className="text-xs text-muted-foreground">x/mnt</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Details */}
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Keluhan</p>
                        <p className="text-sm">{selectedRekamMedis.keluhan}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Diagnosis</p>
                        <p className="text-sm font-medium">{selectedRekamMedis.diagnosis}</p>
                      </div>
                      {selectedRekamMedis.tindakan && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Tindakan</p>
                          <p className="text-sm">{selectedRekamMedis.tindakan}</p>
                        </div>
                      )}
                    </div>

                    {/* Resep */}
                    {selectedRekamMedis.resep && selectedRekamMedis.resep.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Resep Obat</p>
                        <div className="space-y-2">
                          {selectedRekamMedis.resep.map((r, i) => {
                            const obat = getObatById(r.obatId)
                            return (
                              <div key={i} className="flex items-center gap-2 rounded bg-muted p-2 text-sm">
                                <Pill className="size-4 text-muted-foreground" />
                                <div>
                                  <span className="font-medium">{obat?.nama}</span>
                                  <span className="text-muted-foreground"> - {r.jumlah} {obat?.satuan}</span>
                                  <p className="text-xs text-muted-foreground">{r.aturanPakai}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {selectedRekamMedis.catatan && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">Catatan</p>
                        <p className="text-sm">{selectedRekamMedis.catatan}</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )
            })()}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
