"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function ConnectionStatus() {
    const isOnline = useOnlineStatus();

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={isOnline ? "online" : "offline"}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${isOnline
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
            >
                {isOnline ? (
                    <>
                        <Wifi className="h-4 w-4" />
                        <span>En línea</span>
                    </>
                ) : (
                    <>
                        <WifiOff className="h-4 w-4" />
                        <span>Modo Offline</span>
                    </>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
