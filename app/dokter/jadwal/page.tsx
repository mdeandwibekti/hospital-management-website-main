"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockJadwalDokter } from "@/lib/mock-data"
import type { JadwalDokter, HariKerja } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar, Clock, Users, Plus, Pencil, CheckCircle, XCircle } from "lucide-react"

const HARI_LIST: { value: HariKerja; label: string }[] = [
  { value: "senin", label: "Senin" },
  { value: "selasa", label: "Selasa" },
  { value: "rabu", label: "Rabu" },
  { value: "kamis", label: "Kamis" },
  { value: "jumat", label: "Jumat" },
  { value: "sabtu", label: "Sabtu" },
  { value: "minggu", label: "Minggu" },
]

const HARI_ORDER: Record<HariKerja, number> = {
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  sabtu: 6,
  minggu: 7,
}

export default function DokterJadwalPage() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  const [jadwalList, setJadwalList] = useState<JadwalDokter[]>(
    mockJadwalDokter.filter((j) => j.dokterId === dokterId)
  )
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingJadwal, setEditingJadwal] = useState<JadwalDokter | null>(null)
  const [form, setForm] = useState({ hari: "senin" as HariKerja, waktuMulai: "08:00", waktuSelesai: "12:00", kuota: 20, aktif: true })

  const sortedJadwal = [...jadwalList].sort((a, b) => HARI_ORDER[a.hari] - HARI_ORDER[b.hari])
  const jadwalAktif = jadwalList.filter((j) => j.aktif)
  const totalKuota = jadwalAktif.reduce((sum, j) => sum + j.kuota, 0)

  const openAdd = () => {
    setEditingJadwal(null)
    setForm({ hari: "senin", waktuMulai: "08:00", waktuSelesai: "12:00", kuota: 20, aktif: true })
    setIsDialogOpen(true)
  }

  const openEdit = (jadwal: JadwalDokter) => {
    setEditingJadwal(jadwal)
    setForm({ hari: jadwal.hari, waktuMulai: jadwal.waktuMulai, waktuSelesai: jadwal.waktuSelesai, kuota: jadwal.kuota, aktif: jadwal.aktif })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (editingJadwal) {
      setJadwalList((prev) => prev.map((j) => j.id === editingJadwal.id ? { ...j, ...form } : j))
    } else {
      const newJadwal: JadwalDokter = {
        id: `jd-${Date.now()}`,
        dokterId,
        ...form,
      }
      setJadwalList((prev) => [...prev, newJadwal])
    }
    setIsDialogOpen(false)
  }

  const toggleAktif = (id: string) => {
    setJadwalList((prev) => prev.map((j) => j.id === id ? { ...j, aktif: !j.aktif } : j))
  }

  const getHariLabel = (hari: HariKerja) => HARI_LIST.find((h) => h.value === hari)?.label || hari

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Jadwal Praktik Saya</h1>
            <p className="text-muted-foreground">Kelola jadwal praktik dan kuota pasien Anda</p>
          </div>
          <Button onClick={openAdd}>
            <Plus className="mr-2 size-4" />
            Tambah Jadwal
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Jadwal</CardTitle>
              <Calendar className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jadwalList.length}</div>
              <p className="text-xs text-muted-foreground">{jadwalAktif.length} aktif</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Kuota</CardTitle>
              <Users className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalKuota}</div>
              <p className="text-xs text-muted-foreground">pasien per minggu</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Hari Praktik</CardTitle>
              <Clock className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jadwalAktif.length}</div>
              <p className="text-xs text-muted-foreground">hari per minggu</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Schedule View */}
        <Card>
          <CardHeader>
            <CardTitle>Jadwal Mingguan</CardTitle>
            <CardDescription>Klik pensil untuk mengubah jadwal, atau toggle untuk mengaktifkan/nonaktifkan</CardDescription>
          </CardHeader>
          <CardContent>
            {sortedJadwal.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-muted-foreground">
                Belum ada jadwal. Klik "Tambah Jadwal" untuk menambahkan.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedJadwal.map((jadwal) => (
                  <div
                    key={jadwal.id}
                    className={`flex items-center gap-4 rounded-lg border p-4 transition-opacity ${!jadwal.aktif ? "opacity-50" : ""}`}
                  >
                    <div className="flex size-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Calendar className="size-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{getHariLabel(jadwal.hari)}</span>
                        {jadwal.aktif ? (
                          <Badge className="bg-emerald-500 hover:bg-emerald-600">Aktif</Badge>
                        ) : (
                          <Badge variant="secondary">Nonaktif</Badge>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {jadwal.waktuMulai} – {jadwal.waktuSelesai}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="size-3" />
                          Kuota {jadwal.kuota} pasien
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={jadwal.aktif}
                        onCheckedChange={() => toggleAktif(jadwal.id)}
                      />
                      <Button variant="ghost" size="icon" onClick={() => openEdit(jadwal)}>
                        <Pencil className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingJadwal ? "Edit Jadwal" : "Tambah Jadwal Baru"}</DialogTitle>
              <DialogDescription>Atur hari, waktu, dan kuota pasien untuk jadwal praktik Anda.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Hari</Label>
                <Select value={form.hari} onValueChange={(v) => setForm((f) => ({ ...f, hari: v as HariKerja }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HARI_LIST.map((h) => (
                      <SelectItem key={h.value} value={h.value}>{h.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Waktu Mulai</Label>
                  <Input type="time" value={form.waktuMulai} onChange={(e) => setForm((f) => ({ ...f, waktuMulai: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Waktu Selesai</Label>
                  <Input type="time" value={form.waktuSelesai} onChange={(e) => setForm((f) => ({ ...f, waktuSelesai: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Kuota Pasien</Label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={form.kuota}
                  onChange={(e) => setForm((f) => ({ ...f, kuota: parseInt(e.target.value) || 1 }))}
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="aktif-switch"
                  checked={form.aktif}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, aktif: v }))}
                />
                <Label htmlFor="aktif-switch">Jadwal Aktif</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Batal</Button>
              </DialogClose>
              <Button onClick={handleSave}>Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}