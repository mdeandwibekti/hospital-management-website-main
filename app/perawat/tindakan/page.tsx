"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockTindakanPerawat, mockRawatInap, getPasienById } from "@/lib/mock-data"
import type { TindakanPerawat } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Activity, Plus, Search, Clock, Calendar } from "lucide-react"
import { format, isToday } from "date-fns"
import { id } from "date-fns/locale"

const JENIS_TINDAKAN = [
  "Penggantian Infus",
  "Pengukuran Vital Sign",
  "Perawatan Luka",
  "Pemberian Obat",
  "Suntik / Injeksi",
  "Pengambilan Sampel Darah",
  "Pemasangan Kateter",
  "Nebulisasi",
  "Fisioterapi",
  "Lainnya",
]

export default function PerawatTindakanPage() {
  const { user } = useAuth()
  const perawatId = user?.id || "perawat-1"

  const [tindakanList, setTindakanList] = useState<TindakanPerawat[]>(mockTindakanPerawat.filter((t) => t.perawatId === perawatId))
  const [search, setSearch] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [form, setForm] = useState({ rawatInapId: "", jenisTindakan: "", deskripsi: "" })

  const rawatInapAktif = mockRawatInap.filter((ri) => ri.status === "aktif")

  const filtered = useMemo(() => {
    return tindakanList.filter((t) => {
      if (!search) return true
      const ri = mockRawatInap.find((r) => r.id === t.rawatInapId)
      const pasien = ri ? getPasienById(ri.pasienId) : undefined
      return (
        pasien?.nama.toLowerCase().includes(search.toLowerCase()) ||
        t.jenisTindakan.toLowerCase().includes(search.toLowerCase())
      )
    })
  }, [tindakanList, search])

  const tindakanHariIni = tindakanList.filter((t) => isToday(t.tanggal))

  const handleSave = () => {
    if (!form.rawatInapId || !form.jenisTindakan || !form.deskripsi) return
    const newTindakan: TindakanPerawat = {
      id: `tp-${Date.now()}`,
      rawatInapId: form.rawatInapId,
      perawatId,
      tanggal: new Date(),
      jenisTindakan: form.jenisTindakan,
      deskripsi: form.deskripsi,
      createdAt: new Date(),
    }
    setTindakanList((prev) => [newTindakan, ...prev])
    setIsDialogOpen(false)
    setForm({ rawatInapId: "", jenisTindakan: "", deskripsi: "" })
  }

  return (
    <DashboardLayout requiredRole="perawat">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Tindakan Perawatan</h1>
            <p className="text-muted-foreground">Catat dan kelola tindakan perawatan pasien</p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 size-4" />
            Catat Tindakan
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tindakan</CardTitle>
              <Activity className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tindakanList.length}</div>
              <p className="text-xs text-muted-foreground">semua waktu</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Hari Ini</CardTitle>
              <Calendar className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{tindakanHariIni.length}</div>
              <p className="text-xs text-muted-foreground">tindakan dicatat</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pasien Aktif</CardTitle>
              <Clock className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rawatInapAktif.length}</div>
              <p className="text-xs text-muted-foreground">sedang dirawat</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Cari nama pasien atau jenis tindakan..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Tindakan ({filtered.length})</CardTitle>
            <CardDescription>Semua tindakan yang telah dicatat</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">Belum ada tindakan yang dicatat</p>
            ) : (
              filtered.map((t) => {
                const ri = mockRawatInap.find((r) => r.id === t.rawatInapId)
                const pasien = ri ? getPasienById(ri.pasienId) : undefined
                const isHariIni = isToday(t.tanggal)
                return (
                  <div key={t.id} className="flex items-start gap-4 rounded-lg border p-4">
                    <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                      <Activity className="size-5 text-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{t.jenisTindakan}</span>
                        {isHariIni && <Badge className="bg-emerald-500 hover:bg-emerald-600 text-xs">Hari Ini</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{t.deskripsi}</p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{pasien?.nama || "Pasien tidak ditemukan"}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {format(t.tanggal, "dd MMM yyyy, HH:mm", { locale: id })}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Catat Tindakan Baru</DialogTitle>
              <DialogDescription>Pilih pasien, jenis tindakan, dan deskripsikan tindakan yang dilakukan</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Pasien Rawat Inap</Label>
                <Select value={form.rawatInapId} onValueChange={(v) => setForm((f) => ({ ...f, rawatInapId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pasien..." />
                  </SelectTrigger>
                  <SelectContent>
                    {rawatInapAktif.map((ri) => {
                      const pasien = getPasienById(ri.pasienId)
                      return (
                        <SelectItem key={ri.id} value={ri.id}>
                          {pasien?.nama} – {ri.diagnosis}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Jenis Tindakan</Label>
                <Select value={form.jenisTindakan} onValueChange={(v) => setForm((f) => ({ ...f, jenisTindakan: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis tindakan..." />
                  </SelectTrigger>
                  <SelectContent>
                    {JENIS_TINDAKAN.map((j) => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Deskripsi Tindakan</Label>
                <Textarea
                  placeholder="Deskripsikan tindakan yang dilakukan secara detail..."
                  value={form.deskripsi}
                  onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
              <Button onClick={handleSave} disabled={!form.rawatInapId || !form.jenisTindakan || !form.deskripsi}>
                Simpan Tindakan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}