/**
 * api.js — Funciones que se comunican con la Rick & Morty API
 * Toda la lógica de red está centralizada acá para facilitar cambios futuros.
 *
 * Documentación: https://rickandmortyapi.com/documentation
 */

// URL base de la API
const API_BASE = 'https://rickandmortyapi.com/api';

/**
 * fetchCharacters
 * Obtiene la lista paginada de personajes, con filtros opcionales.
 *
 * @param {number} page     - Número de página (default: 1)
 * @param {object} filters  - Objeto con filtros: { name, status, species, gender }
 * @returns {Promise<object>} - Responde con { info, results } o lanza un error
 */
async function fetchCharacters(page = 1, filters = {}) {
  // Construir la URL con los parámetros de query
  const params = new URLSearchParams({ page });

  // Solo agregar filtros que tengan valor (no vacíos)
  if (filters.name)    params.append('name',    filters.name.trim());
  if (filters.status)  params.append('status',  filters.status);
  if (filters.species) params.append('species', filters.species);
  if (filters.gender)  params.append('gender',  filters.gender);

  const url = `${API_BASE}/character?${params.toString()}`;

  try {
    const response = await fetch(url);

    // Si la API responde con error (ej: 404 = no hay resultados)
    if (!response.ok) {
      if (response.status === 404) {
        // Sin resultados, devolver estructura vacía compatible
        return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
      }
      throw new Error(`Error de red: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    // Re-lanzamos para que el llamador pueda manejarlo
    throw error;
  }
}

/**
 * fetchCharacterById
 * Obtiene los datos completos de un personaje por su ID.
 *
 * @param {number} id - ID del personaje
 * @returns {Promise<object>} - Objeto con todos los datos del personaje
 */
async function fetchCharacterById(id) {
  const url = `${API_BASE}/character/${id}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`No se pudo obtener el personaje con ID ${id}`);
  }

  const data = await response.json();
  return data;
}