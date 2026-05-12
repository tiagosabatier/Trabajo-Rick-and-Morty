/**
 * ui.js — Funciones que manipulan el DOM
 * Nada de lógica de negocio acá: solo renderizado y actualización de la interfaz.
 */

// ── Referencias a los elementos del DOM ──────────────────────────────────────
const grid          = document.getElementById('characters-grid');
const loader        = document.getElementById('loader');
const errorMsg      = document.getElementById('error-msg');
const errorText     = document.getElementById('error-text');
const resultsCount  = document.getElementById('results-count');
const pageInfo      = document.getElementById('page-info');
const btnPrev       = document.getElementById('btn-prev');
const btnNext       = document.getElementById('btn-next');
const modalOverlay  = document.getElementById('modal-overlay');
const modalContent  = document.getElementById('modal-content');
const modalClose    = document.getElementById('modal-close');


// ── Loader ────────────────────────────────────────────────────────────────────

/** Muestra el spinner de carga y oculta el resto */
function showLoader() {
  loader.classList.remove('hidden');
  grid.classList.add('hidden');
  errorMsg.classList.add('hidden');
}

/** Oculta el spinner */
function hideLoader() {
  loader.classList.add('hidden');
}


// ── Mensajes de error ─────────────────────────────────────────────────────────

/**
 * Muestra el mensaje de error con un texto personalizado.
 * @param {string} message - Texto a mostrar
 */
function showError(message = 'No se encontraron personajes con esos filtros.') {
  errorMsg.classList.remove('hidden');
  errorText.textContent = message;
  grid.classList.add('hidden');
}

/** Oculta el mensaje de error */
function hideError() {
  errorMsg.classList.add('hidden');
}


// ── Grid de personajes ────────────────────────────────────────────────────────

/**
 * Renderiza las cards de personajes en el grid.
 * @param {Array} characters - Array de objetos personaje de la API
 */
function renderCharacters(characters) {
  // Limpiar el grid antes de renderizar
  grid.innerHTML = '';
  grid.classList.remove('hidden');

  // Recorrer cada personaje y crear su card
  characters.forEach((char, index) => {
    const card = createCharacterCard(char, index);
    grid.appendChild(card);
  });
}

/**
 * Crea el elemento HTML de una card de personaje.
 * @param {object} char  - Datos del personaje
 * @param {number} index - Índice para animación escalonada
 * @returns {HTMLElement}
 */
function createCharacterCard(char, index) {
  // Determinar clase CSS del estado
  const statusClass = char.status.toLowerCase() === 'alive'
    ? 'alive'
    : char.status.toLowerCase() === 'dead'
      ? 'dead'
      : 'unknown';

  // Texto del estado en español
  const statusText = {
    'alive':   'Vivo',
    'dead':    'Muerto',
    'unknown': 'Desconocido'
  }[char.status.toLowerCase()] || char.status;

  // Crear el elemento article (semántico: es un ítem de lista)
  const article = document.createElement('article');
  article.className = 'card';
  article.setAttribute('role', 'listitem');
  article.setAttribute('tabindex', '0');
  article.setAttribute('aria-label', `Ver detalles de ${char.name}`);

  // Retraso para la animación escalonada (max ~0.5s)
  article.style.animationDelay = `${Math.min(index * 0.04, 0.5)}s`;

  // HTML interno de la card
  article.innerHTML = `
    <img
      class="card-img"
      src="${char.image}"
      alt="Imagen de ${char.name}"
      loading="lazy"
    />
    <div class="card-body">
      <h2 class="card-name" title="${char.name}">${char.name}</h2>
      <div class="status-badge">
        <span class="status-dot ${statusClass}"></span>
        ${statusText} — ${char.species}
      </div>
      <p class="card-detail">Origen: <span>${char.origin.name}</span></p>
      <p class="card-detail">Ubicación: <span>${char.location.name}</span></p>
    </div>
  `;

  // Click o Enter abre el modal con el detalle del personaje
  article.addEventListener('click', () => openModal(char.id));
  article.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openModal(char.id);
  });

  return article;
}


// ── Contador de resultados ────────────────────────────────────────────────────

/**
 * Actualiza el texto del contador de resultados.
 * @param {number} count - Total de personajes encontrados
 */
function updateResultsCount(count) {
  if (count === 0) {
    resultsCount.textContent = '';
    return;
  }
  resultsCount.textContent = `${count} personaje${count !== 1 ? 's' : ''} encontrado${count !== 1 ? 's' : ''}`;
}


// ── Paginación ────────────────────────────────────────────────────────────────

/**
 * Actualiza los controles de paginación.
 * @param {number} currentPage - Página actual
 * @param {number} totalPages  - Total de páginas
 * @param {string|null} next   - URL de la próxima página (null si no hay)
 * @param {string|null} prev   - URL de la página anterior (null si no hay)
 */
function updatePagination(currentPage, totalPages, next, prev) {
  // Actualizar texto informativo
  pageInfo.textContent = `Página ${currentPage} de ${totalPages || 1}`;

  // Habilitar/deshabilitar botones según si hay página siguiente/anterior
  btnPrev.disabled = prev === null;
  btnNext.disabled = next === null;
}


// ── Modal de detalle ──────────────────────────────────────────────────────────

/**
 * Abre el modal y carga los datos del personaje seleccionado.
 * @param {number} characterId - ID del personaje a mostrar
 */
async function openModal(characterId) {
  // Mostrar modal con loader mientras carga
  modalContent.innerHTML = `
    <div class="loader" style="padding:3rem 0">
      <div class="loader-ring"></div>
    </div>
  `;
  modalOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // Evitar scroll del fondo

  try {
    // Llamar a la API para obtener detalle completo
    const char = await fetchCharacterById(characterId);
    renderModalContent(char);
  } catch (error) {
    modalContent.innerHTML = `<p style="padding:2rem; color:var(--color-warn)">Error al cargar el personaje.</p>`;
  }
}

/**
 * Renderiza el contenido del modal con los datos del personaje.
 * @param {object} char - Datos completos del personaje
 */
function renderModalContent(char) {
  const statusClass = char.status.toLowerCase() === 'alive'
    ? 'alive'
    : char.status.toLowerCase() === 'dead'
      ? 'dead'
      : 'unknown';

  const statusText = {
    'alive':   'Vivo',
    'dead':    'Muerto',
    'unknown': 'Desconocido'
  }[char.status.toLowerCase()] || char.status;

  const episodeCount = char.episode.length;

  modalContent.innerHTML = `
    <img src="${char.image}" alt="Imagen de ${char.name}" />
    <div class="modal-info">
      <h2 class="modal-name">${char.name}</h2>

      <div class="modal-row">
        <span class="label">ESTADO</span>
        <span class="value status-badge">
          <span class="status-dot ${statusClass}"></span>
          ${statusText}
        </span>
      </div>

      <div class="modal-row">
        <span class="label">ESPECIE</span>
        <span class="value">${char.species}</span>
      </div>

      <div class="modal-row">
        <span class="label">GÉNERO</span>
        <span class="value">${char.gender}</span>
      </div>

      <div class="modal-row">
        <span class="label">ORIGEN</span>
        <span class="value">${char.origin.name}</span>
      </div>

      <div class="modal-row">
        <span class="label">UBICACIÓN</span>
        <span class="value">${char.location.name}</span>
      </div>

      <div class="modal-episodes">
        APARECE EN <span>${episodeCount}</span> EPISODIO${episodeCount !== 1 ? 'S' : ''}
      </div>
    </div>
  `;
}

/** Cierra el modal y restaura el scroll */
function closeModal() {
  modalOverlay.classList.add('hidden');
  modalContent.innerHTML = '';
  document.body.style.overflow = '';
}

// Cerrar modal al hacer click en el botón X
modalClose.addEventListener('click', closeModal);

// Cerrar modal al hacer click fuera del contenido (en el overlay)
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Cerrar modal con la tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalOverlay.classList.contains('hidden')) {
    closeModal();
  }
});