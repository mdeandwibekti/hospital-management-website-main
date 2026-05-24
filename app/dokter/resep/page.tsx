"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockObat, mockPasien, mockRekamMedis, getPasienById, getObatById } from "@/lib/mock-data"
import type { ResepObat } from "@/lib/types"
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
import { Pill, Plus, Trash2, Search, Printer, User } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

interface ResepDraft {
  id: string
  pasienId: string
  tanggal: Date
  items: ResepObat[]
  catatan: string
}

export default function DokterResepPage() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  // Build resep history from rekam medis
  const resepHistory: ResepDraft[] = useMemo(() => {
    return mockRekamMedis
      .filter((rm) => rm.dokterId === dokterId && rm.resep && rm.resep.length > 0)
      .map((rm) => ({
        id: rm.id,
        pasienId: rm.pasienId,
        tanggal: rm.tanggal,
        items: rm.resep || [],
        catatan: rm.catatan || "",
      }))
  }, [dokterId])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedPasienId, setSelectedPasienId] = useState("")
  const [resepItems, setResepItems] = useState<ResepObat[]>([])
  const [catatan, setCatatan] = useState("")
  const [selectedObatId, setSelectedObatId] = useState("")
  const [jumlah, setJumlah] = useState(1)
  const [aturanPakai, setAturanPakai] = useState("")
  const [search, setSearch] = useState("")
  const [createdResep, setCreatedResep] = useState<ResepDraft[]>([])
  const [printTarget, setPrintTarget] = useState<ResepDraft | null>(null)

  const allResep = [...resepHistory, ...createdResep]
  const filteredResep = allResep.filter((r) => {
    const pasien = getPasienById(r.pasienId)
    return !search || pasien?.nama.toLowerCase().includes(search.toLowerCase())
  })

  const addItem = () => {
    if (!selectedObatId || jumlah < 1 || !aturanPakai) return
    setResepItems((prev) => {
      const existing = prev.find((i) => i.obatId === selectedObatId)
      if (existing) {
        return prev.map((i) => i.obatId === selectedObatId ? { ...i, jumlah: i.jumlah + jumlah, aturanPakai } : i)
      }
      return [...prev, { obatId: selectedObatId, jumlah, aturanPakai }]
    })
    setSelectedObatId("")
    setJumlah(1)
    setAturanPakai("")
  }

  const removeItem = (obatId: string) => setResepItems((prev) => prev.filter((i) => i.obatId !== obatId))

  const handleSave = () => {
    if (!selectedPasienId || resepItems.length === 0) return
    const newResep: ResepDraft = {
      id: `resep-${Date.now()}`,
      pasienId: selectedPasienId,
      tanggal: new Date(),
      items: resepItems,
      catatan,
    }
    setCreatedResep((prev) => [newResep, ...prev])
    setIsDialogOpen(false)
    setResepItems([])
    setCatatan("")
    setSelectedPasienId("")
  }

  const totalHarga = (items: ResepObat[]) =>
    items.reduce((sum, item) => {
      const obat = getObatById(item.obatId)
      return sum + (obat?.harga || 0) * item.jumlah
    }, 0)

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Resep Obat</h1>
            <p className="text-muted-foreground">Buat dan kelola resep obat untuk pasien</p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 size-4" />
            Buat Resep
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama pasien..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Resep List */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Resep</CardTitle>
            <CardDescription>Semua resep yang pernah dibuat</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredResep.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">Belum ada resep</p>
            ) : (
              filteredResep.map((resep) => {
                const pasien = getPasienById(resep.pasienId)
                return (
                  <div key={resep.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                          <User className="size-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-semibold">{pasien?.nama}</div>
                          <div className="text-xs text-muted-foreground">
                            {format(resep.tanggal, "dd MMM yyyy", { locale: id })} · {pasien?.noRM}
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setPrintTarget(resep)}>
                        <Printer className="mr-1 size-3" />
                        Cetak
                      </Button>
                    </div>
                    <div className="space-y-1.5">
                      {resep.items.map((item) => {
                        const obat = getObatById(item.obatId)
                        return (
                          <div key={item.obatId} className="flex items-center justify-between text-sm rounded-md bg-muted/40 px-3 py-2">
                            <div>
                              <span className="font-medium">{obat?.nama}</span>
                              <span className="ml-2 text-muted-foreground">({item.jumlah} {obat?.satuan})</span>
                            </div>
                            <span className="text-muted-foreground text-xs">{item.aturanPakai}</span>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{resep.items.length} jenis obat</span>
                      <span className="font-medium">Est. Rp {totalHarga(resep.items).toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Create Resep Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Buat Resep Baru</DialogTitle>
              <DialogDescription>Pilih pasien dan tambahkan obat ke dalam resep</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Pilih Pasien */}
              <div className="space-y-2">
                <Label>Pasien</Label>
                <Select value={selectedPasienId} onValueChange={setSelectedPasienId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pasien..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockPasien.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.nama} ({p.noRM})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tambah Obat */}
              <div className="rounded-lg border p-4 space-y-3">
                <div className="font-medium text-sm">Tambah Obat</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Nama Obat</Label>
                    <Select value={selectedObatId} onValueChange={setSelectedObatId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih obat..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockObat.map((o) => (
                          <SelectItem key={o.id} value={o.id}>{o.nama} (stok: {o.stok} {o.satuan})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Jumlah</Label>
                    <Input type="number" min={1} value={jumlah} onChange={(e) => setJumlah(parseInt(e.target.value) || 1)} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Aturan Pakai</Label>
                    <Input placeholder="contoh: 3x1 setelah makan" value={aturanPakai} onChange={(e) => setAturanPakai(e.target.value)} />
                  </div>
                </div>
                <Button variant="secondary" size="sm" onClick={addItem} disabled={!selectedObatId || !aturanPakai}>
                  <Plus className="mr-1 size-3" />
                  Tambah ke Resep
                </Button>
              </div>

              {/* Daftar Obat */}
              {resepItems.length > 0 && (
                <div className="space-y-2">
                  <div className="font-medium text-sm">Daftar Obat dalam Resep</div>
                  {resepItems.map((item) => {
                    const obat = getObatById(item.obatId)
                    return (
                      <div key={item.obatId} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                        <div>
                          <span className="font-medium">{obat?.nama}</span>
                          <span className="ml-2 text-muted-foreground">{item.jumlah} {obat?.satuan} · {item.aturanPakai}</span>
                        </div>
                        <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => removeItem(item.obatId)}>
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Catatan */}
              <div className="space-y-2">
                <Label>Catatan Tambahan</Label>
                <Textarea placeholder="Instruksi khusus atau catatan untuk pasien..." value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Batal</Button>
              </DialogClose>
              <Button onClick={handleSave} disabled={!selectedPasienId || resepItems.length === 0}>Simpan Resep</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Print Dialog */}
        {printTarget && (
          <Dialog open={!!printTarget} onOpenChange={() => setPrintTarget(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Pill className="size-5" /> Resep Obat
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 rounded-lg border p-4 text-sm">
                <div className="border-b pb-3">
                  <div className="font-bold text-base">{user?.nama}</div>
                  <div className="text-muted-foreground">{user?.spesialisasi}</div>
                  <div className="text-muted-foreground text-xs mt-1">STR: {user?.nomorSTR}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Pasien</div>
                  <div className="font-medium">{getPasienById(printTarget.pasienId)?.nama}</div>
                  <div className="text-xs text-muted-foreground">{format(printTarget.tanggal, "dd MMMM yyyy", { locale: id })}</div>
                </div>
                <div className="space-y-2">
                  {printTarget.items.map((item, i) => {
                    const obat = getObatById(item.obatId)
                    return (
                      <div key={item.obatId} className="border-b pb-2 last:border-0">
                        <div className="font-medium">{i + 1}. {obat?.nama}</div>
                        <div className="text-muted-foreground">{item.jumlah} {obat?.satuan} — {item.aturanPakai}</div>
                      </div>
                    )
                  })}
                </div>
                {printTarget.catatan && (
                  <div className="rounded bg-muted p-2 text-xs">{printTarget.catatan}</div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={() => setPrintTarget(null)}>Tutup</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
  )
}