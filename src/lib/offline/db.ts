import Dexie, { type Table } from "dexie";

// Types for offline storage
export interface OfflineProduct {
    id?: number;
    convexId: string;
    name: string;
    sku: string;
    barcode?: string;
    basePrice: number;
    priceWithTax: number;
    unit: "piece" | "kg";
    stock: number;
    categoryId?: string;
    hasVariants: boolean;
    isActive: boolean;
    syncedAt: number;
}

export interface OfflineVariant {
    id?: number;
    convexId: string;
    productId: string;
    name: string;
    sku: string;
    barcode?: string;
    priceModifier: number;
    stock: number;
    isActive: boolean;
    syncedAt: number;
}

export interface PendingSale {
    id?: number;
    tempId: string;
    items: {
        productId: string;
        variantId?: string;
        name: string;
        quantity: number;
        unit: "piece" | "kg";
        unitPrice: number;
        subtotal: number;
        tax: number;
        total: number;
    }[];
    subtotal: number;
    tax: number;
    total: number;
    paymentMethod: "cash" | "card" | "mixed";
    amountPaid: number;
    change: number;
    cashierId: string;
    cashierName: string;
    createdAt: number;
    status: "pending_sync";
}

export interface OfflineCategory {
    id?: number;
    convexId: string;
    name: string;
    color?: string;
    icon?: string;
    isActive: boolean;
    syncedAt: number;
}

// Dexie database class
class POSDatabase extends Dexie {
    products!: Table<OfflineProduct>;
    variants!: Table<OfflineVariant>;
    pendingSales!: Table<PendingSale>;
    categories!: Table<OfflineCategory>;

    constructor() {
        super("POSRetailMX");

        this.version(1).stores({
            products: "++id, convexId, sku, barcode, name, categoryId",
            variants: "++id, convexId, productId, sku, barcode",
            pendingSales: "++id, tempId, createdAt, status",
            categories: "++id, convexId, name",
        });
    }
}

// Singleton instance
export const db = new POSDatabase();

// Helper functions for offline operations
export const offlineStorage = {
    // Products
    async syncProducts(products: Omit<OfflineProduct, "id">[]) {
        await db.transaction("rw", db.products, async () => {
            await db.products.clear();
            await db.products.bulkAdd(products);
        });
    },

    async getProduct(convexId: string) {
        return db.products.where("convexId").equals(convexId).first();
    },

    async searchProducts(query: string) {
        const q = query.toLowerCase();
        return db.products
            .filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.sku.toLowerCase().includes(q) ||
                    (p.barcode?.toLowerCase().includes(q) ?? false)
            )
            .toArray();
    },

    async getProductByBarcode(barcode: string) {
        return db.products.where("barcode").equals(barcode).first();
    },

    // Variants
    async syncVariants(variants: Omit<OfflineVariant, "id">[]) {
        await db.transaction("rw", db.variants, async () => {
            await db.variants.clear();
            await db.variants.bulkAdd(variants);
        });
    },

    async getVariantsByProduct(productId: string) {
        return db.variants.where("productId").equals(productId).toArray();
    },

    // Categories
    async syncCategories(categories: Omit<OfflineCategory, "id">[]) {
        await db.transaction("rw", db.categories, async () => {
            await db.categories.clear();
            await db.categories.bulkAdd(categories);
        });
    },

    // Pending Sales
    async addPendingSale(sale: Omit<PendingSale, "id">) {
        return db.pendingSales.add(sale);
    },

    async getPendingSales() {
        return db.pendingSales.where("status").equals("pending_sync").toArray();
    },

    async removePendingSale(tempId: string) {
        return db.pendingSales.where("tempId").equals(tempId).delete();
    },

    async getPendingSalesCount() {
        return db.pendingSales.count();
    },
};
