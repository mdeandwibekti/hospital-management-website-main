"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { useAuth } from "@/lib/auth-context"
import { mockRawatInap, mockTindakanPerawat, mockJadwalPerawat, getPasienById, getKamarById, getUserById } from "@/lib/mock-data"
import type { RawatInap } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Search, BedDouble, Activity, Calendar, User, Stethoscope } from "lucide-react"
import { format, differenceInDays, isToday } from "date-fns"
import { id } from "date-fns/locale"

export default function PerawatRawatInapPage() {
  const { user } = useAuth()
  const perawatId = user?.id || "perawat-1"

  const jadwalHariIni = mockJadwalPerawat.filter((j) => j.perawatId === perawatId && isToday(j.tanggal))
  const kamarIds = jadwalHariIni.flatMap((j) => j.kamarIds)

  const [search, setSearch] = useState("")
  const [selectedRI, setSelectedRI] = useState<RawatInap | null>(null)
  const [filter, setFilter] = useState<"semua" | "kamar-saya">("kamar-saya")

  const rawatInapAktif = mockRawatInap.filter((ri) => ri.status === "aktif")

  const filtered = useMemo(() => {
    let list = filter === "kamar-saya" ? rawatInapAktif.filter((ri) => kamarIds.includes(ri.kamarId)) : rawatInapAktif
    if (search) {
      list = list.filter((ri) => {
        const pasien = getPasienById(ri.pasienId)
        return pasien?.nama.toLowerCase().includes(search.toLowerCase()) || ri.diagnosis.toLowerCase().includes(search.toLowerCase())
      })
    }
    return list
  }, [filter, search, kamarIds])

  const getTindakanForRI = (rawatInapId: string) =>
    mockTindakanPerawat.filter((t) => t.rawatInapId === rawatInapId)

  return (
    <DashboardLayout requiredRole="perawat">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Pasien Rawat Inap</h1>
          <p className="text-muted-foreground">Pantau kondisi pasien rawat inap</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Aktif</CardTitle>
              <BedDouble className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rawatInapAktif.length}</div>
              <p className="text-xs text-muted-foreground">pasien dirawat</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Di Kamar Saya</CardTitle>
              <Activity className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">
                {rawatInapAktif.filter((ri) => kamarIds.includes(ri.kamarId)).length}
              </div>
              <p className="text-xs text-muted-foreground">tanggung jawab saya</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Kamar Dijaga</CardTitle>
              <Calendar className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kamarIds.length}</div>
              <p className="text-xs text-muted-foreground">kamar hari ini</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Search */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Cari pasien atau diagnosis..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex gap-2">
            <Button variant={filter === "kamar-saya" ? "default" : "outline"} size="sm" onClick={() => setFilter("kamar-saya")}>
              Kamar Saya
            </Button>
            <Button variant={filter === "semua" ? "default" : "outline"} size="sm" onClick={() => setFilter("semua")}>
              Semua
            </Button>
          </div>
        </div>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Pasien Rawat Inap ({filtered.length})</CardTitle>
            <CardDescription>Klik pasien untuk melihat detail dan riwayat tindakan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                {filter === "kamar-saya" && kamarIds.length === 0
                  ? "Tidak ada jadwal jaga hari ini"
                  : "Tidak ada pasien ditemukan"}
              </p>
            ) : (
              filtered.map((ri) => {
                const pasien = getPasienById(ri.pasienId)
                const kamar = getKamarById(ri.kamarId)
                const dokter = getUserById(ri.dokterId)
                const hariDirawat = differenceInDays(new Date(), ri.tanggalMasuk)
                const tindakan = getTindakanForRI(ri.id)
                const isMyRoom = kamarIds.includes(ri.kamarId)
                return (
                  <div
                    key={ri.id}
                    className={`cursor-pointer rounded-lg border p-4 transition-colors hover:bg-muted/50 ${isMyRoom ? "border-emerald-200 dark:border-emerald-900" : ""}`}
                    onClick={() => setSelectedRI(ri)}
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="size-12">
                        <AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">{pasien?.nama}</span>
                          {isMyRoom && <Badge className="bg-emerald-500 hover:bg-emerald-600 text-xs">Kamar Saya</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{ri.diagnosis}</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span>Kamar {kamar?.nomorKamar} · Kelas {kamar?.kelas}</span>
                          <span>{hariDirawat} hari dirawat</span>
                          <span>{tindakan.length} tindakan</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        {selectedRI && (
          <Dialog open={!!selectedRI} onOpenChange={() => setSelectedRI(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Detail Pasien Rawat Inap</DialogTitle>
                <DialogDescription>Informasi pasien dan riwayat tindakan</DialogDescription>
              </DialogHeader>
              {(() => {
                const pasien = getPasienById(selectedRI.pasienId)
                const kamar = getKamarById(selectedRI.kamarId)
                const dokter = getUserById(selectedRI.dokterId)
                const tindakanList = getTindakanForRI(selectedRI.id)
                const hariDirawat = differenceInDays(new Date(), selectedRI.tanggalMasuk)
                return (
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                    <div className="flex items-center gap-4">
                      <Avatar className="size-14"><AvatarFallback>{pasien?.nama.charAt(0)}</AvatarFallback></Avatar>
                      <div>
                        <div className="font-semibold text-lg">{pasien?.nama}</div>
                        <div className="text-sm text-muted-foreground">{pasien?.noRM} · {pasien?.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-muted-foreground">Kamar</span><div className="font-medium">{kamar?.nomorKamar} – Kelas {kamar?.kelas}</div></div>
                      <div><span className="text-muted-foreground">Tanggal Masuk</span><div className="font-medium">{format(selectedRI.tanggalMasuk, "dd MMM yyyy", { locale: id })}</div></div>
                      <div><span className="text-muted-foreground">Lama Dirawat</span><div className="font-medium">{hariDirawat} hari</div></div>
                      <div><span className="text-muted-foreground">Dokter</span><div className="font-medium">{dokter?.nama}</div></div>
                    </div>
                    <div><span className="text-sm text-muted-foreground">Diagnosis</span><div className="font-medium">{selectedRI.diagnosis}</div></div>
                    {selectedRI.catatan && <div className="rounded bg-muted p-2 text-sm">{selectedRI.catatan}</div>}
                    <div>
                      <div className="font-medium mb-2">Riwayat Tindakan ({tindakanList.length})</div>
                      {tindakanList.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Belum ada tindakan</p>
                      ) : (
                        <div className="space-y-2">
                          {tindakanList.map((t) => (
                            <div key={t.id} className="rounded border p-2 text-sm">
                              <div className="flex justify-between">
                                <span className="font-medium">{t.jenisTindakan}</span>
                                <span className="text-xs text-muted-foreground">{format(t.tanggal, "dd MMM HH:mm", { locale: id })}</span>
                              </div>
                              <div className="text-muted-foreground text-xs mt-1">{t.deskripsi}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Tutup</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
  )
}