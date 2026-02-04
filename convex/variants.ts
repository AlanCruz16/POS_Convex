import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ===== QUERIES =====

export const list = query({
    args: { productId: v.id("products") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("variants")
            .withIndex("by_product", (q) => q.eq("productId", args.productId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

export const getByBarcode = query({
    args: { barcode: v.string() },
    handler: async (ctx, args) => {
        const variant = await ctx.db
            .query("variants")
            .withIndex("by_barcode", (q) => q.eq("barcode", args.barcode))
            .first();

        if (!variant) return null;

        const product = await ctx.db.get(variant.productId);
        return { variant, product };
    },
});

// ===== MUTATIONS =====

export const create = mutation({
    args: {
        productId: v.id("products"),
        name: v.string(),
        sku: v.string(),
        barcode: v.optional(v.string()),
        priceModifier: v.number(),
        stock: v.number(),
    },
    handler: async (ctx, args) => {
        // Check that the product exists
        const product = await ctx.db.get(args.productId);
        if (!product) throw new Error("Product not found");

        // Mark product as having variants if not already
        if (!product.hasVariants) {
            await ctx.db.patch(args.productId, { hasVariants: true });
        }

        const variantId = await ctx.db.insert("variants", {
            productId: args.productId,
            name: args.name,
            sku: args.sku,
            barcode: args.barcode,
            priceModifier: args.priceModifier,
            stock: args.stock,
            isActive: true,
        });

        return variantId;
    },
});

export const update = mutation({
    args: {
        id: v.id("variants"),
        name: v.optional(v.string()),
        sku: v.optional(v.string()),
        barcode: v.optional(v.string()),
        priceModifier: v.optional(v.number()),
        stock: v.optional(v.number()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
        return id;
    },
});

export const remove = mutation({
    args: { id: v.id("variants") },
    handler: async (ctx, args) => {
        // Soft delete
        await ctx.db.patch(args.id, { isActive: false });
        return args.id;
    },
});

export const updateStock = mutation({
    args: {
        id: v.id("variants"),
        quantity: v.number(),
    },
    handler: async (ctx, args) => {
        const variant = await ctx.db.get(args.id);
        if (!variant) throw new Error("Variant not found");

        const newStock = variant.stock + args.quantity;
        if (newStock < 0) throw new Error("Insufficient stock");

        await ctx.db.patch(args.id, { stock: newStock });
        return { id: args.id, newStock };
    },
});
