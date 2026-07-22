/* ============================================
   App — estado de la aplicación, render y eventos.
   Depende de Utils y Storage (cargados antes que este archivo).
   ============================================ */

const CATEGORIAS = ['comida', 'transporte', 'vivienda', 'ocio', 'salud', 'otros'];

const state = {
  movimientos: Storage.cargarMovimientos(),
  categoriaActiva: 'todas',
  busqueda: '',
  editandoId: null,   // id del movimiento en edición, null si es nuevo
  idAEliminar: null    // id pendiente de confirmar borrado
};

// ---- Referencias al DOM ----
const dom = {
  form: document.getElementById('entry-form'),
  editId: document.getElementById('edit-id'),
  descInput: document.getElementById('desc-input'),
  amountInput: document.getElementById('amount-input'),
  typeInput: document.getElementById('type-input'),
  catInput: document.getElementById('cat-input'),
  dateInput: document.getElementById('date-input'),
  descError: document.getElementById('desc-error'),
  amountError: document.getElementById('amount-error'),
  submitBtn: document.getElementById('submit-btn'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  searchInput: document.getElementById('search-input'),
  exportBtn: document.getElementById('export-btn'),
  ledgerList: document.getElementById('ledger-list'),
  emptyState: document.getElementById('empty-state'),
  incomeAmount: document.getElementById('income-amount'),
  expenseAmount: document.getElementById('expense-amount'),
  balanceAmount: document.getElementById('balance-amount'),
  balanceStamp: document.getElementById('balance-stamp'),
  budgetInput: document.getElementById('budget-input'),
  budgetAlert: document.getElementById('budget-alert'),
  chart: document.getElementById('chart'),
  tabsNav: document.getElementById('tabs'),
  todayLabel: document.getElementById('today-label'),
  modalOverlay: document.getElementById('modal-overlay'),
  modalCancel: document.getElementById('modal-cancel'),
  modalConfirm: document.getElementById('modal-confirm')
};

// ============================================
// RENDER
// ============================================
function render() {
  renderLedger();
  renderStamps();
  renderChart();
  renderBudgetAlert();
}

function movimientosFiltrados() {
  return state.movimientos.filter(m => {
    const pasaCategoria = state.categoriaActiva === 'todas' || m.categoria === state.categoriaActiva;
    const pasaBusqueda = m.descripcion.toLowerCase().includes(state.busqueda.toLowerCase());
    return pasaCategoria && pasaBusqueda;
  });
}

function renderLedger() {
  const filtrados = movimientosFiltrados();
  dom.ledgerList.innerHTML = '';
  dom.emptyState.style.display = filtrados.length === 0 ? 'block' : 'none';

  [...filtrados].reverse().forEach(mov => {
    const li = document.createElement('li');
    li.dataset.id = mov.id;
    if (mov.id === state.editandoId) li.classList.add('editing');
    li.innerHTML = `
      <span class="cell-desc">${Utils.escapeHTML(mov.descripcion)}</span>
      <span class="cell-cat">${mov.categoria}</span>
      <span class="cell-date">${Utils.fechaLegible(mov.fecha)}</span>
      <span class="cell-amount ${mov.tipo}">${mov.tipo === 'gasto' ? '−' : '+'} ${Utils.formatearMoneda(mov.monto)}</span>
      <button class="delete-btn" data-id="${mov.id}" aria-label="Eliminar movimiento">✕</button>
    `;
    dom.ledgerList.appendChild(li);
  });
}

function calcularTotales() {
  return state.movimientos.reduce((acc, m) => {
    if (m.tipo === 'ingreso') acc.ingresos += m.monto;
    else acc.gastos += m.monto;
    return acc;
  }, { ingresos: 0, gastos: 0 });
}

function renderStamps() {
  const { ingresos, gastos } = calcularTotales();
  const balance = ingresos - gastos;

  dom.incomeAmount.textContent = Utils.formatearMoneda(ingresos);
  dom.expenseAmount.textContent = Utils.formatearMoneda(gastos);
  dom.balanceAmount.textContent = Utils.formatearMoneda(balance);

  dom.balanceStamp.classList.toggle('positive', balance >= 0);
  dom.balanceStamp.classList.toggle('negative', balance < 0);
}

function renderChart() {
  const porCategoria = {};
  CATEGORIAS.forEach(c => porCategoria[c] = 0);

  state.movimientos
    .filter(m => m.tipo === 'gasto')
    .forEach(m => { porCategoria[m.categoria] = (porCategoria[m.categoria] || 0) + m.monto; });

  const totalGastos = Object.values(porCategoria).reduce((a, b) => a + b, 0);
  const maxValor = Math.max(...Object.values(porCategoria), 1);

  dom.chart.innerHTML = '';
  CATEGORIAS.forEach(cat => {
    const valor = porCategoria[cat];
    const porcentajeBarra = (valor / maxValor) * 100;
    const porcentajeTotal = totalGastos ? Math.round((valor / totalGastos) * 100) : 0;

    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML = `
      <span class="label">${cat}</span>
      <span class="chart-bar-track"><span class="chart-bar-fill" style="width:${porcentajeBarra}%"></span></span>
      <span class="value">${Utils.formatearMoneda(valor)} · ${porcentajeTotal}%</span>
    `;
    dom.chart.appendChild(row);
  });
}

function renderBudgetAlert() {
  const presupuesto = Storage.cargarPresupuesto();
  if (!presupuesto) { dom.budgetAlert.hidden = true; return; }

  const { gastos } = calcularTotales();
  if (gastos > presupuesto) {
    dom.budgetAlert.hidden = false;
    dom.budgetAlert.textContent = `Te pasaste del presupuesto mensual por ${Utils.formatearMoneda(gastos - presupuesto)}.`;
  } else {
    dom.budgetAlert.hidden = true;
  }
}

// ============================================
// FORMULARIO: crear / editar
// ============================================
function limpiarErrores() {
  dom.descError.textContent = '';
  dom.amountError.textContent = '';
  dom.descInput.classList.remove('invalid');
  dom.amountInput.classList.remove('invalid');
}

function mostrarErrores(errores) {
  if (errores.descripcion) {
    dom.descError.textContent = errores.descripcion;
    dom.descInput.classList.add('invalid');
  }
  if (errores.monto) {
    dom.amountError.textContent = errores.monto;
    dom.amountInput.classList.add('invalid');
  }
}

function entrarModoEdicion(mov) {
  state.editandoId = mov.id;
  dom.editId.value = mov.id;
  dom.descInput.value = mov.descripcion;
  dom.amountInput.value = mov.monto;
  dom.typeInput.value = mov.tipo;
  dom.catInput.value = mov.categoria;
  dom.dateInput.value = mov.fecha;
  dom.submitBtn.textContent = 'Guardar cambios';
  dom.cancelEditBtn.hidden = false;
  dom.descInput.focus();
  renderLedger();
}

function salirModoEdicion() {
  state.editandoId = null;
  dom.form.reset();
  dom.editId.value = '';
  dom.dateInput.value = Utils.fechaHoy();
  dom.submitBtn.textContent = 'Anotar';
  dom.cancelEditBtn.hidden = true;
  limpiarErrores();
}

dom.form.addEventListener('submit', (e) => {
  e.preventDefault();
  limpiarErrores();

  const datos = {
    descripcion: dom.descInput.value.trim(),
    monto: dom.amountInput.value
  };

  const { valido, errores } = Utils.validarMovimiento(datos);
  if (!valido) {
    mostrarErrores(errores);
    return;
  }

  const fecha = dom.dateInput.value || Utils.fechaHoy();

  if (state.editandoId) {
    // Actualizar movimiento existente
    const idx = state.movimientos.findIndex(m => m.id === state.editandoId);
    if (idx !== -1) {
      state.movimientos[idx] = {
        ...state.movimientos[idx],
        descripcion: datos.descripcion,
        monto: Number(dom.amountInput.value),
        tipo: dom.typeInput.value,
        categoria: dom.catInput.value,
        fecha
      };
    }
  } else {
    // Crear movimiento nuevo
    state.movimientos.push({
      id: Utils.generarId(),
      descripcion: datos.descripcion,
      monto: Number(dom.amountInput.value),
      tipo: dom.typeInput.value,
      categoria: dom.catInput.value,
      fecha
    });
  }

  Storage.guardarMovimientos(state.movimientos);
  salirModoEdicion();
  render();
});

dom.cancelEditBtn.addEventListener('click', salirModoEdicion);

// Click en un renglón (fuera del botón eliminar) entra en modo edición
dom.ledgerList.addEventListener('click', (e) => {
  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    abrirModalBorrado(deleteBtn.dataset.id);
    return;
  }
  const li = e.target.closest('li[data-id]');
  if (!li) return;
  const mov = state.movimientos.find(m => m.id === li.dataset.id);
  if (mov) entrarModoEdicion(mov);
});

// ============================================
// MODAL DE CONFIRMACIÓN DE BORRADO
// ============================================
function abrirModalBorrado(id) {
  state.idAEliminar = id;
  dom.modalOverlay.hidden = false;
  dom.modalConfirm.focus();
}

function cerrarModalBorrado() {
  state.idAEliminar = null;
  dom.modalOverlay.hidden = true;
}

dom.modalCancel.addEventListener('click', cerrarModalBorrado);
dom.modalOverlay.addEventListener('click', (e) => {
  if (e.target === dom.modalOverlay) cerrarModalBorrado();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dom.modalOverlay.hidden) cerrarModalBorrado();
});

dom.modalConfirm.addEventListener('click', () => {
  if (!state.idAEliminar) return;
  state.movimientos = state.movimientos.filter(m => m.id !== state.idAEliminar);
  Storage.guardarMovimientos(state.movimientos);
  if (state.editandoId === state.idAEliminar) salirModoEdicion();
  cerrarModalBorrado();
  render();
});

// ============================================
// FILTROS: categoría y búsqueda
// ============================================
dom.tabsNav.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  dom.tabsNav.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  state.categoriaActiva = tab.dataset.cat;
  renderLedger();
});

dom.searchInput.addEventListener('input', () => {
  state.busqueda = dom.searchInput.value;
  renderLedger();
});

// ============================================
// PRESUPUESTO
// ============================================
dom.budgetInput.addEventListener('input', () => {
  Storage.guardarPresupuesto(Number(dom.budgetInput.value) || 0);
  renderBudgetAlert();
});

// ============================================
// EXPORTAR CSV
// ============================================
dom.exportBtn.addEventListener('click', () => {
  if (state.movimientos.length === 0) return;
  const csv = Utils.aCSV(state.movimientos);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `movimientos-${Utils.fechaHoy()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

// ============================================
// INICIALIZACIÓN
// ============================================
function init() {
  dom.budgetInput.value = Storage.cargarPresupuesto() || '';
  dom.dateInput.value = Utils.fechaHoy();
  dom.todayLabel.textContent = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  render();
}

init();
