"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Building2, UserPlus, Eye, EyeOff } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import Link from "next/link"

type UserRole = "admin" | "dokter" | "perawat"

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false) // State visibility password

  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    password: "", // Ditambahkan field password
    role: "perawat" as UserRole,
    telepon: "",
    alamat: "",
    spesialisasi: "",
    nomorSTR: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Registrasi Berhasil! Silakan masuk menggunakan password Anda.")
        router.push("/login")
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Gagal melakukan registrasi.")
      }
    } catch (err) {
      console.error(err)
      setError("Terjadi kesalahan jaringan, gagal terhubung ke backend.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden w-1/2 flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary-foreground/20">
            <Building2 className="size-6" />
          </div>
          <span className="text-xl font-bold">SIMRS</span>
        </div>
        
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight text-balance">
            Pendaftaran Pengguna Baru Sistem
          </h1>
          <p className="text-lg text-primary-foreground/80 text-pretty">
            Tambahkan akun Administrator, Dokter, atau Perawat baru ke dalam database internal rumah sakit secara terintegrasi.
          </p>
        </div>
        
        <p className="text-sm text-primary-foreground/60">
          &copy; {new Date().getFullYear()} SIMRS. Hak Cipta Dilindungi.
        </p>
      </div>

      {/* Right Side - Register Form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl flex items-center justify-center gap-2">
                <UserPlus className="size-6 text-primary" /> Registrasi Staf Baru
              </CardTitle>
              <CardDescription>
                Buat akun manajemen baru sesuai hak akses masing-masing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="nama">Nama Lengkap *</FieldLabel>
                    <Input
                      id="nama"
                      placeholder="Masukkan nama beserta gelar"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="email">Email Sistem *</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      placeholder="nama@simrs.id"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </Field>

                  {/* Tambahan Field Password */}
                  <Field>
                    <FieldLabel htmlFor="password">Password Akun *</FieldLabel>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Buat password akun Anda"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4 text-muted-foreground" />
                        ) : (
                          <Eye className="size-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="role">Hak Akses (Role) *</FieldLabel>
                    <Select
                      value={formData.role}
                      onValueChange={(val) => setFormData({ ...formData, role: val as UserRole })}
                    >
                      <SelectTrigger id="role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="admin">👨‍💼 Administrator</SelectItem>
                          <SelectItem value="dokter">🩺 Dokter Sp. / Umum</SelectItem>
                          <SelectItem value="perawat">🩺 Perawat / Staff Medis</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  {formData.role === "dokter" && (
                    <Field>
                      <FieldLabel htmlFor="spesialisasi">Spesialisasi Dokter *</FieldLabel>
                      <Input
                        id="spesialisasi"
                        placeholder="Contoh: Penyakit Dalam / Anak / Bedah"
                        value={formData.spesialisasi}
                        onChange={(e) => setFormData({ ...formData, spesialisasi: e.target.value })}
                        required={formData.role === "dokter"}
                      />
                    </Field>
                  )}

                  {(formData.role === "dokter" || formData.role === "perawat") && (
                    <Field>
                      <FieldLabel htmlFor="nomorSTR">Surat Tanda Registrasi (STR) *</FieldLabel>
                      <Input
                        id="nomorSTR"
                        placeholder="Masukkan nomor STR resmi"
                        value={formData.nomorSTR}
                        onChange={(e) => setFormData({ ...formData, nomorSTR: e.target.value })}
                        required={formData.role === "dokter" || formData.role === "perawat"}
                      />
                    </Field>
                  )}

                  <Field>
                    <FieldLabel htmlFor="telepon">No. Telepon</FieldLabel>
                    <Input
                      id="telepon"
                      placeholder="08xxxxxxxxxx"
                      value={formData.telepon}
                      onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="alamat">Alamat Tinggal</FieldLabel>
                    <Textarea
                      id="alamat"
                      placeholder="Alamat lengkap"
                      rows={2}
                      value={formData.alamat}
                      onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    />
                  </Field>
                </FieldGroup>

                {error && (
                  <p className="text-sm text-destructive text-center font-medium bg-destructive/10 py-2 rounded">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={isLoading || !formData.password}>
                  {isLoading ? <Spinner className="size-4" /> : "Daftarkan Staf"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex justify-center border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Sudah memiliki akun?{" "}
                <Link href="/login" className="text-primary font-medium hover:underline">
                  Masuk di sini
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}