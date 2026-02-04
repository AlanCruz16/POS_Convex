"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export interface CartItem {
    id: string;
    productId: string;
    variantId?: string;
    name: string;
    quantity: number;
    unit: "piece" | "kg";
    unitPrice: number;
    subtotal: number;
    tax: number;
    total: number;
}

interface CartProps {
    items: CartItem[];
    onUpdateQuantity: (id: string, quantity: number) => void;
    onRemoveItem: (id: string) => void;
    onClearCart: () => void;
    onCheckout: () => void;
}

export function Cart({
    items,
    onUpdateQuantity,
    onRemoveItem,
    onClearCart,
    onCheckout,
}: CartProps) {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = items.reduce((sum, item) => sum + item.tax, 0);
    const total = items.reduce((sum, item) => sum + item.total, 0);

    const isEmpty = items.length === 0;

    return (
        <Card className="h-full flex flex-col bg-white shadow-lg">
            <CardHeader className="pb-3 space-y-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-primary" />
                        <h2 className="font-semibold text-lg">Carrito</h2>
                        {!isEmpty && (
                            <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                                {items.length}
                            </span>
                        )}
                    </div>
                    {!isEmpty && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClearCart}
                            className="text-muted-foreground hover:text-destructive"
                        >
                            Vaciar
                        </Button>
                    )}
                </div>
            </CardHeader>

            <Separator />

            <CardContent className="flex-1 p-0 overflow-hidden">
                {isEmpty ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-6">
                        <ShoppingCart className="h-16 w-16 mb-4 opacity-20" />
                        <p className="text-sm">El carrito está vacío</p>
                        <p className="text-xs">Agrega productos para comenzar</p>
                    </div>
                ) : (
                    <ScrollArea className="h-full">
                        <div className="p-4 space-y-3">
                            <AnimatePresence mode="popLayout">
                                {items.map((item) => (
                                    <CartItemRow
                                        key={item.id}
                                        item={item}
                                        onUpdateQuantity={onUpdateQuantity}
                                        onRemove={onRemoveItem}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    </ScrollArea>
                )}
            </CardContent>

            <Separator />

            <CardFooter className="flex-col p-4 gap-3">
                {/* Totals */}
                <div className="w-full space-y-1 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                        <span>IVA (16%)</span>
                        <span>${tax.toFixed(2)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span className="text-primary">${total.toFixed(2)}</span>
                    </div>
                </div>

                {/* Checkout Button */}
                <Button
                    size="lg"
                    className="w-full h-14 text-lg font-semibold"
                    disabled={isEmpty}
                    onClick={onCheckout}
                >
                    Cobrar ${total.toFixed(2)}
                </Button>
            </CardFooter>
        </Card>
    );
}

interface CartItemRowProps {
    item: CartItem;
    onUpdateQuantity: (id: string, quantity: number) => void;
    onRemove: (id: string) => void;
}

function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
        >
            {/* Product Info */}
            <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                    ${item.unitPrice.toFixed(2)} × {item.quantity} {item.unit === "kg" ? "kg" : ""}
                </p>
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                >
                    <Minus className="h-3 w-3" />
                </Button>
                <span className="w-8 text-center text-sm font-medium">
                    {item.quantity}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                >
                    <Plus className="h-3 w-3" />
                </Button>
            </div>

            {/* Item Total */}
            <div className="text-right min-w-16">
                <p className="font-semibold text-sm">${item.total.toFixed(2)}</p>
            </div>

            {/* Remove Button */}
            <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(item.id)}
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </motion.div>
    );
}
