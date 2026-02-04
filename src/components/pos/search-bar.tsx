"use client";

import { useState, useRef, useCallback } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SearchBarProps {
    onSearch: (query: string) => void;
    onBarcodeScan?: (barcode: string) => void;
    placeholder?: string;
}

export function SearchBar({
    onSearch,
    onBarcodeScan,
    placeholder = "Buscar producto o escanear código...",
}: SearchBarProps) {
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const barcodeBuffer = useRef("");
    const lastKeyTime = useRef(0);

    // Handle barcode scanner input (rapid key presses)
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            const now = Date.now();

            // Barcode scanners typically send characters very fast (< 50ms between keys)
            if (now - lastKeyTime.current < 50) {
                barcodeBuffer.current += e.key;
            } else {
                barcodeBuffer.current = e.key;
            }
            lastKeyTime.current = now;

            // Check for Enter key (barcode scanner typically ends with Enter)
            if (e.key === "Enter") {
                if (barcodeBuffer.current.length > 3) {
                    // Likely a barcode scan
                    const barcode = barcodeBuffer.current.replace("Enter", "");
                    onBarcodeScan?.(barcode);
                    setQuery("");
                } else if (query.trim()) {
                    onSearch(query.trim());
                }
                barcodeBuffer.current = "";
                e.preventDefault();
            }
        },
        [onSearch, onBarcodeScan, query]
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);
        // Trigger search on each keystroke for instant results
        onSearch(value);
    };

    const clearSearch = () => {
        setQuery("");
        onSearch("");
        inputRef.current?.focus();
    };

    return (
        <div className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="pl-10 pr-10 h-12 text-lg bg-white shadow-sm"
                autoComplete="off"
                autoFocus
            />
            {query && (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={clearSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                >
                    <X className="h-4 w-4" />
                </Button>
            )}
        </div>
    );
}
