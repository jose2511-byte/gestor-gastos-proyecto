/* ============================================
   Utils — funciones puras de formato y validación
   No dependen del DOM ni de localStorage.
   ============================================ */

const Utils = {
  formatearMoneda(valor) {
    return '$' + Math.round(valor).toLocaleString('es-CO');
  },

  generarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  fechaHoy() {
    return new Date().toISOString().slice(0, 10);
  },

  fechaLegible(iso) {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  },

  escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  /**
   * Valida los datos crudos de un movimiento.
   * Devuelve { valido, errores } donde errores es { descripcion, monto }
   */
  validarMovimiento({ descripcion, monto }) {
    const errores = {};

    if (!descripcion || !descripcion.trim()) {
      errores.descripcion = 'Escribe una descripción.';
    } else if (descripcion.trim().length < 2) {
      errores.descripcion = 'Muy corta, sé más específico.';
    }

    const montoNum = Number(monto);
    if (!monto || Number.isNaN(montoNum)) {
      errores.monto = 'Ingresa un monto.';
    } else if (montoNum <= 0) {
      errores.monto = 'Debe ser mayor a cero.';
    }

    return { valido: Object.keys(errores).length === 0, errores };
  },

  /**
   * Convierte la lista de movimientos a texto CSV.
   */
  aCSV(movimientos) {
    const encabezado = ['Descripcion', 'Tipo', 'Categoria', 'Fecha', 'Monto'];
    const filas = movimientos.map(m => [
      `"${m.descripcion.replace(/"/g, '""')}"`,
      m.tipo,
      m.categoria,
      m.fecha,
      m.monto
    ].join(','));
    return [encabezado.join(','), ...filas].join('\n');
  }
};
