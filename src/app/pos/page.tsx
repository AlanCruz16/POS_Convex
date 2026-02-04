"use client";

import { useState, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SearchBar } from "@/components/pos/search-bar";
import { ProductCard } from "@/components/pos/product-card";
import { Cart, CartItem } from "@/components/pos/cart";
import { PaymentPanel, PaymentMethod } from "@/components/pos/payment-panel";
import { TicketPreview, printTicket } from "@/components/tickets/ticket-preview";
import { ConnectionStatus } from "@/components/pos/connection-status";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LayoutGrid, Package, History, Settings, X } from "lucide-react";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { toast } from "sonner";

// Categories will be fetched from DB in future, for now keeping UI consistency
const DEMO_CATEGORIES = [
    { id: "all", name: "Todos", icon: "🏪" },
    { id: "bebidas", name: "Bebidas", icon: "🥤" },
    { id: "snacks", name: "Snacks", icon: "🍿" },
    { id: "panaderia", name: "Panadería", icon: "🍞" },
    { id: "lacteos", name: "Lácteos", icon: "🥛" },
    { id: "frutas", name: "Frutas", icon: "🍎" },
    { id: "limpieza", name: "Limpieza", icon: "🧹" },
    { id: "ropa", name: "Ropa", icon: "👕" },
];



type View = "pos" | "payment" | "ticket";

export default function POSPage() {
    // State
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [currentView, setCurrentView] = useState<View>("pos");
    const createSale = useMutation(api.sales.create);
    const [lastSale, setLastSale] = useState<{
        ticketNumber: string;
        items: CartItem[];
        subtotal: number;
        tax: number;
        total: number;
        paymentMethod: PaymentMethod;
        amountPaid: number;
        change: number;
    } | null>(null);

    // Fetch products from Convex
    // In production we would use server-side filtering with args
    // but for MVP responsiveness we load all and filter client-side
    // or rely on the simple list query we updated
    const products = useQuery(api.products.list, {
        searchQuery: searchQuery || undefined,
        // categoryId: selectedCategory !== "all" ? (selectedCategory as Id<"categories">) : undefined 
        // Note: category filtering disabled nicely until we sync category IDs
    });

    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products;
    }, [products]);

    // Cart totals
    const cartTotals = useMemo(() => {
        const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
        const tax = cartItems.reduce((sum, item) => sum + item.tax, 0);
        const total = cartItems.reduce((sum, item) => sum + item.total, 0);
        return { subtotal, tax, total };
    }, [cartItems]);

    // Add product to cart
    const handleAddToCart = useCallback((product: any) => {
        if (!product) return;

        console.log("Adding to cart:", product.name);

        setCartItems((prev) => {
            const existing = prev.find((item) => item.productId === product._id);
            if (existing) {
                // Increase quantity
                return prev.map((item) =>
                    item.productId === product._id
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                            subtotal: (item.quantity + 1) * product.basePrice,
                            tax: (item.quantity + 1) * product.basePrice * 0.16,
                            total: (item.quantity + 1) * product.priceWithTax,
                        }
                        : item
                );
            }
            // Add new item
            return [
                ...prev,
                {
                    id: `cart-${product._id}-${Date.now()}`,
                    productId: product._id,
                    name: product.name,
                    quantity: 1,
                    unit: product.unit,
                    unitPrice: product.priceWithTax,
                    subtotal: product.basePrice,
                    tax: product.basePrice * 0.16,
                    total: product.priceWithTax,
                },
            ];
        });
    }, []);

    // Handle barcode scan
    const handleBarcodeScan = useCallback((barcode: string) => {
        if (!products) return;
        const product = products.find((p) => p.barcode === barcode);
        if (product) {
            handleAddToCart(product);
        }
    }, [handleAddToCart, products]);

    // Update cart item quantity
    const handleUpdateQuantity = useCallback((itemId: string, quantity: number) => {
        if (quantity <= 0) {
            setCartItems((prev) => prev.filter((item) => item.id !== itemId));
            return;
        }

        setCartItems((prev) => {
            return prev.map((item) => {
                if (item.id === itemId) {
                    if (!products) return item;
                    const product = products.find((p) => p._id === item.productId);
                    if (!product) return item;
                    return {
                        ...item,
                        quantity,
                        subtotal: quantity * product.basePrice,
                        tax: quantity * product.basePrice * 0.16,
                        total: quantity * product.priceWithTax,
                    };
                }
                return item;
            });
        });
    }, [products]);

    // Remove item from cart
    const handleRemoveItem = useCallback((itemId: string) => {
        setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    }, []);

    // Clear cart
    const handleClearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    // Process payment
    const handlePayment = useCallback(
        async (method: PaymentMethod, amountPaid: number) => {
            try {
                // Prepare items for mutation
                const saleItems = cartItems.map(item => ({
                    productId: item.productId as Id<"products">,
                    name: item.name,
                    quantity: item.quantity,
                    unit: item.unit as "piece" | "kg",
                    unitPrice: item.unitPrice,
                    subtotal: item.subtotal,
                    tax: item.tax,
                    total: item.total,
                }));

                const result = await createSale({
                    items: saleItems,
                    subtotal: cartTotals.subtotal,
                    tax: cartTotals.tax,
                    total: cartTotals.total,
                    paymentMethod: method,
                    amountPaid: amountPaid,
                    change: amountPaid - cartTotals.total,
                    cashierId: "demo-cashier", // Hardcoded for MVP
                    cashierName: "Cajero Principal", // Hardcoded for MVP
                    status: "completed"
                });

                toast.success(`Venta completada: ${result.ticketNumber}`);

                setLastSale({
                    ticketNumber: result.ticketNumber,
                    items: cartItems,
                    subtotal: cartTotals.subtotal,
                    tax: cartTotals.tax,
                    total: cartTotals.total,
                    paymentMethod: method,
                    amountPaid,
                    change: amountPaid - cartTotals.total,
                });

                // Clear cart and show ticket
                setCartItems([]);
                setCurrentView("ticket");
            } catch (error) {
                console.error("Error creating sale:", error);
                toast.error("Error al procesar la venta. Intente de nuevo.");
            }
        },
        [cartItems, cartTotals, createSale]
    );

    // Close ticket and return to POS
    const handleCloseTicket = useCallback(() => {
        setLastSale(null);
        setCurrentView("pos");
    }, []);

    return (
        <div className="h-screen flex flex-col bg-background">
            {/* Header */}
            <header className="h-16 border-b bg-white flex items-center justify-between px-4 shadow-sm">
                <div className="flex items-center gap-4">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="h-10 w-auto"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                    <h1 className="text-xl font-bold text-primary hidden sm:block">
                        POS Retail MX
                    </h1>
                </div>

                <div className="flex-1 max-w-xl mx-4">
                    <SearchBar
                        onSearch={setSearchQuery}
                        onBarcodeScan={handleBarcodeScan}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <ConnectionStatus />
                    <Button variant="ghost" size="icon">
                        <Settings className="h-5 w-5" />
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex overflow-hidden">
                {/* Products Area */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Category Tabs */}
                    <div className="border-b bg-white">
                        <ScrollArea className="w-full whitespace-nowrap">
                            <div className="flex gap-1 p-2">
                                {DEMO_CATEGORIES.map((cat) => (
                                    <Button
                                        key={cat.id}
                                        variant={selectedCategory === cat.id ? "default" : "ghost"}
                                        size="sm"
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className="shrink-0"
                                    >
                                        <span className="mr-1">{cat.icon}</span>
                                        {cat.name}
                                    </Button>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>

                    {/* Product Grid */}
                    <ScrollArea className="flex-1 p-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    id={product._id}
                                    name={product.name}
                                    price={product.basePrice}
                                    priceWithTax={product.priceWithTax}
                                    unit={product.unit as "piece" | "kg"}
                                    stock={product.stock}
                                    hasVariants={product.hasVariants}
                                    onSelect={() => handleAddToCart(product)}
                                />
                            ))}
                            {filteredProducts.length === 0 && (
                                <div className="col-span-full text-center py-12 text-muted-foreground">
                                    <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                                    <p>No se encontraron productos</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Cart Sidebar */}
                <aside className="w-80 lg:w-96 border-l bg-white flex flex-col">
                    <AnimatePresence mode="wait">
                        {currentView === "pos" && (
                            <motion.div
                                key="cart"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full"
                            >
                                <Cart
                                    items={cartItems}
                                    onUpdateQuantity={handleUpdateQuantity}
                                    onRemoveItem={handleRemoveItem}
                                    onClearCart={handleClearCart}
                                    onCheckout={() => setCurrentView("payment")}
                                />
                            </motion.div>
                        )}

                        {currentView === "payment" && (
                            <motion.div
                                key="payment"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full"
                            >
                                <PaymentPanel
                                    total={cartTotals.total}
                                    onPayment={handlePayment}
                                    onCancel={() => setCurrentView("pos")}
                                />
                            </motion.div>
                        )}

                        {currentView === "ticket" && lastSale && (
                            <motion.div
                                key="ticket"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex flex-col"
                            >
                                <div className="p-3 border-b flex items-center justify-between bg-emerald-50">
                                    <span className="font-medium text-emerald-700">
                                        ✓ Venta completada
                                    </span>
                                    <Button variant="ghost" size="sm" onClick={handleCloseTicket}>
                                        <X className="h-4 w-4 mr-1" />
                                        Cerrar
                                    </Button>
                                </div>
                                <TicketPreview
                                    data={{
                                        ticketNumber: lastSale.ticketNumber,
                                        date: new Date(),
                                        items: lastSale.items.map((item) => ({
                                            name: item.name,
                                            quantity: item.quantity,
                                            unit: item.unit,
                                            unitPrice: item.unitPrice,
                                            total: item.total,
                                        })),
                                        subtotal: lastSale.subtotal,
                                        tax: lastSale.tax,
                                        total: lastSale.total,
                                        paymentMethod: lastSale.paymentMethod,
                                        amountPaid: lastSale.amountPaid,
                                        change: lastSale.change,
                                        cashierName: "Demo User",
                                    }}
                                    onPrint={printTicket}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </aside>
            </main>

            {/* Mobile Bottom Navigation */}
            <nav className="sm:hidden h-14 border-t bg-white flex items-center justify-around">
                <Button variant="ghost" className="flex-col h-full px-4">
                    <LayoutGrid className="h-5 w-5" />
                    <span className="text-xs">Productos</span>
                </Button>
                <Button variant="ghost" className="flex-col h-full px-4">
                    <History className="h-5 w-5" />
                    <span className="text-xs">Ventas</span>
                </Button>
                <Button variant="ghost" className="flex-col h-full px-4">
                    <Settings className="h-5 w-5" />
                    <span className="text-xs">Config</span>
                </Button>
            </nav>
        </div>
    );
}
