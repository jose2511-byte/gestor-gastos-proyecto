# 📖 Libro de Cuentas — Gestor de Gastos Personales

Aplicación web para el registro y control de gastos e ingresos del día a día, desarrollada con **HTML5, CSS3 y JavaScript Vanilla** (sin frameworks ni librerías externas).

## Problema que resuelve

Llevar el control de en qué se va el dinero cada mes suele hacerse de forma desordenada. Esta app permite registrar cada movimiento, clasificarlo por categoría, editarlo o eliminarlo, buscar entre movimientos, ver el balance en tiempo real y detectar cuándo se supera un presupuesto mensual — todo persistido localmente en el navegador.

## Funcionalidades

- **CRUD completo**: crear, editar (click en cualquier renglón) y eliminar movimientos (con modal de confirmación).
- Clasificación por categoría con filtro por pestañas.
- Búsqueda de movimientos por descripción.
- Tres indicadores en tiempo real: ingresos, gastos y balance.
- Presupuesto mensual configurable con alerta visual al superarlo.
- Gráfico de gasto por categoría (monto y porcentaje del total), construido con JS y CSS puro.
- Exportación de movimientos a CSV.
- Validación de formulario con mensajes de error inline (sin `alert()`).
- Persistencia con `localStorage`.
- Diseño responsive y accesible (foco visible, `aria-live`, `prefers-reduced-motion`).

## Estructura del proyecto

```
gestor-gastos/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── utils.js      # funciones puras: formato, validación, CSV
│   ├── storage.js    # única capa que toca localStorage
│   └── app.js        # estado, render y eventos
└── README.md
```

La lógica está dividida en tres módulos con responsabilidad única: `utils.js` no depende del DOM ni de `localStorage`, `storage.js` es la única puerta de entrada a `localStorage`, y `app.js` conecta ambos con la interfaz.

## Cómo ejecutarlo

No requiere instalación ni dependencias. Abre `index.html` en cualquier navegador moderno.

## Tecnologías

- HTML5
- CSS3 (Grid, Flexbox, variables CSS, animaciones)
- JavaScript Vanilla (ES6+)
- Web Storage API (`localStorage`)

## Autor

Proyecto Final — Curso de Programación, U de Cataluña.
