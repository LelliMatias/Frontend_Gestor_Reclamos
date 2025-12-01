
# 💻 ResolvIT - Frontend Client

Interfaz de usuario moderna y reactiva para el Sistema de Gestión de Reclamos ResolvIT. Construida con **React**, **Vite** y **Tailwind CSS**, utilizando la librería de componentes **HeroUI (NextUI)**.

## ✨ Funcionalidades

- **Dashboard Interactivo:** Gráficos en tiempo real con Chart.js (Tendencias, Distribución, KPIs).
- **Gestión de Reclamos:**
    - Bandeja de entrada con filtros y pestañas.
    - Detalle con línea de tiempo (Timeline) y chat interno.
    - Carga de evidencias y resolución de casos.
- **Gestión Administrativa:** ABM de Clientes, Proyectos y Usuarios (solo Admin).
- **Reportes:** Filtrado avanzado y exportación a CSV.
- **Feedback Público:** Interfaz externa para calificación de clientes.
- **UX/UI:** Modo Oscuro/Claro y diseño responsivo.

## 🛠️ Stack Tecnológico

- **Core:** [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/).
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/) + [HeroUI (NextUI)](https://nextui.org/).
- **Estado:** [Zustand](https://github.com/pmndrs/zustand) (con persistencia).
- **Formularios:** [React Hook Form](https://react-hook-form.com/).
- **Gráficos:** [Chart.js](https://www.chartjs.org/) + react-chartjs-2.
- **HTTP Client:** Axios.

## 🚀 Instalación y Configuración

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Configuración de Entorno:**
    (Opcional) Si el backend no corre en el puerto 3000, ajusta la `baseURL` en `src/config/api.ts`.

## ▶️ Ejecución

Inicia el servidor de desarrollo:

```bash
npm run dev