"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockRawatInap, getPasienById } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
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
import { Heart, Thermometer, Activity, Plus, Clock, AlertTriangle, CheckCircle } from "lucide-react"
import { format, isToday } from "date-fns"
import { id } from "date-fns/locale"

interface VitalSignRecord {
  id: string
  pasienId: string
  rawatInapId: string
  perawatId: string
  tanggal: Date
  tekananDarah: string
  nadiPerMenit: number
  suhuCelsius: number
  pernapasanPerMenit: number
  spo2: number
  catatan?: string
}

// Mock initial vital sign data
const initialVitalSigns: VitalSignRecord[] = [
  {
    id: "vs-1",
    pasienId: "pasien-2",
    rawatInapId: "ri-1",
    perawatId: "perawat-1",
    tanggal: new Date(),
    tekananDarah: "120/80",
    nadiPerMenit: 82,
    suhuCelsius: 37.5,
    pernapasanPerMenit: 18,
    spo2: 98,
    catatan: "Pasien tampak lebih segar",
  },
  {
    id: "vs-2",
    pasienId: "pasien-5",
    rawatInapId: "ri-2",
    perawatId: "perawat-1",
    tanggal: new Date(Date.now() - 3600000 * 2),
    tekananDarah: "110/70",
    nadiPerMenit: 76,
    suhuCelsius: 36.8,
    pernapasanPerMenit: 16,
    spo2: 99,
  },
]

const getStatusVital = (vs: VitalSignRecord) => {
  const warnings: string[] = []
  const [sistolik, diastolik] = vs.tekananDarah.split("/").map(Number)
  if (sistolik > 140 || diastolik > 90) warnings.push("Hipertensi")
  if (sistolik < 90 || diastolik < 60) warnings.push("Hipotensi")
  if (vs.nadiPerMenit > 100) warnings.push("Takikardia")
  if (vs.nadiPerMenit < 60) warnings.push("Bradikardia")
  if (vs.suhuCelsius > 37.5) warnings.push("Demam")
  if (vs.suhuCelsius < 36.0) warnings.push("Hipotermia")
  if (vs.spo2 < 95) warnings.push("SpO2 rendah")
  return warnings
}

export default function PerawatVitalSignPage() {
  const { user } = useAuth()
  const perawatId = user?.id || "perawat-1"

  const [vitalSigns, setVitalSigns] = useState<VitalSignRecord[]>(initialVitalSigns)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [form, setForm] = useState({
    rawatInapId: "",
    tekananDarah: "",
    nadiPerMenit: 80,
    suhuCelsius: 36.5,
    pernapasanPerMenit: 18,
    spo2: 98,
    catatan: "",
  })

  const rawatInapAktif = mockRawatInap.filter((ri) => ri.status === "aktif")

  const vitalHariIni = vitalSigns.filter((v) => isToday(v.tanggal))
  const vsWithWarnings = vitalSigns.filter((v) => getStatusVital(v).length > 0)

  const handleSave = () => {
    const ri = mockRawatInap.find((r) => r.id === form.rawatInapId)
    if (!ri || !form.tekananDarah) return
    const newVS: VitalSignRecord = {
      id: `vs-${Date.now()}`,
      pasienId: ri.pasienId,
      rawatInapId: form.rawatInapId,
      perawatId,
      tanggal: new Date(),
      tekananDarah: form.tekananDarah,
      nadiPerMenit: form.nadiPerMenit,
      suhuCelsius: form.suhuCelsius,
      pernapasanPerMenit: form.pernapasanPerMenit,
      spo2: form.spo2,
      catatan: form.catatan || undefined,
    }
    setVitalSigns((prev) => [newVS, ...prev])
    setIsDialogOpen(false)
    setForm({ rawatInapId: "", tekananDarah: "", nadiPerMenit: 80, suhuCelsius: 36.5, pernapasanPerMenit: 18, spo2: 98, catatan: "" })
  }

  return (
    <DashboardLayout requiredRole="perawat">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Vital Sign</h1>
            <p className="text-muted-foreground">Catat dan pantau tanda-tanda vital pasien rawat inap</p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 size-4" />
            Catat Vital Sign
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pencatatan</CardTitle>
              <Activity className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vitalSigns.length}</div>
              <p className="text-xs text-muted-foreground">{vitalHariIni.length} hari ini</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Perlu Perhatian</CardTitle>
              <AlertTriangle className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${vsWithWarnings.length > 0 ? "text-amber-500" : ""}`}>{vsWithWarnings.length}</div>
              <p className="text-xs text-muted-foreground">indikator abnormal</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pasien Dipantau</CardTitle>
              <Heart className="size-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rawatInapAktif.length}</div>
              <p className="text-xs text-muted-foreground">rawat inap aktif</p>
            </CardContent>
          </Card>
        </div>

        {/* Warning Banner */}
        {vsWithWarnings.length > 0 && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="size-5" />
                <span className="font-medium">Perhatian: {vsWithWarnings.length} pasien memiliki indikator vital sign yang perlu diperhatikan</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Vital Sign Records */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Vital Sign</CardTitle>
            <CardDescription>Pencatatan tanda-tanda vital pasien</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {vitalSigns.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">Belum ada data vital sign. Klik "Catat Vital Sign" untuk memulai.</p>
            ) : (
              vitalSigns.map((vs) => {
                const pasien = getPasienById(vs.pasienId)
                const warnings = getStatusVital(vs)
                const isHariIni = isToday(vs.tanggal)
                return (
                  <div key={vs.id} className={`rounded-lg border p-4 ${warnings.length > 0 ? "border-amber-200 dark:border-amber-900" : ""}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-10"><AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback></Avatar>
                        <div>
                          <div className="font-semibold">{pasien?.nama}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="size-3" />
                            {format(vs.tanggal, "dd MMM yyyy, HH:mm", { locale: id })}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end">
                        {isHariIni && <Badge className="bg-emerald-500 hover:bg-emerald-600">Hari Ini</Badge>}
                        {warnings.length === 0 ? (
                          <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                            <CheckCircle className="mr-1 size-3" /> Normal
                          </Badge>
                        ) : (
                          warnings.map((w) => <Badge key={w} className="bg-amber-500 hover:bg-amber-600">{w}</Badge>)
                        )}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <div className="rounded-md bg-muted p-2 text-center">
                        <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                          <Activity className="size-3" /> TD
                        </div>
                        <div className="font-bold text-sm">{vs.tekananDarah}</div>
                        <div className="text-xs text-muted-foreground">mmHg</div>
                      </div>
                      <div className="rounded-md bg-muted p-2 text-center">
                        <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                          <Heart className="size-3" /> Nadi
                        </div>
                        <div className="font-bold text-sm">{vs.nadiPerMenit}</div>
                        <div className="text-xs text-muted-foreground">x/mnt</div>
                      </div>
                      <div className="rounded-md bg-muted p-2 text-center">
                        <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                          <Thermometer className="size-3" /> Suhu
                        </div>
                        <div className="font-bold text-sm">{vs.suhuCelsius}</div>
                        <div className="text-xs text-muted-foreground">°C</div>
                      </div>
                      <div className="rounded-md bg-muted p-2 text-center">
                        <div className="text-xs text-muted-foreground">RR</div>
                        <div className="font-bold text-sm">{vs.pernapasanPerMenit}</div>
                        <div className="text-xs text-muted-foreground">x/mnt</div>
                      </div>
                      <div className="rounded-md bg-muted p-2 text-center">
                        <div className="text-xs text-muted-foreground">SpO2</div>
                        <div className={`font-bold text-sm ${vs.spo2 < 95 ? "text-red-500" : ""}`}>{vs.spo2}%</div>
                        <div className="text-xs text-muted-foreground">oksigen</div>
                      </div>
                    </div>
                    {vs.catatan && <p className="mt-2 text-xs text-muted-foreground rounded bg-muted p-2">{vs.catatan}</p>}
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
              <DialogTitle>Catat Vital Sign</DialogTitle>
              <DialogDescription>Masukkan data tanda-tanda vital pasien</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Pasien</Label>
                <Select value={form.rawatInapId} onValueChange={(v) => setForm((f) => ({ ...f, rawatInapId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih pasien rawat inap..." /></SelectTrigger>
                  <SelectContent>
                    {rawatInapAktif.map((ri) => {
                      const pasien = getPasienById(ri.pasienId)
                      return <SelectItem key={ri.id} value={ri.id}>{pasien?.nama}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tekanan Darah (mmHg)</Label>
                  <Input placeholder="120/80" value={form.tekananDarah} onChange={(e) => setForm((f) => ({ ...f, tekananDarah: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Nadi (x/mnt)</Label>
                  <Input type="number" value={form.nadiPerMenit} onChange={(e) => setForm((f) => ({ ...f, nadiPerMenit: parseInt(e.target.value) || 0 }))} />
                </div>
                <div className="space-y-2">
                  <Label>Suhu (°C)</Label>
                  <Input type="number" step="0.1" value={form.suhuCelsius} onChange={(e) => setForm((f) => ({ ...f, suhuCelsius: parseFloat(e.target.value) || 0 }))} />
                </div>
                <div className="space-y-2">
                  <Label>Pernapasan (x/mnt)</Label>
                  <Input type="number" value={form.pernapasanPerMenit} onChange={(e) => setForm((f) => ({ ...f, pernapasanPerMenit: parseInt(e.target.value) || 0 }))} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>SpO2 (%)</Label>
                  <Input type="number" min={0} max={100} value={form.spo2} onChange={(e) => setForm((f) => ({ ...f, spo2: parseInt(e.target.value) || 0 }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Catatan (opsional)</Label>
                <Input placeholder="Kondisi umum pasien, keluhan, dll." value={form.catatan} onChange={(e) => setForm((f) => ({ ...f, catatan: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Batal</Button></DialogClose>
              <Button onClick={handleSave} disabled={!form.rawatInapId || !form.tekananDarah}>Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}