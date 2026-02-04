"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Printer, Download, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface TicketItem {
    name: string;
    quantity: number;
    unit: "piece" | "kg";
    unitPrice: number;
    total: number;
}

interface TicketData {
    ticketNumber: string;
    date: Date;
    items: TicketItem[];
    subtotal: number;
    tax: number;
    total: number;
    paymentMethod: "cash" | "card" | "mixed";
    amountPaid: number;
    change: number;
    cashierName: string;
}

interface TicketPreviewProps {
    data: TicketData;
    companyName?: string;
    companyAddress?: string;
    companyRFC?: string;
    onPrint?: () => void;
    onDownload?: () => void;
    onEmail?: () => void;
}

export function TicketPreview({
    data,
    companyName = "Informática Dirigida y Computadoras",
    companyAddress = "Tu dirección aquí",
    companyRFC = "XAXX010101000",
    onPrint,
    onDownload,
    onEmail,
}: TicketPreviewProps) {
    const formattedDate = useMemo(
        () => format(data.date, "dd/MM/yyyy HH:mm", { locale: es }),
        [data.date]
    );

    const paymentMethodLabel = {
        cash: "Efectivo",
        card: "Tarjeta",
        mixed: "Mixto",
    };

    return (
        <div className="flex flex-col h-full">
            {/* Action Buttons */}
            <div className="flex gap-2 p-4 border-b bg-muted/30">
                <Button variant="outline" className="flex-1" onClick={onPrint}>
                    <Printer className="h-4 w-4 mr-2" />
                    Imprimir
                </Button>
                <Button variant="outline" size="icon" onClick={onDownload}>
                    <Download className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={onEmail}>
                    <Mail className="h-4 w-4" />
                </Button>
            </div>

            {/* Ticket Content - Thermal Printer Format (80mm) */}
            <div className="flex-1 overflow-auto p-4">
                <div
                    id="ticket-content"
                    className="bg-white mx-auto font-mono text-xs leading-tight"
                    style={{ width: "280px", padding: "16px" }}
                >
                    {/* Header */}
                    <div className="text-center mb-3">
                        <p className="font-bold text-sm">{companyName}</p>
                        <p className="text-[10px] text-gray-600">{companyAddress}</p>
                        <p className="text-[10px] text-gray-600">RFC: {companyRFC}</p>
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-2" />

                    {/* Ticket Info */}
                    <div className="flex justify-between mb-2">
                        <span>Ticket:</span>
                        <span className="font-bold">{data.ticketNumber}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                        <span>Fecha:</span>
                        <span>{formattedDate}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                        <span>Cajero:</span>
                        <span>{data.cashierName}</span>
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-2" />

                    {/* Items */}
                    <div className="space-y-1">
                        {data.items.map((item, index) => (
                            <div key={index}>
                                <div className="flex justify-between">
                                    <span className="flex-1 truncate">{item.name}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 pl-2">
                                    <span>
                                        {item.quantity} {item.unit === "kg" ? "kg" : "x"} $
                                        {item.unitPrice.toFixed(2)}
                                    </span>
                                    <span>${item.total.toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-2" />

                    {/* Totals */}
                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>${data.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>IVA (16%):</span>
                            <span>${data.tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-sm">
                            <span>TOTAL:</span>
                            <span>${data.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-2" />

                    {/* Payment Info */}
                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <span>Forma de pago:</span>
                            <span>{paymentMethodLabel[data.paymentMethod]}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Pagó con:</span>
                            <span>${data.amountPaid.toFixed(2)}</span>
                        </div>
                        {data.change > 0 && (
                            <div className="flex justify-between font-bold">
                                <span>Cambio:</span>
                                <span>${data.change.toFixed(2)}</span>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-2" />

                    {/* Footer */}
                    <div className="text-center text-[10px] text-gray-500 mt-3">
                        <p>¡Gracias por su compra!</p>
                        <p className="mt-1">
                            Este ticket no es un comprobante fiscal.
                        </p>
                        <p>
                            Solicite su factura en: factura@ejemplo.com
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Utility function to print the ticket
export function printTicket() {
    const content = document.getElementById("ticket-content");
    if (!content) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Ticket</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body {
            font-family: monospace;
            font-size: 12px;
            width: 80mm;
            margin: 0;
            padding: 10px;
          }
        </style>
      </head>
      <body>
        ${content.innerHTML}
      </body>
    </html>
  `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
}
