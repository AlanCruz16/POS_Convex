# 📄 Masterplan: Sistema Operativo para Retail Mexicano (POS 2026)

## 1. Resumen Ejecutivo
Este proyecto redefine el punto de venta para el mercado de PyMEs en México. No es solo una herramienta de registro de ventas, sino un **Sistema Operativo Fiscal y Operativo** diseñado para usuarios sin experiencia técnica. El sistema garantiza la continuidad del negocio mediante una arquitectura **Offline-First**, integración profunda con **Mercado Pago** y un **Escudo Fiscal (CFDI 4.0)** automatizado que previene errores ante el SAT.

---

## 2. Stack Tecnológico (The Power Trio)

### **Frontend & UI/UX**
- **Next.js 16 (App Router):** Aprovechando *Server Actions* para validaciones fiscales y *Streaming* para una interfaz ultra-reactiva.
- **Tailwind CSS + Shadcn/ui:** Interfaz moderna, minimalista y de alto contraste.
- **Framer Motion:** Micro-interacciones sutiles para feedback visual de éxito en cobros y timbrado.

### **Backend & Data**
- **Convex:** Base de datos principal reactiva. Maneja la sincronización en tiempo real de inventarios y ventas entre múltiples cajas.
- **Supabase:** - **Auth:** Gestión de roles (Administrador / Cajero).
    - **Storage:** Almacén de archivos XML y PDF (facturas).
    - **Audit Logs:** Historial de movimientos de inventario de largo plazo.

### **Offline Resilience (Offline Savior)**
- **PWA (Progressive Web App):** Instalable en tablets y laptops.
- **Dexie.js (IndexedDB):** Persistencia local para catálogos y cola de ventas cuando falla el internet.

---

## 3. Estrategia de Diseño: "Zen Retail"
El objetivo es **Zero-Learning Curve** (aprendizaje inmediato).
- **Simplicidad Radical:** El flujo de venta se completa en un máximo de 3 toques.
- **Jerarquía Visual:** Botón de "Cobrar" siempre destacado y de fácil acceso táctil (mínimo 48px).
- **Feedback Sensorial:** Estados visuales claros para conexión (Verde) y modo offline (Ámbar).

---

## 4. Pilares Operativos

### **A. Protocolo "Offline Savior"**
- El sistema opera 100% localmente si detecta pérdida de conexión.
- Las ventas se guardan en el "Fiscal Queue" local (IndexedDB).
- Al recuperar conexión, un *Background Sync* sincroniza las ventas con Convex y dispara las solicitudes de timbrado pendientes.

### **B. Escudo Fiscal (CFDI 4.0)**
- **Constancia Scanner:** Scanner de QR integrado que utiliza un *Server Action* de Next.js para parsear datos fiscales y validar el RFC contra la LCO (Lista de Contribuyentes Obligados).
- **PAC Integration:** Conexión nativa con **SW Sapien** (Primario) y **Finkok** (Failover).
- **Facturación Silenciosa:** Generación de tickets al público general y facturas nominativas con un solo clic, con envío automático por email/WhatsApp.

### **C. Pagos con Mercado Pago (Day 1)**
- **Cloud-to-Device:** Integración vía **Point API**. El POS envía el monto directamente a la terminal física sin cables ni bluetooth.
- **Webhook Sync:** El sistema confirma el pago mediante webhooks, cerrando la venta automáticamente y asegurando que el flujo de dinero en caja coincida con el sistema.

---

## 5. Flujos de Trabajo (Workflows)

1. **Venta Rápida:**
   - Selección de producto -> Selección de método de pago (MP Point) -> Confirmación visual -> Impresión de ticket.
2. **Registro de Cliente:**
   - Escaneo de QR de Constancia -> Validación automática -> Guardado en Supabase para futuras ventas.
3. **Cierre de Caja:**
   - Reporte automático de ventas del día -> Generación de Factura Global del día según lineamientos de CFDI 4.0.

---

## 6. Hoja de Ruta (Roadmap)

### **Fase 1: MVP (Lanzamiento)**
- Dashboard de ventas minimalista.
- Integración con Mercado Pago Point.
- Gestión de inventario básico y sincronización con Convex.
- Facturación individual básica y soporte PWA (Offline).

### **Fase 2: Optimización Fiscal**
- Automatización de Factura Global diaria.
- Panel de analíticas de ventas y rendimiento de inventario.
- Módulo de devoluciones y notas de crédito.

### **Fase 3: Ecosistema Extendido**
- Kiosko de auto-facturación vía QR para clientes.
- Integración de notificaciones vía WhatsApp para tickets digitales.
- Multi-sucursal con administración centralizada.

---

## 7. Notas de Arquitectura
- **Seguridad:** Todas las llaves de API (PAC, Mercado Pago) se manejan en variables de entorno seguras y nunca se exponen al cliente.
- **Escalabilidad:** Al usar servicios *Serverless* (Convex/Supabase/Next.js), el sistema escala de 1 a 1,000 tiendas sin necesidad de re-infraestructura.