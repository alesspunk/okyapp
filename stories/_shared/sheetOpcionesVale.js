/* ─────────────────────────────────────────────────────────
   Sheet / Opciones del vale (MARS 9079:139720)
   La hoja del ⋮ de un ítem del Historial: asa, filas con ícono, rótulo
   y chevron (o interruptor), separadas por una línea. Usa las mismas
   clases que la hoja del prototipo (`oky-flow-cardmenu` +
   `oky-hist-sheet`), así que un cambio de estilo se ve igual en la
   story y en /historial.
───────────────────────────────────────────────────────── */

const FIGMA = "https://www.figma.com/design/5j7iSrNCzdga5CikWyoKJx/MARS?node-id=";

export const SHEET_OPCIONES_NODE = "9079:139720";
export const sheetOpcionesLink = (id = SHEET_OPCIONES_NODE) => `${FIGMA}${id.replace(":", "-")}`;

/* Filas: [ícono, rótulo, tipo]. tipo: "go" (chevron), "off"/"on"
   (interruptor), o { disabled: "Agotado" | "En proceso" } (fila apagada
   con la pastilla que dice por qué). */
const CART = "cart-shopping";
const DETAIL = ["magnifying-glass", "Ver detalle del vale"];
const RECEIPT = ["file-invoice-dollar", "Enviar recibo"];
const PHOTO = ["camera", "Mándale foto"];

export const SHEET_OPCIONES_STATES = [
  {
    key: "default",
    label: "Default",
    id: "9079:139721",
    when: "Vale GT exitoso, sin estado en tiempo real.",
    rows: [[CART, "Agregar al carrito"], PHOTO, DETAIL, RECEIPT],
  },
  {
    key: "agotado",
    label: "Agotado",
    id: "9079:139743",
    when: "El producto se agotó: no se puede volver a comprar y aparece «Ver similares».",
    rows: [[CART, "Agregar al carrito", { disabled: "Agotado" }], ["table-cells-large", "Ver similares"], PHOTO, DETAIL, RECEIPT],
  },
  {
    key: "servicios",
    label: "Servicios",
    id: "9079:139771",
    when: "Pago de servicio (EEGSA, EMPAGUA…). El interruptor es el recordatorio de pago.",
    rows: [["rotate-right", "Pagar de nuevo"], DETAIL, ["bell", "Recordatorio de pago", "on"], RECEIPT],
  },
  {
    key: "proceso",
    label: "En proceso",
    id: "9079:139795",
    when: "Recarga telco (Tigo) que todavía no se acredita: no hay código que mandar.",
    rows: [[CART, "Volver a recargar", { disabled: "En proceso" }], DETAIL, RECEIPT],
  },
  {
    key: "fallido",
    label: "Fallido",
    id: "9079:139823",
    when: "La compra no se hizo.",
    rows: [[CART, "Volver a comprar"], ["circle-question", "¿Qué pasó?"], DETAIL, RECEIPT],
  },
  {
    key: "acreditado",
    label: "Acreditado",
    id: "9079:139845",
    when: "Recarga telco ya acreditada.",
    rows: [[CART, "Volver a recargar"], DETAIL, RECEIPT],
  },
  {
    key: "giftcard",
    label: "Gift card",
    id: "9079:139873",
    when: "Gift card USA sin usar: se marca a mano.",
    rows: [[CART, "Agregar al carrito"], ["check-double", "Marcar como usada", "off"], DETAIL, RECEIPT],
  },
  {
    key: "canjeado",
    label: "Canjeado",
    id: "9216:39421",
    when: "Vale GT ya canjeado en tienda (cashi).",
    rows: [[CART, "Agregar al carrito"], DETAIL, RECEIPT],
  },
  {
    key: "expirado",
    label: "Expirado",
    id: "9216:39443",
    when: "Vale vencido.",
    rows: [[CART, "Agregar al carrito"], DETAIL, RECEIPT],
  },
  {
    key: "usada",
    label: "Usada",
    id: "9216:39465",
    when: "Gift card USA marcada como usada: el interruptor queda encendido.",
    rows: [[CART, "Agregar al carrito"], ["check-double", "Marcar como usada", "on"], DETAIL, RECEIPT],
  },
];

const PILL_TONE = { Agotado: "warning", "En proceso": "info" };

function sheetRow([icon, label, kind = "go"]) {
  if (kind === "on" || kind === "off") {
    const on = kind === "on";
    return `
      <button class="oky-flow-cardmenu-row oky-hist-sheet-row oky-flow-switch${on ? " is-on" : ""}" type="button" role="switch" aria-checked="${on}">
        <i class="fa-solid fa-${icon} oky-hist-sheet-icon" aria-hidden="true"></i>
        <span class="oky-flow-cardmenu-label">${label}</span>
        <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
      </button>`;
  }
  if (kind && kind.disabled) {
    return `
      <div class="oky-flow-cardmenu-row oky-hist-sheet-row is-disabled" aria-disabled="true">
        <i class="fa-solid fa-${icon} oky-hist-sheet-icon" aria-hidden="true"></i>
        <span class="oky-flow-cardmenu-label">${label}</span>
        <span class="oky-hist-pill is-${PILL_TONE[kind.disabled] || "info"}">${kind.disabled}</span>
        <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
      </div>`;
  }
  return `
    <button class="oky-flow-cardmenu-row oky-hist-sheet-row" type="button">
      <i class="fa-solid fa-${icon} oky-hist-sheet-icon" aria-hidden="true"></i>
      <span class="oky-flow-cardmenu-label">${label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
    </button>`;
}

/* La hoja suelta, sin atenuado ni animación (`is-inline`), para verla
   en la story. En el prototipo va pegada al borde de abajo. */
export function renderSheetOpciones(key = "default", { brand = "Cemaco", inline = true } = {}) {
  const st = SHEET_OPCIONES_STATES.find((s) => s.key === key) || SHEET_OPCIONES_STATES[0];
  return `
    <section class="oky-flow-cardmenu oky-hist-sheet${inline ? " is-inline" : ""}" role="dialog" aria-label="Opciones de ${brand}">
      <span class="oky-hist-sheet-handle" aria-hidden="true"></span>
      ${st.rows.map(sheetRow).join("")}
    </section>`;
}
