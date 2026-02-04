import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Categorías de productos
    categories: defineTable({
        name: v.string(),
        description: v.optional(v.string()),
        color: v.optional(v.string()),
        icon: v.optional(v.string()),
        isActive: v.boolean(),
    }).index("by_name", ["name"]),

    // Productos base
    products: defineTable({
        name: v.string(),
        description: v.optional(v.string()),
        sku: v.string(),
        barcode: v.optional(v.string()),
        categoryId: v.optional(v.id("categories")),
        basePrice: v.number(), // Precio sin IVA
        priceWithTax: v.number(), // Precio con IVA 16%
        unit: v.union(v.literal("piece"), v.literal("kg")),
        stock: v.number(),
        minStock: v.optional(v.number()),
        imageUrl: v.optional(v.string()),
        hasVariants: v.boolean(),
        isActive: v.boolean(),
    })
        .index("by_sku", ["sku"])
        .index("by_barcode", ["barcode"])
        .index("by_category", ["categoryId"])
        .index("by_name", ["name"]),

    // Variantes de productos (talla, color, etc.)
    variants: defineTable({
        productId: v.id("products"),
        name: v.string(), // "Talla M", "Color Rojo"
        sku: v.string(),
        barcode: v.optional(v.string()),
        priceModifier: v.number(), // +/- al precio base
        stock: v.number(),
        isActive: v.boolean(),
    })
        .index("by_product", ["productId"])
        .index("by_sku", ["sku"])
        .index("by_barcode", ["barcode"]),

    // Ventas
    sales: defineTable({
        // Identificación
        ticketNumber: v.string(),

        // Items de la venta
        items: v.array(
            v.object({
                productId: v.id("products"),
                variantId: v.optional(v.id("variants")),
                name: v.string(),
                quantity: v.number(),
                unit: v.union(v.literal("piece"), v.literal("kg")),
                unitPrice: v.number(),
                subtotal: v.number(),
                tax: v.number(),
                total: v.number(),
            })
        ),

        // Totales
        subtotal: v.number(),
        tax: v.number(),
        total: v.number(),

        // Pago
        paymentMethod: v.union(
            v.literal("cash"),
            v.literal("card"),
            v.literal("mixed")
        ),
        amountPaid: v.number(),
        change: v.number(),

        // Estado y sync
        status: v.union(
            v.literal("completed"),
            v.literal("pending_sync"),
            v.literal("cancelled")
        ),

        // Fiscal
        cfdiStatus: v.optional(
            v.union(
                v.literal("pending"),
                v.literal("stamped"),
                v.literal("cancelled"),
                v.literal("not_required")
            )
        ),
        cfdiUuid: v.optional(v.string()),

        // Metadata
        cashierId: v.string(),
        cashierName: v.string(),
        createdAt: v.number(),
        syncedAt: v.optional(v.number()),
    })
        .index("by_ticket", ["ticketNumber"])
        .index("by_status", ["status"])
        .index("by_cashier", ["cashierId"])
        .index("by_date", ["createdAt"]),

    // Clientes (para facturación)
    customers: defineTable({
        rfc: v.string(),
        businessName: v.string(), // Razón social
        email: v.string(),
        phone: v.optional(v.string()),
        address: v.optional(
            v.object({
                street: v.string(),
                exteriorNumber: v.string(),
                interiorNumber: v.optional(v.string()),
                neighborhood: v.string(),
                city: v.string(),
                state: v.string(),
                zipCode: v.string(),
                country: v.string(),
            })
        ),
        taxRegime: v.string(), // Régimen fiscal SAT
        cfdiUse: v.string(), // Uso CFDI por defecto
        isActive: v.boolean(),
    })
        .index("by_rfc", ["rfc"])
        .index("by_name", ["businessName"]),

    // Sesiones de caja
    cashSessions: defineTable({
        cashierId: v.string(),
        cashierName: v.string(),
        openedAt: v.number(),
        closedAt: v.optional(v.number()),
        initialAmount: v.number(),

        // Totales calculados al cierre
        totalCash: v.optional(v.number()),
        totalCard: v.optional(v.number()),
        totalSales: v.optional(v.number()),
        salesCount: v.optional(v.number()),

        expectedAmount: v.optional(v.number()),
        actualAmount: v.optional(v.number()),
        difference: v.optional(v.number()),

        status: v.union(v.literal("open"), v.literal("closed")),
        notes: v.optional(v.string()),
    })
        .index("by_cashier", ["cashierId"])
        .index("by_status", ["status"])
        .index("by_date", ["openedAt"]),
});
