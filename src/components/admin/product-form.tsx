"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

interface ProductFormData {
    name: string;
    sku: string;
    barcode: string;
    basePrice: number;
    stock: number;
    minStock: number;
    unit: "piece" | "kg";
    description: string;
    categoryId: string;
}

interface ProductFormProps {
    productId?: string;
    onSuccess: () => void;
}

export function ProductForm({ productId, onSuccess }: ProductFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const createProduct = useMutation(api.products.create);
    const updateProduct = useMutation(api.products.update);

    // Fetch product data if editing
    const existingProduct = useQuery(api.products.getById,
        productId ? { id: productId as any } : "skip"
    );

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormData>({
        defaultValues: {
            unit: "piece",
            minStock: 5,
        }
    });

    // Load existing data into form
    useEffect(() => {
        if (existingProduct) {
            reset({
                name: existingProduct.name,
                sku: existingProduct.sku,
                barcode: existingProduct.barcode || "",
                basePrice: existingProduct.basePrice,
                stock: existingProduct.stock,
                minStock: existingProduct.minStock || 5,
                unit: existingProduct.unit as "piece" | "kg",
                description: existingProduct.description || "",
                categoryId: existingProduct.categoryId as string || "",
            });
        }
    }, [existingProduct, reset]);

    const onSubmit = async (data: ProductFormData) => {
        setIsLoading(true);
        try {
            if (productId) {
                await updateProduct({
                    id: productId as any,
                    ...data,
                    basePrice: Number(data.basePrice),
                    stock: Number(data.stock),
                    minStock: Number(data.minStock),
                    barcode: data.barcode || undefined,
                    categoryId: data.categoryId ? (data.categoryId as any) : undefined,
                });
                toast.success("Producto actualizado correctamente");
            } else {
                await createProduct({
                    ...data,
                    basePrice: Number(data.basePrice),
                    stock: Number(data.stock),
                    minStock: Number(data.minStock),
                    barcode: data.barcode || undefined,
                    categoryId: data.categoryId ? (data.categoryId as any) : undefined,
                });
                toast.success("Producto creado correctamente");
            }
            onSuccess();
        } catch (error) {
            toast.error("Error al guardar el producto");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    if (productId && !existingProduct) {
        return <div className="p-4 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto" /></div>;
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="name">Nombre del Producto</Label>
                    <Input
                        id="name"
                        {...register("name", { required: "El nombre es obligatorio" })}
                    />
                    {errors.name && <span className="text-sm text-red-500">{errors.name.message}</span>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="sku">SKU (Código Interno)</Label>
                    <Input
                        id="sku"
                        {...register("sku", { required: "El SKU es obligatorio" })}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="barcode">Código de Barras</Label>
                    <Input
                        id="barcode"
                        {...register("barcode")}
                        placeholder="Escanea o escribe..."
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="basePrice">Precio Base (Sin IVA)</Label>
                    <Input
                        id="basePrice"
                        type="number"
                        step="0.01"
                        {...register("basePrice", { required: true, min: 0 })}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="unit">Unidad de Medida</Label>
                    <Select
                        onValueChange={(val) => setValue("unit", val as "piece" | "kg")}
                        defaultValue={existingProduct?.unit || "piece"}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="piece">Pieza / Unidad</SelectItem>
                            <SelectItem value="kg">Kilogramo / Granel</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="stock">Stock Actual</Label>
                    <Input
                        id="stock"
                        type="number"
                        step={0.01}
                        {...register("stock", { required: true, min: 0 })}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="minStock">Alerta Stock Bajo</Label>
                    <Input
                        id="minStock"
                        type="number"
                        {...register("minStock", { min: 0 })}
                    />
                </div>

                <div className="space-y-2 col-span-2">
                    <Label htmlFor="description">Descripción (Opcional)</Label>
                    <Textarea
                        id="description"
                        {...register("description")}
                        className="h-20"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onSuccess}
                    disabled={isLoading}
                >
                    Cancelar
                </Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Guardando...
                        </>
                    ) : (
                        productId ? 'Actualizar Producto' : 'Crear Producto'
                    )}
                </Button>
            </div>
        </form>
    );
}
