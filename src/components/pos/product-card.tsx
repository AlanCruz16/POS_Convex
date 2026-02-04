"use client";

import { motion } from "framer-motion";
import { Plus, Package } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface ProductCardProps {
    id: string;
    name: string;
    price: number;
    priceWithTax: number;
    unit: "piece" | "kg";
    stock: number;
    imageUrl?: string;
    hasVariants?: boolean;
    onSelect: (id: string) => void;
}

export function ProductCard({
    id,
    name,
    priceWithTax,
    unit,
    stock,
    imageUrl,
    hasVariants,
    onSelect,
}: ProductCardProps) {
    const isOutOfStock = stock <= 0;

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
        >
            <Card
                className={`relative overflow-hidden cursor-pointer h-36 flex flex-col justify-between p-3 
          ${isOutOfStock ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg hover:border-primary/30"}
          transition-all duration-200`}
                onClick={() => !isOutOfStock && onSelect(id)}
            >
                {/* Product Image or Placeholder */}
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h3 className="font-medium text-sm leading-tight line-clamp-2">
                            {name}
                        </h3>
                        {hasVariants && (
                            <Badge variant="secondary" className="text-xs mt-1">
                                Variantes
                            </Badge>
                        )}
                    </div>
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={name}
                            className="w-12 h-12 rounded object-cover ml-2"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded bg-muted flex items-center justify-center ml-2">
                            <Package className="w-6 h-6 text-muted-foreground" />
                        </div>
                    )}
                </div>

                {/* Price and Stock */}
                <div className="flex items-end justify-between mt-2">
                    <div>
                        <p className="text-lg font-bold text-primary">
                            ${priceWithTax.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {unit === "kg" ? "por kg" : "por pieza"}
                        </p>
                    </div>
                    <div className="flex items-center gap-1">
                        {isOutOfStock ? (
                            <Badge variant="destructive" className="text-xs">
                                Agotado
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="text-xs">
                                {stock} {unit === "kg" ? "kg" : "disp."}
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Add indicator */}
                {!isOutOfStock && (
                    <motion.div
                        className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 opacity-0 group-hover:opacity-100"
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                    >
                        <Plus className="w-4 h-4" />
                    </motion.div>
                )}
            </Card>
        </motion.div>
    );
}
