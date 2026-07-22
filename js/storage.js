/* ============================================
   Storage — única capa que toca localStorage.
   El resto de la app nunca llama a localStorage directo.
   ============================================ */

const Storage = {
  MOVIMIENTOS_KEY: 'libro-cuentas-movimientos',
  BUDGET_KEY: 'libro-cuentas-presupuesto',

  cargarMovimientos() {
    try {
      const guardado = localStorage.getItem(this.MOVIMIENTOS_KEY);
      const datos = guardado ? JSON.parse(guardado) : [];
      return Array.isArray(datos) ? datos : [];
    } catch (err) {
      console.error('No se pudieron leer los movimientos guardados:', err);
      return [];
    }
  },

  guardarMovimientos(movimientos) {
    try {
      localStorage.setItem(this.MOVIMIENTOS_KEY, JSON.stringify(movimientos));
    } catch (err) {
      console.error('No se pudo guardar el movimiento:', err);
    }
  },

  cargarPresupuesto() {
    return Number(localStorage.getItem(this.BUDGET_KEY)) || 0;
  },

  guardarPresupuesto(valor) {
    localStorage.setItem(this.BUDGET_KEY, String(valor));
  }
};
