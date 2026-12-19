/* =========================================================
   Análisis del Lazarillo de Tormes
   Lee lazarillo_limpio.txt al cargar la página, cuenta palabras,
   vocales, consonantes y personajes, y rellena la tabla.
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   1. Constantes con las reglas del recuento
   --------------------------------------------------------- */

// Nombre del archivo que se analiza (en la misma carpeta que la web)
const ARCHIVO = 'lazarillo_limpio.txt';

// Letras españolas que forman palabras (el texto ya estará en minúsculas)
const LETRAS = 'a-zñáéíóúü';

// Palabra: secuencia continua de letras españolas.
// Cualquier otro carácter (espacio, número, puntuación) la corta.
const RE_PALABRA = new RegExp('[' + LETRAS + ']+', 'g');

// Vocales: a, e, i, o, u, á, é, í, ó, ú, ü
const RE_VOCAL = /[aeiouáéíóúü]/g;

// Consonantes: b, c, d, f, g, h, j, k, l, m, n, ñ, p, q, r, s, t, v, w, x, y, z
const RE_CONSONANTE = /[bcdfghjklmnñpqrstvwxyz]/g;

// "mi mujer" como palabras completas, con uno o varios espacios o saltos de línea:
//   (?<![letras])  delante de "mi" no puede haber otra letra (evita "Jaimi mujer")
//   mi\s+mujer     "mi", uno o más espacios o saltos de línea, "mujer"
//   (?![letras])   detrás de "mujer" no puede haber otra letra (evita "mi mujeres")
const RE_MI_MUJER = new RegExp(
  '(?<![' + LETRAS + '])mi\\s+mujer(?![' + LETRAS + '])',
  'g'
);

/* ---------------------------------------------------------
   2. Funciones auxiliares
   --------------------------------------------------------- */

// Cuenta las coincidencias de una expresión regular global en un texto.
// match() devuelve null si no hay ninguna, por eso se usa "|| []".
function contar(texto, expresion) {
  return (texto.match(expresion) || []).length;
}

// Escribe un número en la celda de la tabla con el id indicado
function escribir(id, valor) {
  const celda = document.getElementById(id);
  if (celda) {
    celda.textContent = String(valor);
  }
}

/* ---------------------------------------------------------
   3. Función principal de análisis
   Recibe una cadena y devuelve un objeto con los ocho resultados.
   Puede probarse desde la consola del navegador, por ejemplo:
     analizar('Lázaro y el ciego. Mi\n mujer, Lazarillo.')
   --------------------------------------------------------- */
function analizar(texto) {
  // Normalizar a NFC (letra con tilde como un solo carácter),
  // quitar una posible BOM inicial y pasar a minúsculas
  // para no distinguir mayúsculas y minúsculas
  const t = String(texto)
    .normalize('NFC')
    .replace(/^\uFEFF/, '')
    .toLowerCase();

  // Lista de todas las palabras del texto
  const palabras = t.match(RE_PALABRA) || [];

  // Cuenta cuántas palabras completas coinciden exactamente con un literal.
  // Como la lista ya está separada en palabras, "lazarillo" no cuenta como
  // "lázaro" ni "ciegos" como "ciego".
  const contarPalabra = (literal) =>
    palabras.filter((p) => p === literal).length;

  return {
    palabras: palabras.length,
    vocales: contar(t, RE_VOCAL),
    consonantes: contar(t, RE_CONSONANTE),
    lazaro: contarPalabra('lázaro'),
    ciego: contarPalabra('ciego'),
    clerigo: contarPalabra('clérigo'),
    arcipreste: contarPalabra('arcipreste'),
    miMujer: contar(t, RE_MI_MUJER)
  };
}

// Dejar la función accesible desde la consola del navegador
window.analizar = analizar;

/* ---------------------------------------------------------
   4. Mostrar los resultados en la tabla
   --------------------------------------------------------- */
function mostrarResultados(r) {
  escribir('res-palabras', r.palabras);
  escribir('res-vocales', r.vocales);
  escribir('res-consonantes', r.consonantes);
  escribir('res-lazaro', r.lazaro);
  escribir('res-ciego', r.ciego);
  escribir('res-clerigo', r.clerigo);
  escribir('res-arcipreste', r.arcipreste);
  escribir('res-mi-mujer', r.miMujer);
}

/* ---------------------------------------------------------
   5. Mostrar un mensaje de error visible
   --------------------------------------------------------- */
function mostrarError(detalle) {
  const estado = document.getElementById('estado');
  const error = document.getElementById('error');

  if (estado) {
    estado.hidden = true;
  }

  if (error) {
    error.textContent =
      'No se ha podido leer el archivo ' + ARCHIVO + '. ' +
      'Esta página debe abrirse desde GitHub Pages o desde un servidor web, ' +
      'no con doble clic sobre index.html, porque el navegador bloquea la ' +
      'lectura de archivos locales. (Detalle técnico: ' + detalle + ')';
    error.hidden = false;
  }
}

/* ---------------------------------------------------------
   6. Al cargarse la página: leer el archivo y analizarlo
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', async () => {
  const estado = document.getElementById('estado');

  try {
    // fetch solo lee el archivo; nunca lo modifica.
    // 'no-cache' obliga a comprobar si hay una versión nueva en el servidor.
    const respuesta = await fetch(ARCHIVO, { cache: 'no-cache' });

    // Un 404 u otro error HTTP no lanza excepción: se comprueba a mano
    if (!respuesta.ok) {
      throw new Error('HTTP ' + respuesta.status + ' ' + respuesta.statusText);
    }

    // text() decodifica como UTF-8 y descarta la BOM inicial;
    // analizar() normaliza a NFC antes de contar
    const texto = await respuesta.text();
    const resultados = analizar(texto);

    mostrarResultados(resultados);

    if (estado) {
      estado.textContent = 'Análisis completado.';
    }
  } catch (e) {
    // Con doble clic (file://) fetch falla con un TypeError: se avisa al usuario
    mostrarError(e && e.message ? e.message : String(e));
  }
});
