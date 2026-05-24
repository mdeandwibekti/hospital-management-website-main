"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockRawatInap, mockKamar, getPasienById, getKamarById } from "@/lib/mock-data"
import type { RawatInap } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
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
import { Search, BedDouble, Activity, Calendar, User, FileText, CheckCircle } from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { id } from "date-fns/locale"

export default function DokterRawatInapPage() {
  const { user } = useAuth()
  const dokterId = user?.id || "dokter-1"

  const [rawatInapList, setRawatInapList] = useState<RawatInap[]>(
    mockRawatInap.filter((ri) => ri.dokterId === dokterId)
  )
  const [search, setSearch] = useState("")
  const [selectedRI, setSelectedRI] = useState<RawatInap | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDischargeOpen, setIsDischargeOpen] = useState(false)
  const [catatanPulang, setCatatanPulang] = useState("")

  const filtered = useMemo(() => {
    return rawatInapList.filter((ri) => {
      const pasien = getPasienById(ri.pasienId)
      return (
        pasien?.nama.toLowerCase().includes(search.toLowerCase()) ||
        ri.diagnosis.toLowerCase().includes(search.toLowerCase())
      )
    })
  }, [rawatInapList, search])

  const aktif = filtered.filter((ri) => ri.status === "aktif")
  const selesai = filtered.filter((ri) => ri.status === "selesai")

  const handleDischarge = () => {
    if (!selectedRI) return
    setRawatInapList((prev) =>
      prev.map((ri) =>
        ri.id === selectedRI.id
          ? { ...ri, status: "selesai", tanggalKeluar: new Date(), catatan: catatanPulang || ri.catatan }
          : ri
      )
    )
    setIsDischargeOpen(false)
    setIsDetailOpen(false)
    setCatatanPulang("")
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "aktif": return <Badge className="bg-blue-500 hover:bg-blue-600">Aktif</Badge>
      case "selesai": return <Badge className="bg-emerald-500 hover:bg-emerald-600">Selesai</Badge>
      case "pindah_kamar": return <Badge variant="secondary">Pindah Kamar</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  const RawatInapCard = ({ ri }: { ri: RawatInap }) => {
    const pasien = getPasienById(ri.pasienId)
    const kamar = getKamarById(ri.kamarId)
    const hariDirawat = differenceInDays(ri.tanggalKeluar || new Date(), ri.tanggalMasuk)
    return (
      <div
        className="flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
        onClick={() => { setSelectedRI(ri); setIsDetailOpen(true) }}
      >
        <Avatar className="size-12">
          <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">{pasien?.nama}</span>
            {getStatusBadge(ri.status)}
          </div>
          <p className="text-sm text-muted-foreground">{ri.diagnosis}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BedDouble className="size-3" />
              Kamar {kamar?.nomorKamar} ({kamar?.kelas})
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="size-3" />
              Masuk: {format(ri.tanggalMasuk, "dd MMM yyyy", { locale: id })}
            </span>
            <span className="flex items-center gap-1">
              <Activity className="size-3" />
              {hariDirawat} hari dirawat
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <DashboardLayout requiredRole="dokter">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Pasien Rawat Inap</h1>
          <p className="text-muted-foreground">Pantau dan kelola pasien rawat inap Anda</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pasien</CardTitle>
              <BedDouble className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rawatInapList.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Sedang Dirawat</CardTitle>
              <Activity className="size-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">{rawatInapList.filter((r) => r.status === "aktif").length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Sudah Pulang</CardTitle>
              <CheckCircle className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-500">{rawatInapList.filter((r) => r.status === "selesai").length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama pasien atau diagnosis..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Active */}
        <Card>
          <CardHeader>
            <CardTitle>Sedang Dirawat ({aktif.length})</CardTitle>
            <CardDescription>Pasien yang saat ini dalam perawatan aktif</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {aktif.length === 0 ? (
              <p className="text-center py-6 text-muted-foreground">Tidak ada pasien rawat inap aktif</p>
            ) : (
              aktif.map((ri) => <RawatInapCard key={ri.id} ri={ri} />)
            )}
          </CardContent>
        </Card>

        {/* History */}
        {selesai.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Rawat Inap ({selesai.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selesai.map((ri) => <RawatInapCard key={ri.id} ri={ri} />)}
            </CardContent>
          </Card>
        )}

        {/* Detail Dialog */}
        {selectedRI && (
          <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Detail Rawat Inap</DialogTitle>
                <DialogDescription>Informasi lengkap pasien rawat inap</DialogDescription>
              </DialogHeader>
              {(() => {
                const pasien = getPasienById(selectedRI.pasienId)
                const kamar = getKamarById(selectedRI.kamarId)
                const hariDirawat = differenceInDays(selectedRI.tanggalKeluar || new Date(), selectedRI.tanggalMasuk)
                return (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="size-14">
                        <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-lg">{pasien?.nama}</div>
                        <div className="text-sm text-muted-foreground">{pasien?.noRM}</div>
                        {getStatusBadge(selectedRI.status)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-muted-foreground">Kamar</span><div className="font-medium">{kamar?.nomorKamar} – Kelas {kamar?.kelas}</div></div>
                      <div><span className="text-muted-foreground">Tanggal Masuk</span><div className="font-medium">{format(selectedRI.tanggalMasuk, "dd MMM yyyy", { locale: id })}</div></div>
                      <div><span className="text-muted-foreground">Lama Dirawat</span><div className="font-medium">{hariDirawat} hari</div></div>
                      {selectedRI.tanggalKeluar && <div><span className="text-muted-foreground">Tanggal Keluar</span><div className="font-medium">{format(selectedRI.tanggalKeluar, "dd MMM yyyy", { locale: id })}</div></div>}
                    </div>
                    <div><span className="text-sm text-muted-foreground">Diagnosis</span><div className="mt-1 font-medium">{selectedRI.diagnosis}</div></div>
                    {selectedRI.catatan && <div><span className="text-sm text-muted-foreground">Catatan</span><div className="mt-1 text-sm">{selectedRI.catatan}</div></div>}
                  </div>
                )
              })()}
              <DialogFooter className="gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Tutup</Button>
                </DialogClose>
                {selectedRI.status === "aktif" && (
                  <Button
                    className="bg-emerald-500 hover:bg-emerald-600"
                    onClick={() => { setIsDetailOpen(false); setIsDischargeOpen(true) }}
                  >
                    <CheckCircle className="mr-2 size-4" />
                    Izinkan Pulang
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Discharge Dialog */}
        {selectedRI && (
          <Dialog open={isDischargeOpen} onOpenChange={setIsDischargeOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Izinkan Pasien Pulang</DialogTitle>
                <DialogDescription>
                  Konfirmasi pemulangan {getPasienById(selectedRI.pasienId)?.nama}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <Label>Catatan Pulang (opsional)</Label>
                <Textarea
                  placeholder="Tuliskan instruksi atau catatan untuk pasien..."
                  value={catatanPulang}
                  onChange={(e) => setCatatanPulang(e.target.value)}
                  rows={4}
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDischargeOpen(false)}>Batal</Button>
                <Button className="bg-emerald-500 hover:bg-emerald-600" onClick={handleDischarge}>Konfirmasi Pulang</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
  )
}