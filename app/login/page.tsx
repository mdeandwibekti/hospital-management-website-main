"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, demoCredentials } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Building2, Eye, EyeOff, Stethoscope, Shield, Activity } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const success = await login(email, password)
    
    if (success) {
      // Get user role from mock data and redirect
      const cred = demoCredentials.find((c) => c.email.toLowerCase() === email.toLowerCase())
      if (cred) {
        router.push(`/${cred.role}`)
      } else {
        router.push("/admin")
      }
    } else {
      setError("Email atau password salah")
    }
    setIsLoading(false)
  }

  const handleQuickLogin = async (cred: typeof demoCredentials[number]) => {
    setEmail(cred.email)
    setPassword(cred.password)
    setError("")
    setIsLoading(true)
    
    const success = await login(cred.email, cred.password)
    if (success) {
      router.push(`/${cred.role}`)
    }
    setIsLoading(false)
  }

  const roleIcons = {
    admin: Shield,
    dokter: Stethoscope,
    perawat: Activity,
  }

  const roleLabels = {
    admin: "Administrator",
    dokter: "Dokter",
    perawat: "Perawat",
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
            Sistem Informasi Manajemen Rumah Sakit
          </h1>
          <p className="text-lg text-primary-foreground/80 text-pretty">
            Kelola pasien, appointment, rekam medis, rawat inap, dan farmasi dalam satu platform terintegrasi.
          </p>
        </div>
        
        <p className="text-sm text-primary-foreground/60">
          &copy; {new Date().getFullYear()} SIMRS. Hak Cipta Dilindungi.
        </p>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Header */}
          <div className="flex items-center justify-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Building2 className="size-6" />
            </div>
            <span className="text-xl font-bold">SIMRS</span>
          </div>

          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Masuk ke Akun</CardTitle>
              <CardDescription>
                Masukkan kredensial Anda untuk mengakses dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@rumahsakit.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Masukkan password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                </FieldGroup>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Spinner className="size-4" /> : "Masuk"}
                </Button>
              </form>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Demo Quick Login
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-2">
                  {demoCredentials.map((cred) => {
                    const Icon = roleIcons[cred.role]
                    return (
                      <Button
                        key={cred.role}
                        variant="outline"
                        className="justify-start"
                        onClick={() => handleQuickLogin(cred)}
                        disabled={isLoading}
                      >
                        <Icon className="mr-2 size-4" />
                        Masuk sebagai {roleLabels[cred.role]}
                      </Button>
                    )
                  })}
                </div>
                <FieldDescription className="mt-3 text-center">
                  Klik tombol di atas untuk login cepat dengan akun demo
                </FieldDescription>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
