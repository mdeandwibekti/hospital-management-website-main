"use client"

import { useState, useMemo } from "react"
import { DashboardLayout } from "@/components/dashboard/layout"
import { mockUsers } from "@/lib/mock-data"
import type { User } from "@/lib/types"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Activity, Mail, Phone, Search } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

export default function PerawatDashboard() {
	const [search, setSearch] = useState("")
	// Filter hanya perawat
	const perawat = useMemo(() => mockUsers.filter((u) => u.role === "perawat"), [])
	const filteredPerawat = useMemo(() => {
		return perawat.filter((s) =>
			s.nama.toLowerCase().includes(search.toLowerCase()) ||
			s.email.toLowerCase().includes(search.toLowerCase())
		)
	}, [perawat, search])

	return (
		<DashboardLayout requiredRole="perawat">
			<div className="space-y-6">
				{/* Header */}
				<div>
					<h1 className="text-2xl font-bold">Dashboard Perawat</h1>
					<p className="text-muted-foreground">Selamat datang di dashboard perawat. Anda dapat melihat data perawat di sini.</p>
				</div>

				{/* Stats Cards */}
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">Total Perawat</CardTitle>
							<Activity className="size-4 text-emerald-500" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{perawat.length}</div>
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
									placeholder="Cari nama atau email..."
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									className="pl-9"
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Table */}
				<Card>
					<CardContent className="p-0">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Nama</TableHead>
									<TableHead>Email</TableHead>
									<TableHead className="hidden md:table-cell">Kontak</TableHead>
									<TableHead className="hidden lg:table-cell">Nomor STR</TableHead>
									<TableHead className="hidden lg:table-cell">Terdaftar</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredPerawat.length === 0 ? (
									<TableRow>
										<TableCell colSpan={5} className="h-24 text-center">
											Tidak ada data perawat
										</TableCell>
									</TableRow>
								) : (
									filteredPerawat.map((s) => (
										<TableRow key={s.id}>
											<TableCell>
												<div className="flex items-center gap-3">
													<Avatar className="size-10">
														<AvatarFallback>
															{s.nama.split(" ").map((n) => n[0]).join("").slice(0, 2)}
														</AvatarFallback>
													</Avatar>
													<div>
														<div className="font-medium">{s.nama}</div>
													</div>
												</div>
											</TableCell>
											<TableCell>{s.email}</TableCell>
											<TableCell className="hidden md:table-cell">
												{s.telepon ? (
													<div className="flex items-center gap-1 text-sm">
														<Phone className="size-3 text-muted-foreground" />
														{s.telepon}
													</div>
												) : (
													<span className="text-muted-foreground">-</span>
												)}
											</TableCell>
											<TableCell className="hidden lg:table-cell">
												{s.nomorSTR ? (
													<div className="text-xs text-muted-foreground">{s.nomorSTR}</div>
												) : (
													<span className="text-muted-foreground">-</span>
												)}
											</TableCell>
											<TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
												{s.createdAt ? format(s.createdAt, "dd MMM yyyy", { locale: id }) : "-"}
											</TableCell>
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