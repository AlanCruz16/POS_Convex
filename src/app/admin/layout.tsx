"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Package,
    LayoutDashboard,
    Settings,
    LogOut,
    Store,
    History
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const navigation = [
        { name: "Inventario", href: "/admin/products", icon: Package },
        { name: "Ventas", href: "/admin/sales", icon: History },
        { name: "Configuración", href: "/admin/settings", icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r flex flex-col">
                <div className="h-16 flex items-center px-6 border-b">
                    <Store className="h-6 w-6 text-primary mr-2" />
                    <span className="font-bold text-lg">POS Admin</span>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link key={item.name} href={item.href}>
                                <Button
                                    variant={isActive ? "secondary" : "ghost"}
                                    className={`w-full justify-start ${isActive ? "bg-teal-50 text-teal-700 hover:bg-teal-100" : ""}`}
                                >
                                    <item.icon className="mr-2 h-4 w-4" />
                                    {item.name}
                                </Button>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t">
                    <Link href="/pos">
                        <Button variant="outline" className="w-full justify-start mb-2">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Ir al POS
                        </Button>
                    </Link>
                    <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50">
                        <LogOut className="mr-2 h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <div className="h-16 bg-white border-b flex items-center justify-between px-8">
                    <h1 className="text-xl font-semibold text-gray-800">
                        Administración
                    </h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">Admin User</span>
                        <div className="h-8 w-8 rounded-full bg-teal-100 border border-teal-200" />
                    </div>
                </div>
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
