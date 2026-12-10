/* ─────────────────────────────────────────────────────────
   History Card · Historial (MARS)
   Las piezas de «3 · Componentes creados o actualizados» en MARS:
   History Card / Orden, / Ítem, / Estado, / Servicio, / OKY Cash e
   / Ítem · OKY Cash. Usan las mismas clases `oky-hist-*` que el
   Historial del prototipo (/historial), así que un cambio de estilo
   se ve igual en la story y en el flujo.
───────────────────────────────────────────────────────── */

const FIGMA = "https://www.figma.com/design/5j7iSrNCzdga5CikWyoKJx/MARS?node-id=";

export const MARS_HISTORY_NODES = {
  orden: "9079:139671",
  item: "9079:139661",
  estado: "9079:139624",
  servicio: "9079:139695",
  okyCash: "9245:39924",
  itemOkyCash: "9245:39421",
  matriz: "9121:102090",
};

export const marsLink = (key) => `${FIGMA}${MARS_HISTORY_NODES[key].replace(":", "-")}`;

/* «History Card / Estado»: 11 variantes, solo texto y color semántico,
   sin ícono, alineadas a la derecha. Mismo orden y familias que la tabla
   «Matriz · Pastillas de estado» de Pages 3.0. */
export const HIST_STATES = [
  { label: "Exitoso", tone: "success", family: "Éxito", when: "Ítem comprado o entregado sin problema." },
  { label: "Reembolsado", tone: "success", family: "Éxito", when: "Ítem fallido cuyo dinero ya volvió." },
  { label: "Pagado", tone: "success", family: "Éxito", when: "Pago de servicio (EEGSA, EMPAGUA, Sky…)." },
  { label: "Sin canjear", tone: "info", family: "Info", when: "Vale GT con estado en tiempo real (cashi), aún sin usar." },
  { label: "Sin usar", tone: "info", family: "Info", when: "Gift card USA en Para mí, o vale GT cuyo canje no podemos trackear." },
  { label: "En proceso", tone: "info", family: "Info", when: "Recarga telco (Tigo) que todavía no se acredita." },
  { label: "Canjeado", tone: "neutral", family: "Neutro", when: "Vale GT ya canjeado en tienda (cashi)." },
  { label: "Usada", tone: "neutral", family: "Neutro", when: "Gift card USA marcada a mano como usada." },
  { label: "Expirado", tone: "warning", family: "Aviso", when: "Vale vencido. No aplica a gift cards USA." },
  { label: "Agotado", tone: "warning", family: "Aviso", when: "Producto agotado: el botón es «Ver similares»." },
  { label: "Fallido", tone: "error", family: "Error", when: "La compra o el pago no se hizo. Logo desaturado y ✕ en la card." },
];

const TONE = Object.fromEntries(HIST_STATES.map((s) => [s.label, s.tone]));

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function histPill(label) {
  return `<span class="oky-hist-pill is-${TONE[label] || "success"}">${esc(label)}</span>`;
}

/* Logo del ítem: 64 × 40, esquinas de 4 y borde gris. */
const logoTile = ({ logo, bg = "#ffffff", failed = false }) => `
  <span class="oky-hist-logo" style="background:${bg}">
    <img src="${logo}" alt="" />
    ${failed ? `<span class="oky-hist-x" aria-hidden="true"><i class="fa-solid fa-circle-xmark"></i></span>` : ""}
  </span>`;

/* «History Card / Ítem»: logo, marca, producto, pastilla y ⋮. */
export function histItem({ logo, bg, brand, product, status = "Exitoso", menu = true }) {
  const failed = status === "Fallido";
  return `
    <div class="oky-hist-item${failed ? " is-failed" : ""}">
      <span class="oky-hist-item-main">
        ${logoTile({ logo, bg, failed })}
        <span class="oky-hist-text">
          <span class="oky-hist-brand">${esc(brand)}</span>
          <span class="oky-hist-product">${esc(product)}</span>
        </span>
      </span>
      ${status ? histPill(status) : ""}
      ${
        menu
          ? `<span class="oky-hist-more" aria-hidden="true"><i class="fa-solid fa-ellipsis-vertical"></i></span>`
          : ""
      }
    </div>`;
}

/* «History Card / Ítem · OKY Cash»: donde va el producto, la moneda con
   lo que pasó, en el verde de OKY Cash. El monto, a la derecha. */
export function histCashItem({ logo, bg, brand, kind = "earned", amount }) {
  const what = kind === "used" ? "Pagado con OKY Cash" : kind === "refund" ? "Reembolso en OKY Cash" : "OKY Cash ganado";
  const tone = kind === "used" ? "debit" : "credit";
  return `
    <div class="oky-hist-item">
      <span class="oky-hist-item-main">
        ${logoTile({ logo, bg })}
        <span class="oky-hist-text">
          <span class="oky-hist-brand">${esc(brand)}</span>
          <span class="oky-hist-cash-what"><img src="oky-cash-coin.png" alt="" />${what}</span>
        </span>
      </span>
      <span class="oky-hist-cash-amt is-${tone}">${esc(amount)}</span>
    </div>`;
}

/* Pie de la orden: una fila por método de reembolso, OKY Cash ganado y
   código promocional. Nunca un reembolso combinado. */
export function histFoot(kind, amount) {
  const coin = `<img class="oky-hist-foot-coin" src="oky-cash-coin.png" alt="" />`;
  const rows = {
    card: `<div class="oky-hist-foot is-card"><i class="fa-solid fa-building-columns" aria-hidden="true"></i><span>Reembolso a tu tarjeta</span><strong>${amount}</strong></div>`,
    paypal: `<div class="oky-hist-foot is-card"><i class="fa-brands fa-cc-paypal" aria-hidden="true"></i><span>Reembolso a Paypal</span><strong>${amount}</strong></div>`,
    cashRefund: `<div class="oky-hist-foot is-cash">${coin}<span>Reembolso en OKY Cash</span><strong>${amount}</strong></div>`,
    earned: `<div class="oky-hist-foot is-cash">${coin}<span>OKY Cash ganado</span><strong>${amount}</strong></div>`,
    promo: `<div class="oky-hist-foot is-promo"><i class="fa-solid fa-tag" aria-hidden="true"></i><span>Código promocional</span><strong>${amount}</strong></div>`,
  };
  return rows[kind] || "";
}

export const SERVICE_ART = {
  generico: "pagos-ic-servicios.png",
  electrico: "servicio-3d-electrica.png",
  agua: "servicio-3d-agua.png",
  internet: "servicio-3d-internet.png",
  cable: "servicio-3d-cable.png",
  movil: "servicio-3d-movil.png",
  gas: "servicio-3d-gas.png",
};

export const SERVICE_TYPES = Object.keys(SERVICE_ART);

/* Avatar sin fondo de color: emoji de «Para mí», de «Para otros» o el
   ícono 3D del servicio. */
function avatar(kind) {
  if (kind === "mi") return `<span class="oky-hist-avatar"><img src="oky-emoji-para-mi.png" alt="" /></span>`;
  if (kind === "otros") return `<span class="oky-hist-avatar"><img src="oky-emoji-para-otros.png" alt="" /></span>`;
  return `<span class="oky-hist-avatar is-service"><img src="${SERVICE_ART[kind] || SERVICE_ART.generico}" alt="" /></span>`;
}

/* «History Card / Orden»: cerrada (chevron a la derecha, sin chips) o
   abierta (chevron abajo, ítems y pie). */
export function histOrder({ avatarKind = "otros", date, num, who, amount, open = false, items = [], foot = [] }) {
  return `
    <article class="oky-hist-card${open ? " is-open" : ""}">
      <div class="oky-hist-head">
        ${avatar(avatarKind)}
        <span class="oky-hist-titles">
          <span class="oky-hist-date">${esc(date)}</span>
          <span class="oky-hist-note">#${esc(num)} · ${esc(who)}</span>
        </span>
        <span class="oky-hist-amount">${esc(amount)}</span>
        <i class="fa-solid fa-chevron-${open ? "down" : "right"} oky-hist-go" aria-hidden="true"></i>
      </div>
      ${
        open
          ? `<hr class="oky-hist-divider" />
      <div class="oky-hist-items">${items.map(histItem).join("")}</div>
      ${foot.map(([kind, value]) => histFoot(kind, value)).join("")}`
          : ""
      }
    </article>`;
}

/* «History Card / OKY Cash»: misma anatomía que la Orden, con la moneda
   en el avatar y la insignia de entrada o salida. Lo que entra va en el
   teal de OKY Cash y lo que sale en morado. */
export function histCash({ kind = "earned", date, num, total, open = false, lines = [] }) {
  const positive = kind !== "used";
  const word = kind === "used" ? "Usado" : kind === "refund" ? "Reembolso" : "Ganado";
  const coin = positive ? "oky-activity-earned.png" : "oky-activity-used.png";
  const badge = positive
    ? `<span class="oky-hist-badge is-up"><img src="oky-activity-up-aqua-oscuro.png" alt="" /></span>`
    : `<span class="oky-hist-badge is-down"><img src="oky-activity-down.png" alt="" /></span>`;
  return `
    <article class="oky-hist-card is-cash${open ? " is-open" : ""}">
      <div class="oky-hist-head">
        <span class="oky-hist-avatar is-cash"><img src="${coin}" alt="" />${badge}</span>
        <span class="oky-hist-titles">
          <span class="oky-hist-date">${esc(date)}</span>
          <span class="oky-hist-note">#${esc(num)} · ${word}</span>
        </span>
        <span class="oky-hist-amount is-${positive ? "credit" : "debit"}">${positive ? "+" : "-"} ${esc(total)}</span>
        <i class="fa-solid fa-chevron-${open ? "down" : "right"} oky-hist-go" aria-hidden="true"></i>
      </div>
      ${
        open
          ? `<hr class="oky-hist-divider" />
      <div class="oky-hist-items">${lines.map((l) => histCashItem({ kind, ...l })).join("")}</div>`
          : ""
      }
    </article>`;
}

/* «History Card / Servicio»: Estado (Pagado / Fallido) × Avatar
   (Ícono / Logo). Pagado lleva el monto local; Fallido, la pastilla y el
   monto tachado en gris. */
export function histService({
  state = "Pagado",
  avatarKind = "icono",
  service = "electrico",
  date = "24 / AGO / 2026",
  amount = "$20.00",
  local = "Q155",
  provider = "EEGSA",
  logo = "eggsa.png",
}) {
  const failed = state === "Fallido";
  const lead =
    avatarKind === "logo"
      ? `<span class="oky-hist-svc-logo"><img src="${logo}" alt="" /></span>`
      : `<span class="oky-hist-svc-avatar"><img src="${SERVICE_ART[service] || SERVICE_ART.generico}" alt="" /></span>`;
  return `
    <article class="oky-hist-svc${failed ? " is-failed" : ""}${avatarKind === "logo" ? " has-logo" : ""}">
      ${lead}
      <div class="oky-hist-svc-body">
        <div class="oky-hist-svc-top">
          <span class="oky-hist-date">${esc(date)}</span>
          <span class="oky-hist-amount">${esc(amount)}</span>
        </div>
        <div class="oky-hist-svc-meta">
          ${avatarKind === "logo" ? "" : `<span class="oky-hist-svc-mini"><img src="${logo}" alt="" /></span>`}
          <span class="oky-hist-svc-provider">${esc(provider)}</span>
          ${failed ? histPill("Fallido") : `<span class="oky-hist-svc-local">${esc(local)}</span>`}
        </div>
      </div>
    </article>`;
}
