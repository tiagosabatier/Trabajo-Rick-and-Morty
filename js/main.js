/**
 * main.js — Lógica principal y manejo de eventos
 * Coordina las funciones de api.js y ui.js.
 *
 * Flujo principal:
 * 1. Al cargar la página → loadCharacters(1)
 * 2. Al buscar/filtrar → resetear a página 1 y cargar
 * 3. Botones Anterior/Siguiente → cargar página correspondiente
 */

// ── Estado de la aplicación ───────────────────────────────────────────────────
// Guardamos el estado global acá para no depender de variables sueltas
const appState = {
  currentPage: 1,       // Página actual mostrada
  totalPages:  1,       // Total de páginas disponibles
  filters: {            // Filtros activos
    name:    '',
    status:  '',
    species: '',
    gender:  '',
  }
};


// ── Referencias a controles de filtros ───────────────────────────────────────
const inputName     = document.getElementById('input-name');
const selectStatus  = document.getElementById('select-status');
const selectGender  = document.getElementById('select-gender');
const selectSpecies = document.getElementById('select-species');
const btnSearch     = document.getElementById('btn-search');
const btnReset      = document.getElementById('btn-reset');


// ── Función principal de carga ────────────────────────────────────────────────

/**
 * loadCharacters
 * Carga los personajes para la página y filtros dados,
 * actualiza el estado y llama a las funciones de UI.
 *
 * @param {number} page    - Número de página a cargar
 * @param {object} filters - Filtros a aplicar
 */
async function loadCharacters(page = 1, filters = {}) {
  // Mostrar loader mientras carga
  showLoader();

  try {
    // Llamar a la API (definida en api.js)
    const data = await fetchCharacters(page, filters);

    // Si no hay resultados
    if (data.results.length === 0) {
      hideLoader();
      showError('No se encontraron personajes con esos filtros. Probá con otros criterios.');
      updatePagination(1, 0, null, null);
      updateResultsCount(0);
      return;
    }

    // Actualizar estado de la app
    appState.currentPage = page;
    appState.totalPages  = data.info.pages;

    // Actualizar la UI
    hideLoader();
    hideError();
    renderCharacters(data.results);
    updatePagination(page, data.info.pages, data.info.next, data.info.prev);
    updateResultsCount(data.info.count);

    // Scroll al tope cuando cambia la página
    window.scrollTo({ top: 0, behavior: 'smooth' });

  } catch (error) {
    // Si hay error de red u otro problema inesperado
    hideLoader();
    showError('Hubo un error al conectar con la API. Revisá tu conexión e intentá de nuevo.');
    console.error('Error al cargar personajes:', error);
  }
}


// ── Leer filtros actuales del DOM ─────────────────────────────────────────────

/**
 * getFiltersFromDOM
 * Lee los valores actuales de los controles de filtro y los devuelve.
 * @returns {object} - { name, status, species, gender }
 */
function getFiltersFromDOM() {
  return {
    name:    inputName.value,
    status:  selectStatus.value,
    species: selectSpecies.value,
    gender:  selectGender.value,
  };
}


// ── Eventos de filtros ────────────────────────────────────────────────────────

// Al hacer click en BUSCAR → página 1 con filtros
btnSearch.addEventListener('click', () => {
  appState.filters = getFiltersFromDOM();
  loadCharacters(1, appState.filters);
});

// Buscar también al presionar Enter en el campo nombre
inputName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    appState.filters = getFiltersFromDOM();
    loadCharacters(1, appState.filters);
  }
});

// Botón RESET → limpiar filtros y volver a página 1
btnReset.addEventListener('click', () => {
  // Limpiar controles visuales
  inputName.value      = '';
  selectStatus.value   = '';
  selectSpecies.value  = '';
  selectGender.value   = '';

  // Limpiar estado interno
  appState.filters = { name: '', status: '', species: '', gender: '' };

  // Recargar desde el principio
  loadCharacters(1, appState.filters);
});


// ── Eventos de paginación ─────────────────────────────────────────────────────

// Botón ANTERIOR → página - 1
btnPrev.addEventListener('click', () => {
  if (appState.currentPage > 1) {
    loadCharacters(appState.currentPage - 1, appState.filters);
  }
});

// Botón SIGUIENTE → página + 1
btnNext.addEventListener('click', () => {
  if (appState.currentPage < appState.totalPages) {
    loadCharacters(appState.currentPage + 1, appState.filters);
  }
});


// ── Carga inicial ─────────────────────────────────────────────────────────────
// Ejecutar al cargar la página
loadCharacters(1);