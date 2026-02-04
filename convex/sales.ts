import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ===== QUERIES =====

export const list = query({
    args: {
        status: v.optional(
            v.union(
                v.literal("completed"),
                v.literal("pending_sync"),
                v.literal("cancelled")
            )
        ),
        cashierId: v.optional(v.string()),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        let sales = await ctx.db.query("sales").order("desc").collect();

        // Apply filters
        if (args.status) {
            sales = sales.filter((s) => s.status === args.status);
        }
        if (args.cashierId) {
            sales = sales.filter((s) => s.cashierId === args.cashierId);
        }
        if (args.startDate) {
            sales = sales.filter((s) => s.createdAt >= args.startDate!);
        }
        if (args.endDate) {
            sales = sales.filter((s) => s.createdAt <= args.endDate!);
        }

        // Limit results
        if (args.limit) {
            sales = sales.slice(0, args.limit);
        }

        return sales;
    },
});

export const getById = query({
    args: { id: v.id("sales") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const getByTicketNumber = query({
    args: { ticketNumber: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("sales")
            .withIndex("by_ticket", (q) => q.eq("ticketNumber", args.ticketNumber))
            .first();
    },
});

export const getTodayStats = query({
    args: { cashierId: v.optional(v.string()) },
    handler: async (ctx, args) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startOfDay = today.getTime();

        let sales = await ctx.db
            .query("sales")
            .filter((q) => q.gte(q.field("createdAt"), startOfDay))
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        if (args.cashierId) {
            sales = sales.filter((s) => s.cashierId === args.cashierId);
        }

        const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
        const totalCash = sales
            .filter((s) => s.paymentMethod === "cash")
            .reduce((sum, s) => sum + s.total, 0);
        const totalCard = sales
            .filter((s) => s.paymentMethod === "card")
            .reduce((sum, s) => sum + s.total, 0);

        return {
            salesCount: sales.length,
            totalSales,
            totalCash,
            totalCard,
            averageTicket: sales.length > 0 ? totalSales / sales.length : 0,
        };
    },
});

// ===== MUTATIONS =====

export const create = mutation({
    args: {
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
        subtotal: v.number(),
        tax: v.number(),
        total: v.number(),
        paymentMethod: v.union(
            v.literal("cash"),
            v.literal("card"),
            v.literal("mixed")
        ),
        amountPaid: v.number(),
        change: v.number(),
        cashierId: v.string(),
        cashierName: v.string(),
        status: v.optional(
            v.union(v.literal("completed"), v.literal("pending_sync"))
        ),
    },
    handler: async (ctx, args) => {
        // Generate ticket number: YYYYMMDD-XXXX
        const now = new Date();
        const datePrefix = now.toISOString().slice(0, 10).replace(/-/g, "");

        // Count today's sales to generate sequence
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todaySales = await ctx.db
            .query("sales")
            .filter((q) => q.gte(q.field("createdAt"), today.getTime()))
            .collect();

        const sequence = String(todaySales.length + 1).padStart(4, "0");
        const ticketNumber = `${datePrefix}-${sequence}`;

        // Create the sale
        const saleId = await ctx.db.insert("sales", {
            ticketNumber,
            items: args.items,
            subtotal: args.subtotal,
            tax: args.tax,
            total: args.total,
            paymentMethod: args.paymentMethod,
            amountPaid: args.amountPaid,
            change: args.change,
            status: args.status ?? "completed",
            cfdiStatus: "not_required",
            cashierId: args.cashierId,
            cashierName: args.cashierName,
            createdAt: Date.now(),
        });

        // Update product stock
        for (const item of args.items) {
            if (item.variantId) {
                const variant = await ctx.db.get(item.variantId);
                if (variant) {
                    await ctx.db.patch(item.variantId, {
                        stock: variant.stock - item.quantity,
                    });
                }
            } else {
                const product = await ctx.db.get(item.productId);
                if (product) {
                    await ctx.db.patch(item.productId, {
                        stock: product.stock - item.quantity,
                    });
                }
            }
        }

        return { saleId, ticketNumber };
    },
});

export const cancel = mutation({
    args: { id: v.id("sales") },
    handler: async (ctx, args) => {
        const sale = await ctx.db.get(args.id);
        if (!sale) throw new Error("Sale not found");

        // Restore stock
        for (const item of sale.items) {
            if (item.variantId) {
                const variant = await ctx.db.get(item.variantId);
                if (variant) {
                    await ctx.db.patch(item.variantId, {
                        stock: variant.stock + item.quantity,
                    });
                }
            } else {
                const product = await ctx.db.get(item.productId);
                if (product) {
                    await ctx.db.patch(item.productId, {
                        stock: product.stock + item.quantity,
                    });
                }
            }
        }

        // Mark as cancelled
        await ctx.db.patch(args.id, { status: "cancelled" });

        return args.id;
    },
});

export const markAsSynced = mutation({
    args: { id: v.id("sales") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            status: "completed",
            syncedAt: Date.now(),
        });
        return args.id;
    },
});
