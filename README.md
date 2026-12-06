# BrechaVE — Calculadora BCV a USDT P2P, Brecha Cambiaria y Conversor Venezuela

[![GitHub Pages](https://img.shields.io/badge/Demo%20en%20Vivo-GitHub%20Pages-10b981?style=for-the-badge&logo=github)](https://diegol117.github.io/brechave-calculadora-bcv-usdt/)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-0d9488?style=for-the-badge)](./LICENSE)
[![Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20Tailwind%20CSS%20%7C%20ES%20Modules-06b6d4?style=for-the-badge)](#arquitectura-y-tecnologías)

**BrechaVE** es una aplicación web gratuita y de código abierto diseñada para **Venezuela** que permite calcular en tiempo real la **brecha cambiaria** entre la **tasa oficial del Banco Central de Venezuela (BCV)** y el mercado **USDT P2P / dólar paralelo**, realizar conversiones bidireccionales al instante y simular escenarios de arbitraje o compra/venta con porcentajes de descuento.

> 🔗 **Acceso directo a la herramienta:** [https://diegol117.github.io/brechave-calculadora-bcv-usdt/](https://diegol117.github.io/brechave-calculadora-bcv-usdt/)

---

## Tabla de Contenidos

- [Características Principales](#-características-principales)
- [¿Qué calcula exactamente BrechaVE?](#-qué-calcula-exactamente-brechave)
- [Fuentes de Tasas y Sincronización](#-fuentes-de-tasas-y-sincronización)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Arquitectura y Tecnologías](#-arquitectura-y-tecnologías)
- [Despliegue en GitHub Pages](#-despliegue-en-github-pages)
- [Descargo de Responsabilidad](#-descargo-de-responsabilidad)
- [Autor](#-autor)

---

## Características Principales

- **Sincronización Automática cada 5 Minutos:** Consulta en vivo la tasa **BCV Oficial** y la cotización **USDT P2P**, con opción de actualización manual instantánea o pausa del temporizador automático.
- **Caché Local Inteligente (`localStorage`):** Guarda la última cotización válida para mostrar cálculos inmediatos al abrir la página, incluso ante intermitencias de red.
- **Modo Bidireccional (`USD/EUR → USDT` y `USDT → USD BCV`):** Invierte la dirección del cálculo con un solo clic para conocer cuánto recibes en USDT partiendo de divisas a tasa oficial, o su equivalente en USD BCV partiendo de USDT.
- **Simulador de Descuento Integrado:** Control deslizante (*slider*) e entrada numérica sincronizados (`0%` a `100%`) para aplicar descuentos comerciales o comisiones antes de la conversión.
- **Equivalentes Directos en Bolívares (Bs.):** Visualización simultánea del monto total en bolívares tanto a tasa **BCV** como a tasa **USDT P2P**, junto con la diferencia neta en bolívares.
- **Panel de Proporciones y Brecha Cambiaria:**
  - Proporción **Oficial / Paralelo** ($\text{BCV} \div \text{P2P}$).
  - Proporción **Paralelo / Oficial** ($\text{P2P} \div \text{BCV}$).
  - Diferencial porcentual **Cambio Oficial / Paralelo (%)**.
  - Sobreprecio o **Brecha Cambiaria (%)** entre el mercado P2P y la tasa BCV.
- **Conversor Rápido Bidireccional:** Módulo independiente para conversiones directas 1:1 ajustadas sin descuento (`USD → USDT` y `USDT → USD`) con botón de copiado rápido al portapapeles.
- **Interfaz Moderna y Responsiva:** Soporte nativo para **modo oscuro / modo claro**, montos predefinidos (`100`, `500`, `1,000`, `2,200`), validación contra división por cero y notificaciones *toast*.

---

## ¿Qué calcula exactamente BrechaVE?

Para una tasa oficial $T_{\text{BCV}}$ y una tasa paralela $T_{\text{P2P}}$:

| Indicador / Operación | Fórmula aplicada | Descripción |
| :--- | :--- | :--- |
| **Proporción Oficial / Paralelo** | $\frac{T_{\text{BCV}}}{T_{\text{P2P}}}$ | Factor de conversión de USD/EUR oficial a USDT. |
| **Proporción Paralelo / Oficial** | $\frac{T_{\text{P2P}}}{T_{\text{BCV}}}$ | Factor de conversión de USDT a USD a tasa BCV. |
| **La Brecha (P2P vs BCV)** | $\left(\frac{T_{\text{P2P}}}{T_{\text{BCV}}} - 1\right) \times 100$ | Porcentaje de sobreprecio del USDT P2P frente al BCV. |
| **Conversión Neta (`USD → USDT`)** | $\text{Monto} \times \left(1 - \frac{\text{Desc}\%}{100}\right) \times \frac{T_{\text{BCV}}}{T_{\text{P2P}}}$ | Total neto en USDT tras aplicar descuento y ajuste cambiario. |
| **Conversión Inversa (`USDT → USD`)** | $\text{Monto} \times \left(1 - \frac{\text{Desc}\%}{100}\right) \times \frac{T_{\text{P2P}}}{T_{\text{BCV}}}$ | Equivalente neto en USD BCV partiendo de un saldo en USDT. |

---

## Fuentes de Tasas y Sincronización

El servicio de tasas (`ratesService.js`) implementa una estrategia de consulta en cascada con respaldo automático (*fallback*) para garantizar disponibilidad:

1. **Fuente principal:** API de tasas actuales (`usdt.com.ve`) para BCV y mercado P2P.
2. **Respaldo BCV Oficial:** `DolarApi` (`/v1/dolares/oficial`).
3. **Respaldo USDT P2P / Paralelo:** `DolarApi` (`/v1/dolares/paralelo`) y `CriptoYa` (referencia Binance P2P `USDT/VES`).
4. **Edición Manual:** Cualquier campo de tasa puede editarse manualmente en tiempo real para simular escenarios personalizados.

---

## Estructura del Proyecto

```text
brechave-calculadora-bcv-usdt/
├── index.html               # Estructura principal, metadatos SEO, JSON-LD y favicon SVG
├── robots.txt               # Directivas de rastreo para motores de búsqueda
├── sitemap.xml              # Mapa del sitio para Google Search Console
├── README.md                # Documentación del proyecto
└── assets/
    ├── css/
    │   └── styles.css       # Estilos complementarios
    └── js/
        ├── main.js          # Orquestador de eventos, estado, tema y sincronización
        ├── calculator.js    # Motor matemático puro de brecha, proporciones y conversión
        ├── ratesService.js  # Consumo de APIs públicas con fallback y caché local
        └── ui.js            # Renderizado del DOM, formateo numérico, toast y portapapeles
```

---

## Arquitectura y Tecnologías

- **HTML5 Semántico & SEO Técnico:** Etiquetas `Open Graph`, `Twitter Cards`, URL canónica, `robots.txt`, `sitemap.xml` y datos estructurados `Schema.org` (`WebApplication`).
- **Tailwind CSS:** Diseño responsivo *mobile-first* con tipografía tabular (`Inter` + `JetBrains Mono`) y tema claro/oscuro.
- **JavaScript Modular (ES Modules):** Separación clara de responsabilidades sin dependencias externas ni pasos de compilación (*zero-build*), listo para alojarse directamente en **GitHub Pages**.

---

## Despliegue en GitHub Pages

1. Clona o sube este repositorio a tu cuenta de GitHub:
   ```bash
   git clone https://github.com/diegol117/brechave-calculadora-bcv-usdt.git
   ```
2. En GitHub, dirígete a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`.
4. Guarda los cambios; en pocos minutos el sitio estará activo en `https://diegol117.github.io/brechave-calculadora-bcv-usdt/`.

> **Tip para probar en local:** Debido a que el proyecto utiliza ES Modules (`<script type="module">`), ábrelo mediante un servidor local (por ejemplo, `python -m http.server 8080` o la extensión *Live Server* de VS Code) en lugar de abrir el archivo con `file://`.

---

## Descargo de Responsabilidad

Los valores mostrados en **BrechaVE** provienen de fuentes públicas de referencia y tienen fines exclusivamente informativos y de cálculo matemático. Esta herramienta no constituye asesoría financiera, cambiaria ni de inversión.

---

## Autor

Desarrollado por **Diego Linares** ([@diegol117](https://github.com/diegol117))

- **GitHub:** [github.com/diegol117](https://github.com/diegol117)
- **Portafolio:** [diegol117.github.io](https://diegol117.github.io/)
- **LinkedIn:** [linkedin.com/in/diegolinares117](https://www.linkedin.com/in/diegolinares117/)