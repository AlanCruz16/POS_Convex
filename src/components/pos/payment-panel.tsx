"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    CreditCard,
    Banknote,
    CheckCircle2,
    Loader2,
    ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export type PaymentMethod = "cash" | "card";
export type PaymentStatus = "idle" | "processing" | "success" | "error";

interface PaymentPanelProps {
    total: number;
    onPayment: (method: PaymentMethod, amountPaid: number) => Promise<void>;
    onCancel: () => void;
}

export function PaymentPanel({ total, onPayment, onCancel }: PaymentPanelProps) {
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
    const [cashAmount, setCashAmount] = useState("");
    const [status, setStatus] = useState<PaymentStatus>("idle");

    const handleCashPayment = async () => {
        const paid = parseFloat(cashAmount);
        if (paid < total) return;

        setStatus("processing");
        try {
            await onPayment("cash", paid);
            setStatus("success");
        } catch {
            setStatus("error");
        }
    };

    const handleCardPayment = async () => {
        setStatus("processing");
        try {
            await onPayment("card", total);
            setStatus("success");
        } catch {
            setStatus("error");
        }
    };

    const change = parseFloat(cashAmount) - total;
    const quickAmounts = [
        Math.ceil(total / 10) * 10,
        Math.ceil(total / 50) * 50,
        Math.ceil(total / 100) * 100,
        Math.ceil(total / 500) * 500,
    ].filter((v, i, a) => a.indexOf(v) === i && v >= total);

    // Success View
    if (status === "success") {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center p-6 text-center"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.1 }}
                >
                    <CheckCircle2 className="h-24 w-24 text-emerald-500 mb-4" />
                </motion.div>
                <h2 className="text-2xl font-bold mb-2">¡Pago Exitoso!</h2>
                {selectedMethod === "cash" && change > 0 && (
                    <p className="text-xl text-muted-foreground mb-4">
                        Cambio: <span className="font-bold text-primary">${change.toFixed(2)}</span>
                    </p>
                )}
                <p className="text-muted-foreground mb-6">
                    El ticket se está generando...
                </p>
            </motion.div>
        );
    }

    // Method Selection View
    if (!selectedMethod) {
        return (
            <Card className="h-full flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={onCancel}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <CardTitle>Método de Pago</CardTitle>
                    </div>
                </CardHeader>
                <Separator />
                <CardContent className="flex-1 flex flex-col justify-center p-6 gap-4">
                    <div className="text-center mb-6">
                        <p className="text-muted-foreground text-sm">Total a cobrar</p>
                        <p className="text-4xl font-bold text-primary">${total.toFixed(2)}</p>
                    </div>

                    <Button
                        size="lg"
                        className="h-20 text-lg justify-start gap-4"
                        variant="outline"
                        onClick={() => setSelectedMethod("cash")}
                    >
                        <Banknote className="h-8 w-8" />
                        <div className="text-left">
                            <div className="font-semibold">Efectivo</div>
                            <div className="text-sm text-muted-foreground">
                                Pago con billetes o monedas
                            </div>
                        </div>
                    </Button>

                    <Button
                        size="lg"
                        className="h-20 text-lg justify-start gap-4"
                        variant="outline"
                        onClick={() => setSelectedMethod("card")}
                    >
                        <CreditCard className="h-8 w-8" />
                        <div className="text-left">
                            <div className="font-semibold">Tarjeta</div>
                            <div className="text-sm text-muted-foreground">
                                Débito o crédito (Mercado Pago)
                            </div>
                        </div>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // Cash Payment View
    if (selectedMethod === "cash") {
        return (
            <Card className="h-full flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedMethod(null)}
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <CardTitle className="flex items-center gap-2">
                            <Banknote className="h-5 w-5" />
                            Pago en Efectivo
                        </CardTitle>
                    </div>
                </CardHeader>
                <Separator />
                <CardContent className="flex-1 flex flex-col p-6 gap-4">
                    <div className="text-center">
                        <p className="text-muted-foreground text-sm">Total a cobrar</p>
                        <p className="text-3xl font-bold text-primary">${total.toFixed(2)}</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cash-amount">Monto recibido</Label>
                        <Input
                            id="cash-amount"
                            type="number"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={cashAmount}
                            onChange={(e) => setCashAmount(e.target.value)}
                            className="text-2xl h-14 text-center font-mono"
                            autoFocus
                        />
                    </div>

                    {/* Quick Amounts */}
                    <div className="grid grid-cols-2 gap-2">
                        {quickAmounts.slice(0, 4).map((amount) => (
                            <Button
                                key={amount}
                                variant="outline"
                                onClick={() => setCashAmount(amount.toString())}
                            >
                                ${amount}
                            </Button>
                        ))}
                    </div>

                    {/* Change Display */}
                    {cashAmount && parseFloat(cashAmount) >= total && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center"
                        >
                            <p className="text-sm text-emerald-600">Cambio a entregar</p>
                            <p className="text-3xl font-bold text-emerald-700">
                                ${change.toFixed(2)}
                            </p>
                        </motion.div>
                    )}

                    <div className="flex-1" />

                    <Button
                        size="lg"
                        className="h-14 text-lg"
                        disabled={
                            !cashAmount ||
                            parseFloat(cashAmount) < total ||
                            status === "processing"
                        }
                        onClick={handleCashPayment}
                    >
                        {status === "processing" ? (
                            <>
                                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                Procesando...
                            </>
                        ) : (
                            "Confirmar Pago"
                        )}
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // Card Payment View (Mock Mercado Pago)
    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedMethod(null)}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Pago con Tarjeta
                    </CardTitle>
                </div>
            </CardHeader>
            <Separator />
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 gap-4">
                <div className="text-center mb-4">
                    <p className="text-muted-foreground text-sm">Cobrando</p>
                    <p className="text-4xl font-bold text-primary">${total.toFixed(2)}</p>
                </div>

                {status === "processing" ? (
                    <div className="text-center">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        >
                            <Loader2 className="h-16 w-16 text-primary mx-auto mb-4" />
                        </motion.div>
                        <p className="text-lg font-medium">Esperando pago en terminal...</p>
                        <p className="text-sm text-muted-foreground">
                            Presente la tarjeta en el lector Mercado Pago
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="bg-muted rounded-lg p-6 text-center">
                            <CreditCard className="h-16 w-16 mx-auto mb-3 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                El cobro se enviará al lector Mercado Pago Point
                            </p>
                        </div>
                        <Button
                            size="lg"
                            className="h-14 text-lg w-full max-w-xs"
                            onClick={handleCardPayment}
                        >
                            Enviar a Terminal
                        </Button>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
