"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Doc } from "../../../../convex/_generated/dataModel";

export default function SalesPage() {
    const sales = useQuery(api.sales.list, { limit: 50 });
    const [selectedSale, setSelectedSale] = useState<Doc<"sales"> | null>(null);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN",
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "completed":
                return <Badge className="bg-emerald-500">Completada</Badge>;
            case "cancelled":
                return <Badge variant="destructive">Cancelada</Badge>;
            case "pending_sync":
                return <Badge variant="outline" className="text-amber-500 border-amber-500">Pendiente</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Historial de Ventas</h2>
                    <p className="text-muted-foreground">
                        Mostrando las últimas 50 transacciones
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Ventas Recientes</CardTitle>
                </CardHeader>
                <CardContent>
                    {!sales ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : sales.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No hay ventas registradas aún.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Folio</TableHead>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Método</TableHead>
                                    <TableHead>Cajero</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-center">Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sales.map((sale) => (
                                    <TableRow key={sale._id}>
                                        <TableCell className="font-medium font-mono">
                                            {sale.ticketNumber}
                                        </TableCell>
                                        <TableCell>
                                            {format(sale.createdAt, "dd MMM yyyy HH:mm", { locale: es })}
                                        </TableCell>
                                        <TableCell className="capitalize">
                                            {sale.paymentMethod === "mixed"
                                                ? "Mixto"
                                                : sale.paymentMethod === "card"
                                                    ? "Tarjeta"
                                                    : "Efectivo"}
                                        </TableCell>
                                        <TableCell>{sale.cashierName}</TableCell>
                                        <TableCell className="text-right font-bold">
                                            {formatCurrency(sale.total)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {getStatusBadge(sale.status)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setSelectedSale(sale)}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Sale Details Dialog */}
            <Dialog open={!!selectedSale} onOpenChange={(open) => !open && setSelectedSale(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Detalle de Venta</DialogTitle>
                        <DialogDescription>
                            Folio: <span className="font-mono font-medium text-foreground">{selectedSale?.ticketNumber}</span>
                        </DialogDescription>
                    </DialogHeader>

                    {selectedSale && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-muted-foreground">Fecha</p>
                                    <p className="font-medium">
                                        {format(selectedSale.createdAt, "PPP pp", { locale: es })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Cajero</p>
                                    <p className="font-medium">{selectedSale.cashierName}</p>
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead className="text-right">Cant</TableHead>
                                        <TableHead className="text-right">Precio</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {selectedSale.items.map((item, idx) => (
                                        <TableRow key={idx}>
                                            <TableCell>
                                                <div className="font-medium">{item.name}</div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {item.quantity} {item.unit === "kg" ? "kg" : "pza"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {formatCurrency(item.unitPrice)}
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                {formatCurrency(item.total)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <div className="flex flex-col gap-2 border-t pt-4">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{formatCurrency(selectedSale.subtotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">IVA (16%)</span>
                                    <span>{formatCurrency(selectedSale.tax)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>{formatCurrency(selectedSale.total)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground mt-2">
                                    <span>Pagado ({selectedSale.paymentMethod})</span>
                                    <span>{formatCurrency(selectedSale.amountPaid)}</span>
                                </div>
                                {selectedSale.change > 0 && (
                                    <div className="flex justify-between text-sm text-muted-foreground">
                                        <span>Cambio</span>
                                        <span>{formatCurrency(selectedSale.change)}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
