/* ============================================================================
   CONVERTIDOR DE UNIDADES FÍSICAS — Lógica de la aplicación
   Actividad «Física aplicada al ADSO» · HTML + CSS + JavaScript puro.

   Estructura del archivo:
     1. DATOS        → magnitudes, unidades y factores hacia la unidad base (SI)
     2. NÚCLEO       → funciones puras de cálculo (sin DOM): parseo, conversión,
                       formato de salida. Las mismas funciones usan la interfaz
                       y la página de pruebas (pruebas.html).
     3. INTERFAZ     → conexión con el DOM (eventos, historial, mensajes).

   Sin dependencias externas, sin internet, sin frameworks.
   ============================================================================ */
'use strict';

/* ============================================================================
   1. DATOS — Magnitudes y unidades
   Cada unidad lineal indica su factor hacia la unidad base del SI.
   La temperatura es un caso especial: NO usa factor multiplicativo.
   ============================================================================ */
const MAGNITUDES = {
  longitud: {
    nombre: 'Longitud',
    base: 'metro (m)',
    admiteNegativos: false, // los negativos no tienen sentido físico aquí
    esTemperatura: false,
    unidades: [
      { id: 'mm', nombre: 'milímetro',  simbolo: 'mm', factor: 0.001 },
      { id: 'cm', nombre: 'centímetro', simbolo: 'cm', factor: 0.01 },
      { id: 'm',  nombre: 'metro',      simbolo: 'm',  factor: 1 },
      { id: 'km', nombre: 'kilómetro',  simbolo: 'km', factor: 1000 },
      { id: 'in', nombre: 'pulgada',    simbolo: 'in', factor: 0.0254 },   // EXACTO: nunca 0,0259
      { id: 'ft', nombre: 'pie',        simbolo: 'ft', factor: 0.3048 },
    ],
  },
  area: {
    nombre: 'Área',
    base: 'metro cuadrado (m²)',
    admiteNegativos: false,
    esTemperatura: false,
    unidades: [
      { id: 'mm2', nombre: 'milímetro cuadrado',  simbolo: 'mm²', factor: 1e-6 },
      { id: 'cm2', nombre: 'centímetro cuadrado', simbolo: 'cm²', factor: 1e-4 },
      { id: 'm2',  nombre: 'metro cuadrado',      simbolo: 'm²',  factor: 1 },
      { id: 'km2', nombre: 'kilómetro cuadrado',  simbolo: 'km²', factor: 1e6 },
      { id: 'in2', nombre: 'pulgada cuadrada',    simbolo: 'in²', factor: 0.00064516 },
      { id: 'ft2', nombre: 'pie cuadrado',        simbolo: 'ft²', factor: 0.09290304 },
    ],
  },
  volumen: {
    nombre: 'Volumen',
    base: 'metro cúbico (m³)',
    admiteNegativos: false,
    esTemperatura: false,
    unidades: [
      { id: 'cm3', nombre: 'centímetro cúbico', simbolo: 'cm³', factor: 1e-6 },
      { id: 'mL',  nombre: 'mililitro',         simbolo: 'mL',  factor: 1e-6 },
      { id: 'L',   nombre: 'litro',             simbolo: 'L',   factor: 0.001 },
      { id: 'm3',  nombre: 'metro cúbico',      simbolo: 'm³',  factor: 1 },
      { id: 'gal', nombre: 'galón US',          simbolo: 'gal', factor: 0.003785411784 },
    ],
  },
  masa: {
    nombre: 'Masa',
    base: 'kilogramo (kg)',
    admiteNegativos: false,
    esTemperatura: false,
    unidades: [
      { id: 'mg', nombre: 'miligramo', simbolo: 'mg', factor: 1e-6 },
      { id: 'g',  nombre: 'gramo',     simbolo: 'g',  factor: 0.001 },
      { id: 'kg', nombre: 'kilogramo', simbolo: 'kg', factor: 1 },
      { id: 'lb', nombre: 'libra',     simbolo: 'lb', factor: 0.45359237 },
    ],
  },
  tiempo: {
    nombre: 'Tiempo',
    base: 'segundo (s)',
    admiteNegativos: false,
    esTemperatura: false,
    // Nota (documentado en README): d = día de 86 400 s exactos;
    // mes = 30 días exactos (2 592 000 s); año = 365 días exactos (31 536 000 s).
    // Son valores simplificados para la asignatura, no el año astronómico.
    unidades: [
      { id: 'ms',  nombre: 'milisegundo', simbolo: 'ms',  factor: 0.001 },
      { id: 's',   nombre: 'segundo',     simbolo: 's',   factor: 1 },
      { id: 'min', nombre: 'minuto',      simbolo: 'min', factor: 60 },
      { id: 'h',   nombre: 'hora',        simbolo: 'h',   factor: 3600 },
      { id: 'd',   nombre: 'día', simbolo: 'd',   factor: 86400 },
      { id: 'mes', nombre: 'mes', simbolo: 'mes', factor: 2592000 },
      { id: 'ano', nombre: 'año', simbolo: 'año', factor: 31536000 },
    ],
  },
  temperatura: {
    nombre: 'Temperatura',
    base: 'Celsius (°C)', // caso especial: se pasa por °C, no por factor
    admiteNegativos: true, // negativas permitidas hasta el cero absoluto
    esTemperatura: true,
    unidades: [
      { id: 'C', nombre: 'grado Celsius',  simbolo: '°C' },
      { id: 'F', nombre: 'grado Fahrenheit', simbolo: '°F' },
      { id: 'K', nombre: 'kelvin',         simbolo: 'K' },
    ],
  },
};

/* Límite superior razonable para un valor de entrada (1 × 10^15). */
const RANGO_MAXIMO = 1e15;

/* ============================================================================
   2. NÚCLEO DE CÁLCULO (funciones puras, sin DOM, testeables)
   ============================================================================ */

/**
 * Convierte una temperatura desde una unidad dada hacia grados Celsius.
 * @param {number} valor Valor en la unidad de origen.
 * @param {string} idUnidad 'C', 'F' o 'K'.
 * @returns {number} Equivalente en grados Celsius.
 */
function aCelsius(valor, idUnidad) {
  switch (idUnidad) {
    case 'C': return valor;
    case 'F': return (valor - 32) * (5 / 9);
    case 'K': return valor - 273.15;
    default: throw new Error('Unidad de temperatura no válida: ' + idUnidad);
  }
}

/**
 * Convierte una temperatura en grados Celsius hacia la unidad destino.
 * @param {number} celsius Valor en grados Celsius.
 * @param {string} idUnidad 'C', 'F' o 'K'.
 * @returns {number} Equivalente en la unidad destino.
 */
function desdeCelsius(celsius, idUnidad) {
  switch (idUnidad) {
    case 'C': return celsius;
    case 'F': return celsius * (9 / 5) + 32;
    case 'K': return celsius + 273.15;
    default: throw new Error('Unidad de temperatura no válida: ' + idUnidad);
  }
}

/**
 * Devuelve el límite inferior (cero absoluto) según la unidad de temperatura.
 * @param {string} idUnidad 'C', 'F' o 'K'.
 * @returns {number} Cero absoluto expresado en esa unidad.
 */
function ceroAbsoluto(idUnidad) {
  switch (idUnidad) {
    case 'C': return -273.15;
    case 'F': return -459.67;
    case 'K': return 0;
    default: throw new Error('Unidad de temperatura no válida: ' + idUnidad);
  }
}

/**
 * Interpreta el texto ingresado como número, aceptando coma o punto decimal.
 * Rechaza: vacío, letras, símbolos, NaN, Infinity y valores fuera de rango.
 * @param {string} texto Texto crudo del campo «Valor».
 * @param {object} mag   Definición de la magnitud (MAGNITUDES[…]).
 * @returns {{ ok: true, valor: number } | { ok: false, error: string }}
 */
function interpretarValor(texto, mag) {
  // 2.1 Campo vacío
  if (texto === null || texto === undefined || String(texto).trim() === '') {
    return { ok: false, error: 'Por favor, ingresa un valor antes de convertir.' };
  }

  // 2.2 Normalizar: recortar extremos y convertir coma decimal en punto.
  //     (No se eliminan espacios internos: "1 000" o "2 5" son entradas inválidas.)
  const limpio = String(texto).trim().replace(/,/g, '.');

  // 2.3 Forma estrictamente numérica: signo opcional, dígitos y un solo
  //     separador decimal opcional; exponente científico opcional.
  //     Esto rechaza letras, símbolos y cadenas como "1..2" o "2..5.".
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(limpio)) {
    return {
      ok: false,
      error: 'El valor "' + String(texto).trim() +
             '" no es un número válido. Usa dígitos con un solo separador decimal (coma o punto), por ejemplo: 2,5 o 2.5.',
    };
  }

  const valor = Number(limpio);

  // 2.4 NaN e Infinity nunca se aceptan
  if (Number.isNaN(valor)) {
    return { ok: false, error: 'El valor ingresado no es un número (NaN).' };
  }
  if (!Number.isFinite(valor)) {
    return { ok: false, error: 'El valor es demasiado grande: se rechazó Infinity.' };
  }

  // 2.5 Rango razonable
  if (Math.abs(valor) > RANGO_MAXIMO) {
    return { ok: false, error: 'El valor está fuera del rango razonable (máximo 1×10^15).' };
  }

  // 2.6 Negativos: solo tienen sentido en temperatura
  if (!mag.admiteNegativos && valor < 0) {
    return {
      ok: false,
      error: 'Los valores negativos no son válidos para ' + mag.nombre.toLowerCase() + '.',
    };
  }

  return { ok: true, valor };
}

/**
 * Formatea un número para MOSTRARLO (nunca para calcular):
 *  - hasta 6 decimales, quitando ceros sobrantes;
 *  - coma como separador decimal (convención en español);
 *  - notación científica para números muy grandes (|n| ≥ 1×10^12)
 *    o muy pequeños (|n| < 1×10^-6, distinto de 0);
 *  - evita mostrar residuos de coma flotante (p. ej. 0,1 + 0,2 = 0,3).
 * @param {number} n Número a formatear.
 * @returns {string} Número listo para pantalla.
 */
function formatearNumero(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return 'NaN';
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '-∞';
  if (n === 0) return '0';

  const abs = Math.abs(n);

  // Notación científica para magnitudes muy grandes o muy pequeñas
  if (abs >= 1e12 || abs < 1e-6) {
    const partes = n.toExponential(5).split('e'); // 6 cifras significativas
    let mantisa = partes[0].replace(/\.?0+$/, ''); // quitar ceros sobrantes de la mantisa
    const exponente = parseInt(partes[1], 10);
    const signoExp = exponente >= 0 ? '+' : '';
    return mantisa.replace('.', ',') + 'e' + signoExp + exponente;
  }

  // toFixed(6) redondea a 6 decimales y absorbe errores de coma flotante
  let resultado = n.toFixed(6);
  if (resultado.indexOf('.') !== -1) {
    resultado = resultado.replace(/0+$/, '').replace(/\.$/, ''); // quitar ceros sobrantes
  }
  if (resultado === '-0') resultado = '0'; // evitar «-0» en pantalla
  return resultado.replace('.', ',');
}

/**
 * Función principal de conversión: valida todo y devuelve el resultado
 * o un mensaje de error claro en español. Nunca lanza excepciones.
 *
 * @param {string} magnitudId      Clave de la magnitud ('longitud', …).
 * @param {string} valorTexto      Texto crudo del campo «Valor».
 * @param {string} unidadOrigenId  id de la unidad de origen ('' si no se eligió).
 * @param {string} unidadDestinoId id de la unidad de destino ('' si no se eligió).
 * @returns {{ ok: true, texto: string, valorOrigen: number, valorResultado: number,
 *             simboloOrigen: string, simboloDestino: string }
 *          | { ok: false, error: string }}
 */
function realizarConversion(magnitudId, valorTexto, unidadOrigenId, unidadDestinoId) {
  try {
    // 1) La magnitud debe existir en la tabla
    const mag = MAGNITUDES[magnitudId];
    if (!mag) {
      return { ok: false, error: 'La magnitud seleccionada no es válida.' };
    }

    // 2) El valor debe ser un número dentro de rango (y respetar signos)
    const interpretado = interpretarValor(valorTexto, mag);
    if (!interpretado.ok) return interpretado;
    const valor = interpretado.valor;

    // 3) Deben elegirse ambas unidades
    if (!unidadOrigenId)  return { ok: false, error: 'Selecciona la unidad de origen.' };
    if (!unidadDestinoId) return { ok: false, error: 'Selecciona la unidad de destino.' };

    // 4) Las unidades deben PERTENECER a la magnitud elegida
    //    (esto rechaza combinaciones incompatibles como «m → kg»)
    const origen  = mag.unidades.find((u) => u.id === unidadOrigenId);
    const destino = mag.unidades.find((u) => u.id === unidadDestinoId);
    if (!origen) {
      return { ok: false, error: 'La unidad de origen no pertenece a la magnitud «' + mag.nombre + '».' };
    }
    if (!destino) {
      return { ok: false, error: 'La unidad de destino no pertenece a la magnitud «' + mag.nombre + '».' };
    }

    // 5) Temperatura: validar que no esté por debajo del cero absoluto
    if (mag.esTemperatura) {
      const minimo = ceroAbsoluto(unidadOrigenId);
      if (valor < minimo) {
        return {
          ok: false,
          error: 'La temperatura no puede ser inferior al cero absoluto (-273,15 °C / -459,67 °F / 0 K).',
        };
      }
    }

    // 6) Cálculo (origen = destino devuelve el mismo valor)
    let resultado;
    if (unidadOrigenId === unidadDestinoId) {
      resultado = valor;
    } else if (mag.esTemperatura) {
      // Temperatura: pasar por Celsius (¡no usa factores multiplicativos!)
      resultado = desdeCelsius(aCelsius(valor, unidadOrigenId), unidadDestinoId);
    } else {
      // Magnitudes lineales: valor × factor_origen ÷ factor_destino
      resultado = (valor * origen.factor) / destino.factor;
    }

    // 7) El resultado debe seguir siendo finito
    if (!Number.isFinite(resultado)) {
      return { ok: false, error: 'El resultado está fuera del rango representable (desbordamiento).' };
    }

    // 8) Redondeo SOLO al mostrar (6 decimales + coma decimal española)
    return {
      ok: true,
      valorOrigen: valor,
      valorResultado: resultado,
      simboloOrigen: origen.simbolo,
      simboloDestino: destino.simbolo,
      texto: formatearNumero(valor) + ' ' + origen.simbolo + ' = ' + formatearNumero(resultado) + ' ' + destino.simbolo,
    };
  } catch (errorInesperado) {
    // Red de seguridad: la interfaz nunca debe romperse por una excepción
    const detalle = errorInesperado && errorInesperado.message ? errorInesperado.message : String(errorInesperado);
    return { ok: false, error: 'Ocurrió un error inesperado: ' + detalle };
  }
}

/* ============================================================================
   Exportación opcional para Node (la usan las pruebas automatizadas).
   En el navegador este bloque no tiene efecto.
   ============================================================================ */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MAGNITUDES,
    RANGO_MAXIMO,
    aCelsius,
    desdeCelsius,
    ceroAbsoluto,
    interpretarValor,
    formatearNumero,
    realizarConversion,
  };
}

/* ============================================================================
   3. INTERFAZ (DOM) — solo se ejecuta en el navegador
   ============================================================================ */
if (typeof document !== 'undefined') {
  /* Atajo para buscar elementos por id */
  const $ = (id) => document.getElementById(id);

  /* Historial en memoria (NO se guarda en disco ni en localStorage) */
  const MAX_HISTORIAL = 10;
  const historial = [];

  /** Rellena los selectores de unidad SOLO con las unidades de la magnitud dada. */
  function rellenarUnidades(magnitudId) {
    const mag = MAGNITUDES[magnitudId];
    const selOrigen = $('unidadOrigen');
    const selDestino = $('unidadDestino');
    selOrigen.innerHTML = '';
    selDestino.innerHTML = '';

    // Opción placeholder obliga a elegir una unidad válida (validación)
    const placeholder1 = document.createElement('option');
    placeholder1.value = '';
    placeholder1.textContent = 'Selecciona…';
    const placeholder2 = placeholder1.cloneNode(true);
    selOrigen.appendChild(placeholder1);
    selDestino.appendChild(placeholder2);

    if (!mag) return; // magnitud inválida: los selectores quedan vacíos con placeholder

    mag.unidades.forEach((unidad) => {
      const opcion1 = document.createElement('option');
      opcion1.value = unidad.id;
      opcion1.textContent = unidad.nombre + ' (' + unidad.simbolo + ')';
      const opcion2 = opcion1.cloneNode(true);
      selOrigen.appendChild(opcion1);
      selDestino.appendChild(opcion2);
    });
  }

  /** Oculta el mensaje de error y el resultado (estado limpio). */
  function limpiarMensajes() {
    const error = $('mensajeError');
    const resultado = $('resultado');
    error.hidden = true;
    error.textContent = '';
    resultado.hidden = true;
    $('resultadoTexto').textContent = '';
  }

  /** Muestra un mensaje de error claro dentro de la página (nunca alert). */
  function mostrarError(mensaje) {
    const error = $('mensajeError');
    error.textContent = mensaje;
    error.hidden = false;
    $('resultado').hidden = true;
  }

  /** Muestra el resultado con su símbolo, por ejemplo «2,5 h = 150 min». */
  function mostrarResultado(texto) {
    $('mensajeError').hidden = true;
    $('resultadoTexto').textContent = texto;
    $('resultado').hidden = false;
  }

  /** Agrega una conversión al historial (máximo 10, la más reciente primero). */
  function agregarAlHistorial(texto) {
    historial.unshift(texto);
    if (historial.length > MAX_HISTORIAL) historial.pop();
    renderHistorial();
  }

  /** Vuelve a dibujar el historial y actualiza el contador «n / 10». */
  function renderHistorial() {
    const lista = $('historialLista');
    lista.innerHTML = '';
    historial.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item; // textContent: sin riesgo de HTML inyectado
      lista.appendChild(li);
    });
    $('historialVacio').hidden = historial.length !== 0;
    $('contadorHistorial').textContent = historial.length + ' / ' + MAX_HISTORIAL;
  }

  /** Borra el historial (solo en memoria, no toca el formulario). */
  function borrarHistorial() {
    historial.length = 0;
    renderHistorial();
  }

  /** Lee el formulario, convierte y muestra el resultado (o el error). */
  function manejarConversion(evento) {
    if (evento && typeof evento.preventDefault === 'function') {
      evento.preventDefault(); // evita que el formulario recargue la página
    }
    try {
      const res = realizarConversion(
        $('magnitud').value,
        $('valor').value,
        $('unidadOrigen').value,
        $('unidadDestino').value
      );
      if (!res.ok) {
        mostrarError(res.error);
        return;
      }
      mostrarResultado(res.texto);
      agregarAlHistorial(res.texto);
    } catch (errorInesperado) {
      // Última barrera: jamás propagar una excepción a la consola como fallo fatal
      const detalle = errorInesperado && errorInesperado.message ? errorInesperado.message : String(errorInesperado);
      mostrarError('Ocurrió un error inesperado: ' + detalle);
    }
  }

  /** Intercambia origen ↔ destino. Si hay un valor, reconvierte al instante. */
  function intercambiarUnidades() {
    const selOrigen = $('unidadOrigen');
    const selDestino = $('unidadDestino');
    const temporal = selOrigen.value;
    selOrigen.value = selDestino.value;
    selDestino.value = temporal;
    if (($('valor').value || '').trim() !== '') {
      manejarConversion(); // reconversión automática tras el intercambio
    } else {
      limpiarMensajes();
    }
  }

  /** «Nueva conversión»: limpia el formulario y lo deja listo para otro cálculo. */
  function nuevaConversion() {
    const formulario = $('formConvertidor');
    formulario.reset();                 // valor vacío + selects a sus valores iniciales
    rellenarUnidades($('magnitud').value); // repuebla unidades según la magnitud por defecto
    limpiarMensajes();
    $('valor').focus();                 // el foco vuelve al campo de valor
  }

  /** Conecta los eventos cuando el DOM está listo. */
  function iniciarInterfaz() {
    // Estado inicial: unidades de la magnitud por defecto + historial vacío
    rellenarUnidades($('magnitud').value);
    renderHistorial();

    // 1. Al cambiar la magnitud se repueblan las unidades y se limpia el resultado
    $('magnitud').addEventListener('change', () => {
      rellenarUnidades($('magnitud').value);
      limpiarMensajes();
      $('valor').focus();
    });

    // 2 y 4. Enviar el formulario (botón «Convertir» o tecla Enter) convierte
    $('formConvertidor').addEventListener('submit', manejarConversion);

    // 6. Intercambiar unidades
    $('btnIntercambiar').addEventListener('click', intercambiarUnidades);

    // 5. Nueva conversión (limpia el formulario sin recargar la página)
    $('btnNueva').addEventListener('click', nuevaConversion);

    // 7. Borrar historial
    $('btnBorrarHistorial').addEventListener('click', borrarHistorial);
  }

  document.addEventListener('DOMContentLoaded', iniciarInterfaz);
}
