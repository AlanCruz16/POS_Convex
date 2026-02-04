import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ===== QUERIES =====

export const list = query({
    args: {
        categoryId: v.optional(v.id("categories")),
        searchQuery: v.optional(v.string()),
        onlyActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        let products = await ctx.db.query("products").order("desc").collect();

        // Filter by active status
        if (args.onlyActive !== false) {
            products = products.filter((p) => p.isActive);
        }

        // Filter by category
        if (args.categoryId) {
            products = products.filter((p) => p.categoryId === args.categoryId);
        }

        // Search by name, SKU or barcode
        if (args.searchQuery) {
            const query = args.searchQuery.toLowerCase();
            products = products.filter(
                (p) =>
                    p.name.toLowerCase().includes(query) ||
                    p.sku.toLowerCase().includes(query) ||
                    p.barcode?.toLowerCase().includes(query)
            );
        }

        return products;
    },
});

export const getById = query({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const getByBarcode = query({
    args: { barcode: v.string() },
    handler: async (ctx, args) => {
        // First check products
        const product = await ctx.db
            .query("products")
            .withIndex("by_barcode", (q) => q.eq("barcode", args.barcode))
            .first();

        if (product) {
            return { type: "product" as const, data: product };
        }

        // Then check variants
        const variant = await ctx.db
            .query("variants")
            .withIndex("by_barcode", (q) => q.eq("barcode", args.barcode))
            .first();

        if (variant) {
            const parentProduct = await ctx.db.get(variant.productId);
            return { type: "variant" as const, data: variant, product: parentProduct };
        }

        return null;
    },
});

export const getWithVariants = query({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        const product = await ctx.db.get(args.id);
        if (!product) return null;

        const variants = await ctx.db
            .query("variants")
            .withIndex("by_product", (q) => q.eq("productId", args.id))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return { ...product, variants };
    },
});

// ===== MUTATIONS =====

export const create = mutation({
    args: {
        name: v.string(),
        description: v.optional(v.string()),
        sku: v.string(),
        barcode: v.optional(v.string()),
        categoryId: v.optional(v.id("categories")),
        basePrice: v.number(),
        unit: v.union(v.literal("piece"), v.literal("kg")),
        stock: v.number(),
        minStock: v.optional(v.number()),
        imageUrl: v.optional(v.string()),
        hasVariants: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        // Calculate price with IVA 16%
        const priceWithTax = Math.round(args.basePrice * 1.16 * 100) / 100;

        const productId = await ctx.db.insert("products", {
            name: args.name,
            description: args.description,
            sku: args.sku,
            barcode: args.barcode,
            categoryId: args.categoryId,
            basePrice: args.basePrice,
            priceWithTax,
            unit: args.unit,
            stock: args.stock,
            minStock: args.minStock,
            imageUrl: args.imageUrl,
            hasVariants: args.hasVariants ?? false,
            isActive: true,
        });

        return productId;
    },
});

export const update = mutation({
    args: {
        id: v.id("products"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        sku: v.optional(v.string()),
        barcode: v.optional(v.string()),
        categoryId: v.optional(v.id("categories")),
        basePrice: v.optional(v.number()),
        unit: v.optional(v.union(v.literal("piece"), v.literal("kg"))),
        stock: v.optional(v.number()),
        minStock: v.optional(v.number()),
        imageUrl: v.optional(v.string()),
        hasVariants: v.optional(v.boolean()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;

        // If basePrice is updated, recalculate priceWithTax
        if (updates.basePrice !== undefined) {
            (updates as Record<string, unknown>).priceWithTax =
                Math.round(updates.basePrice * 1.16 * 100) / 100;
        }

        await ctx.db.patch(id, updates);
        return id;
    },
});

export const remove = mutation({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        // Soft delete - just deactivate
        await ctx.db.patch(args.id, { isActive: false });
        return args.id;
    },
});

export const updateStock = mutation({
    args: {
        id: v.id("products"),
        quantity: v.number(), // Positive to add, negative to subtract
    },
    handler: async (ctx, args) => {
        const product = await ctx.db.get(args.id);
        if (!product) throw new Error("Product not found");

        const newStock = product.stock + args.quantity;
        if (newStock < 0) throw new Error("Insufficient stock");

        await ctx.db.patch(args.id, { stock: newStock });
        return { id: args.id, newStock };
    },
});
