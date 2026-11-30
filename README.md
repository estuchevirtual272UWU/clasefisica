# Convertidor de Unidades Físicas · Física aplicada al ADSO

Aplicación web **100 % offline** (HTML + CSS + JavaScript puro, sin frameworks, sin npm, sin CDNs ni internet) que convierte valores entre unidades de **longitud, área, volumen, masa, tiempo y temperatura**. Pensada para la actividad **«Física aplicada al ADSO»**.

Se abre con **doble clic** sobre `index.html` en cualquier navegador moderno (Chrome, Edge, Firefox, Safari). La interfaz está en español, es responsive (celular y computador), tiene buen contraste y etiquetas accesibles (`<label for="…">`, `role="alert"`, `aria-live`).

---

## 1. Análisis del problema y solución propuesta

### El problema
En el taller de física aplicada se manejan unidades distintas que hay que llevar a un sistema común (SI) para poder operar físicamente: pulgadas vs. metros, grados Fahrenheit vs. Celsius, galones vs. litros, etc. Hacer la conversión de cabeza o con calculadora introduce errores y no deja evidencia del proceso.

### La solución
Una aplicación de una sola página que:

1. **Pide** la magnitud, el valor y las unidades de origen/destino mediante un formulario accesible.
2. **Valida** la entrada (tipo de dato, signo, rango, cero absoluto, unidades compatibles con la magnitud) y muestra mensajes de error **claros en español dentro de la página** (nunca `alert()`).
3. **Convierte** usando factores exactos hacia la unidad base del SI (`resultado = valor × factor_origen ÷ factor_destino`) y, para temperatura, pasando por °C (no es proporcional).
4. **Muestra** el resultado con su símbolo (ej.: `2,5 h = 150 min`) y guarda un **historial de las últimas 10 conversiones** en memoria.
5. **Se autoverifica**: la página `pruebas.html` ejecuta todos los casos de la actividad y marca ✔ / ✘.

### Alcance y decisiones
- Solo HTML, CSS y JS vanilla. Sin internet ni dependencias.
- El historial vive **solo en memoria** (se pierde al recargar), tal como pide la actividad.
- El redondeo se aplica **únicamente al mostrar**; los cálculos internos usan la precisión completa (`double`).

---

## 2. Entradas

| Campo | Tipo | Reglas |
|---|---|---|
| **Magnitud** | `<select>` | Longitud, Área, Volumen, Masa, Tiempo o Temperatura. |
| **Valor a convertir** | `<input type="text" inputmode="decimal">` | Acepta coma o punto decimal (`2,5` y `2.5`). Vacío → error. Letras/símbolos → error. `NaN`, `Infinity` y valores fuera de rango (`|v| > 1×10^15`) → error. Negativos solo en temperatura. |
| **Unidad de origen** | `<select>` | Se rellena con las unidades de la magnitud elegida; obligatoria. |
| **Unidad de destino** | `<select>` | Se rellena con las unidades de la magnitud elegida; obligatoria. |

## 3. Menú / flujo de la interfaz

1. **Magnitud** — al cambiarla, los selectores de unidad se repueblan **solo** con las unidades de esa magnitud y se limpia el resultado anterior.
2. **Valor** — número con coma o punto decimal.
3. **Unidades** — selectores «De (origen)» y «A (destino)», con botón **Intercambiar unidades** (origen ↔ destino; si hay un valor, reconvierte al instante).
4. Botón **Convertir** — también se ejecuta con la tecla **Enter** dentro del campo «Valor».
5. Botón **Nueva conversión** — limpia el formulario (valor y unidades) para otro cálculo **sin recargar la página**.
6. **Historial** — lista de las últimas **10** conversiones, con contador `n / 10` y botón «Borrar historial».

## 4. Proceso (fórmulas y factores)

### 4.1 Magnitudes lineales (longitud, área, volumen, masa, tiempo)
Se lleva el valor a la unidad base del SI y luego a la unidad destino:

```
resultado = valor × factor(origen) ÷ factor(destino)
```

### 4.2 Temperatura (caso especial: NO usa factores multiplicativos)
Siempre se pasa por **grados Celsius**:

| Conversión | Fórmula |
|---|---|
| °F → °C | `(°F − 32) × 5/9` |
| K → °C | `K − 273,15` |
| °C → °C | igual |
| °C → °F | `(°C × 9/5) + 32` |
| °C → K | `°C + 273,15` |

### 4.3 Casos particulares
- **Origen = destino** → se devuelve el mismo valor.
- **Redondeo solo al mostrar**: hasta **6 decimales**, quitando ceros sobrantes; se usa **coma** como separador decimal (`304,8 cm`). Para números muy grandes (`|n| ≥ 1×10^12`) o muy pequeños (`|n| < 1×10^-6`) se usa **notación científica** (ej.: `1,23457e+13`).
- Se evita mostrar residuos de coma flotante (ej.: `0,1 + 0,2` se muestra como `0,3`) gracias a `toFixed(6)` antes de recortar ceros.
- `1 in = 0,0254 m` (**exacto**, no 0,0259). Los factores se usan sin redondear en los cálculos.

## 5. Validaciones

Todas se muestran **dentro de la página** (elemento con `role="alert"`), nunca con `alert()`:

| # | Caso | Comportamiento |
|---|---|---|
| 1 | Campo vacío | «Por favor, ingresa un valor antes de convertir.» |
| 2 | Datos no numéricos | «…no es un número válido…» (se acepta coma o punto decimal). |
| 3 | `NaN` / `Infinity` | Rechazados explícitamente. |
| 4 | Fuera de rango | `|v| > 1×10^15` → «El valor está fuera del rango razonable…». |
| 5 | Negativos en longitud, área, volumen, masa y tiempo | «Los valores negativos no son válidos para …». |
| 6 | Temperatura bajo el cero absoluto | `< −273,15 °C`, `< −459,67 °F` o `< 0 K` → error. |
| 7 | Unidad de origen/destino sin elegir | «Selecciona la unidad de origen / destino.» |
| 8 | Unidad ajena a la magnitud (incompatible, ej. `m → kg`) | «La unidad de … no pertenece a la magnitud «…».» |
| 9 | Magnitud inválida | Error controlado (nunca se lanza una excepción sin capturar; todo pasa por `try/catch`). |

## 6. Salidas

- **Resultado con símbolo**, en formato `origen = destino`, por ejemplo:
  - `2,5 h = 150 min`
  - `1 ft² = 929,0304 cm²`
  - `100 °C = 212 °F`
- **Historial**: hasta 10 resultados recientes (más nuevo primero) con un botón para borrarlo.
- **Mensajes de error** descriptivos en español cuando la entrada no es válida.
- **Casos de prueba**: `pruebas.html` muestra una tabla con ✔ / ✘ por caso y un resumen (`N de M pruebas pasaron`).

## 7. Cómo ejecutar el proyecto

1. Clona o descarga el repositorio.
2. Abre `index.html` con doble clic (funciona con el protocolo `file://`). No requiere internet ni servidor.
   - Opcional (revisión con servidor local): `python3 -m http.server 8000` y visita `http://localhost:8000/`.

### 7.1 Abrir con GitHub Codespaces

El repositorio incluye un entorno listo para **GitHub Codespaces** (`.devcontainer/devcontainer.json`): al iniciar el codespace se levanta automáticamente un servidor estático en el **puerto 8000** y la vista previa se abre sola.

Pasos:

1. Abre el repositorio en GitHub: <https://github.com/estuchevirtual272UWU/clasefisica>.
2. Pulsa el botón verde **«<> Code»** → pestaña **Codespaces**.
3. (Opcional) En *«Configure and create codespace on branch…»* elige la rama `arena/59e25e04-clasefisica`, luego pulsa **Create codespace**.
4. Espera a que termine la configuración. El propio entorno arranca `python3 -m http.server 8000` y el puerto 8000 se reenvía y se abre como vista previa (`https://<tu-codespace>-8000.app.github.dev/`).
   - Si la vista previa no se abre: ve a la pestaña **Ports** (junto a la terminal), busca el puerto **8000** y pulsa **«Open in Browser»** (icono de globo).
   - Para ver las pruebas: cambia la URL a `https://<tu-codespace>-8000.app.github.dev/pruebas.html`.
   - Si el servidor no arrancó, ejecútalo a mano en la terminal del codespace:
     ```bash
     python3 -m http.server 8000 --bind 0.0.0.0
     ```
     (sus mensajes quedan en `/tmp/convertidor-http.log`).

> Codespaces requiere internet y una cuenta de GitHub (usa minutos gratuitos del plan personal). La página en sí sigue siendo 100 % offline: también puedes descargar el ZIP del repositorio (*Code → Download ZIP*) y hacer doble clic en `index.html`.
3. Para probar: abre `pruebas.html` con doble clic. Todas las pruebas deben mostrar ✔.

### 7.2 Ver en el celular

La página ya es **responsive** (se adapta al ancho del teléfono) y trae `theme-color`, `manifest.webmanifest` e `icon.svg`, así que se puede «instalar» en la pantalla de inicio (Chrome Android: menú ⋮ → «Añadir a pantalla de inicio»; Safari iOS: Compartir → «Añadir a inicio»).

Para un **enlace público** que funcione en cualquier celular sin Codespaces, activa **GitHub Pages**:

1. Con la GitHub CLI:
   ```bash
   gh api repos/estuchevirtual272UWU/clasefisica/pages -X POST \
     -f "source[branch]=arena/59e25e04-clasefisica" -f "source[path]=/"
   ```
   (o en GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → rama `arena/59e25e04-clasefisica`, carpeta `/ (root)` → Save**)
2. En ~1 minuto la app quedará en: `https://estuchevirtual272UWU.github.io/clasefisica/`

> Si prefieres no publicarla, desde el celular también puedes usar el **codespace**: en la pestaña **Ports** del codespace, puerto **8000 → Open in Browser** y cambia la visibilidad del puerto a *Public* cuando el teléfono no inicie sesión en GitHub.

### Estructura de archivos

```
clasefisica/
├── index.html                # Interfaz (formulario, historial, fórmulas) accesible y responsive
├── styles.css                # Estilos: variables, grid responsive, foco visible, reduce-motion
├── app.js                    # Datos, núcleo de conversión (puro y testeable) e interfaz (DOM)
├── pruebas.html              # Batería de casos de prueba con ✔ / ✘ (corre en el navegador)
├── README.md                 # Este documento
├── icon.svg                  # Ícono de la app (favicon / pantalla de inicio)
├── manifest.webmanifest      # Manifest PWA: nombre, colores e ícono («Añadir a pantalla de inicio»)
├── .devcontainer/
│   └── devcontainer.json     # Entorno de GitHub Codespaces (puerto 8000 + vista previa)
```

## 8. Tabla de magnitudes, unidades y factores (a la unidad base del SI)

| Magnitud | Unidad base | Unidad (símbolo) | Factor a la base |
|---|---|---|---|
| **Longitud** | metro (m) | milímetro (mm) | 0,001 |
| | | centímetro (cm) | 0,01 |
| | | metro (m) | 1 |
| | | kilómetro (km) | 1000 |
| | | pulgada (in) | 0,0254 |
| | | pie (ft) | 0,3048 |
| **Área** | metro cuadrado (m²) | milímetro cuadrado (mm²) | 1×10⁻⁶ |
| | | centímetro cuadrado (cm²) | 1×10⁻⁴ |
| | | metro cuadrado (m²) | 1 |
| | | kilómetro cuadrado (km²) | 1×10⁶ |
| | | pulgada cuadrada (in²) | 0,00064516 |
| | | pie cuadrado (ft²) | 0,09290304 |
| **Volumen** | metro cúbico (m³) | centímetro cúbico (cm³) | 1×10⁻⁶ |
| | | mililitro (mL) | 1×10⁻⁶ |
| | | litro (L) | 0,001 |
| | | metro cúbico (m³) | 1 |
| | | galón US (gal) | 0,003785411784 |
| **Masa** | kilogramo (kg) | miligramo (mg) | 1×10⁻⁶ |
| | | gramo (g) | 0,001 |
| | | kilogramo (kg) | 1 |
| | | libra (lb) | 0,45359237 |
| **Tiempo** | segundo (s) | milisegundo (ms) | 0,001 |
| | | segundo (s) | 1 |
| | | minuto (min) | 60 |
| | | hora (h) | 3600 |
| | | día (d) | 86400 |
| | | mes (30 días) | 2592000 |
| | | año (365 días) | 31536000 |

> **Tiempo simplificado** (decisión para la asignatura): `d` = día de 86 400 s exactos · `mes` = 30 días exactos (2 592 000 s) · `año` = 365 días exactos (31 536 000 s). No corresponde al año astronómico ni al promedio del calendario; es el criterio simple que pidió la actividad.
| **Temperatura** | Celsius (°C) | grado Celsius (°C) | *(caso especial, ver §4.2)* |
| | | grado Fahrenheit (°F) | *(caso especial, ver §4.2)* |
| | | kelvin (K) | *(caso especial, ver §4.2)* |

## 9. Casos de prueba

`pruebas.html` ejecuta los casos del enunciado y comprobaciones extra:

| # | Caso | Esperado |
|---|---|---|
| 1 | 1 h → s | `3600 s` |
| 2 | 2,5 h → min | `150 min` |
| 3 | 90 min → h | `1,5 h` |
| 4 | 1 km → m | `1000 m` |
| 5 | 1 m → cm | `100 cm` |
| 6 | 10 ft → cm | `304,8 cm` |
| 7 | 1 in → cm | `2,54 cm` |
| 8 | 5 m² → cm² | `50000 cm²` |
| 9 | 1 ft² → cm² | `929,0304 cm²` |
| 10 | 1 m³ → L | `1000 L` |
| 11 | 1 gal → L | `3,785412 L` |
| 12 | 1 kg → g | `1000 g` |
| 13 | 1 lb → g | `453,59237 g` |
| 14 | 100 °C → °F | `212 °F` |
| 15 | 100 °C → K | `373,15 K` |
| 16 | 32 °F → °C | `0 °C` |
| 17 | 0 K → °C | `-273,15 °C` |
| 18 | 300 K → °F | `80,33 °F` |
| 19 | 1 d → h | `24 h` |
| 20 | 1 mes → h | `720 h` |
| 21 | 1 año → h | `8760 h` |
| 22 | 90 d → mes | `3 mes` |
| 23 | 1 año → d | `365 d` |
| 24 | 1 mes → s | `2592000 s` |
| — | Entradas inválidas: `abc`, vacío, `-5 m`, `-300 °C`, `1e20`, `Infinity`, `m → kg` | **Rechazadas** con mensaje claro |
| — | Casos límite: cero absoluto exacto, misma unidad origen/destino | Funcionan correctamente |

## 10. Diagrama de flujo del algoritmo

> **Diagrama de toda la página en la app**: además de este Mermaid, la aplicación incluye el flujo completo **visible y escalable** (SVG inline) justo debajo del formulario: mapa de la página (encabezado, formulario, historial, fórmulas y pie) y pasos de interacción desde INICIO hasta FIN, escalado automáticamente para celulares y computadores. Ver «Diagrama de flujo de la página» en `index.html`.

```mermaid
flowchart TD
    A([Inicio]) --> B[Elegir magnitud]
    B --> C[Poblar selectores con las unidades de esa magnitud]
    C --> D[Ingresar valor]
    D --> E[Elegir unidad de origen y de destino]
    E --> F[Pulsar «Convertir» o Enter]
    F --> G{¿Magnitud válida?}
    G -- No --> Z[Mostrar error: magnitud no válida]
    G -- Sí --> H{¿Valor numérico y en rango?}
    H -- No --> Z
    H -- Sí --> I{¿Negativo?}
    I -- Sí, y no es temperatura --> Z
    I -- No, o es temperatura --> J{¿Temperatura?}
    J -- Sí --> K{¿Bajo el cero absoluto?}
    K -- Sí --> Z
    K -- No --> L[Convertir pasando por °C]
    J -- No --> M{¿Unidades elegidas y compatibles?}
    M -- No --> Z
    M -- Sí --> N["resultado = valor × factor(origen) ÷ factor(destino)"]
    L --> O[Formatear salida: 6 decimales, coma decimal]
    N --> O
    O --> P[Mostrar resultado con símbolo + guardar en historial]
    Z --> D
    P --> Q{¿Otra conversión?}
    Q -- Sí --> R[«Nueva conversión»: limpiar formulario]
    R --> D
    Q -- No --> S([Fin])
```

## 11. Decisiones y ambigüedades resueltas (documentación solicitada)

- **Coma o punto decimal**: se acepta `2,5` y `2.5` (se normaliza a `.` internamente antes de validar). Se rechaza cualquier otra cosa (letras, espacios internos, múltiples separadores).
- **Negativos**: solo en temperatura (hasta el cero absoluto). En longitud, área, volumen, masa y tiempo se rechazan.
- **Origen = destino**: se devuelve el mismo valor (ej.: `2,5 m = 2,5 m`).
- **Precisión**: los cálculos internos usan `double` sin redondeo; el redondeo (6 decimales) ocurre **solo al mostrar**, y se aplica `toFixed(6)` + recorte de ceros, lo que también absorbe errores de coma flotante (`0,1 + 0,2 → 0,3`).
- **Notación científica**: `|n| ≥ 1×10^12` o `|n| < 1×10^-6` (distinto de 0), con mantisa de hasta 6 cifras significativas.
- **Límite de rango razonable**: `|v| ≤ 1×10^15` para entradas; se rechazan `NaN`, `Infinity` y resultados desbordados.
- **Intercambiar unidades**: intercambia los selectores y, si hay un valor escrito, **reconvierte automáticamente** (la opción más útil y simple).
- **Historial**: máximo 10 entradas, solo en memoria (`Array` en RAM), la más reciente primero; incluye botón «Borrar historial».
- **Nueva conversión**: limpia valor, unidades y mensajes (la magnitud vuelve a la primera opción) y devuelve el foco al campo «Valor»; **no** borra el historial ni recarga la página.
- **Temperatura**: siempre se convierte pasando por °C; nunca se aplican factores multiplicativos. Se valida contra el cero absoluto en la **unidad de entrada** (−273,15 °C / −459,67 °F / 0 K).
- **Símbolos**: `mm²`, `cm³`, `°C`, `°F`, `m³` usan Unicode directamente (archivos en UTF-8).
- **Tiempo con día, mes y año**: se agregaron `d` (86 400 s), `mes` (30 días = 2 592 000 s) y `año` (365 días = 31 536 000 s), todos con factores **exactos y simplificados** documentados en el README (se evita la ambigüedad del año astronómico 365,25 d y del mes promedio 30,44 d).
- **Diagrama de toda la página**: SVG inline en `index.html` (sin internet, escalable, accesible con `role="img"`), además del Mermaid en el README.
- **Vista celular / PWA**: `manifest.webmanifest` + `icon.svg` + `theme-color` permiten «Añadir a pantalla de inicio»; no se requieren PNG (se usa un SVG escalable). GitHub Pages queda documentado en §7.2 para enlace público.
- **Red de seguridad**: toda la lógica de conversión está envuelta en `try/catch`; ningún error queda sin controlar y la interfaz nunca se rompe.

---

*Actividad «Física aplicada al ADSO» · Factores exactos del SI (1 in = 0,0254 m · 1 ft = 0,3048 m · 1 lb = 0,45359237 kg · 1 gal US = 0,003785411784 m³).*
