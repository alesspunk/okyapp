/* ─────────────────────────────────────────────────────────
   Molecules / History Card
   9 variantes de historial: Pago de servicios · OKY Cash ·
   Recargas de saldo · Yayo Pago aprobado · Recarga · Vencida · Rechazada ·
   Giftcards archivadas · OKY Vales
───────────────────────────────────────────────────────── */

import {
  findHistoryCard,
  HISTORY_CARD_PATHS,
  HISTORY_CARD_VARIANTS,
  renderHistoryCard,
  resolveHistoryCard,
} from "./_shared/historyCards";

import { renderCashAdjust, renderCashEarnedPending, renderCashMovement } from "./_shared/okyCashParts";
import {
  HIST_STATES,
  histCash,
  histItem,
  histOrder,
  histPill,
  histService,
  marsLink,
  MARS_HISTORY_NODES,
} from "./_shared/historyCardsMars";
export default {
  title: "Molecules/History Card",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "**History Card** es la molécula de fila de historial. Card blanca de `328px`, borde `--border-main`, " +
          "radio `20px` y shadow `card-shadow`, con el **ícono Font Awesome a la izquierda** dentro del avatar " +
          "circular de `41px`. " +
          "Tiene dos anatomías: **row** (avatar + fecha/monto + fila meta) para Pago de servicios, OKY Cash, " +
          "Recargas y los cuatro estados de Yayo; y **order** (header con iniciales + divider + lista de ítems) " +
          "para Giftcards archivadas y OKY Vales. " +
          "Tipografía Nunito Sans en todas las variantes, alineada a los tokens `Summary Total` (Bold 14/1.43/0.15) y " +
          "`Summary Text` (Regular 14/1.75/0.15) del DS. " +
          "Colores 100% por token: `--primary-base` (fecha, monto, producto), `--text-secondary` (marca, orden, " +
          "monto local), `--text-primary`, `--border-main`, `--white`, `--divider`, `--disable-main` (avatar " +
          "del estado rechazado) y los tokens de soporte en el chip de estado: `--success-bg` / `--success-text` / " +
          "`--success-main` y `--error-bg` / `--error-text` / `--error-main`. " +
          "Todos los logos son assets que ya existían en `/images` (`claro.webp`, `tigo.webp`, `mcdonalds.webp`, " +
          "`target.webp`, `plp-cajita-feliz.webp`).",
      },
    },
  },
  argTypes: {
    variantPath: {
      control: "select",
      options: HISTORY_CARD_PATHS,
      description: "Selecciona la variante base del componente.",
    },
    date: {
      control: "text",
      description: "Fecha del movimiento. Base Figma: `24 / AGO / 2026`.",
    },
    amount: {
      control: "text",
      description: "Monto principal. Acepta signo (`+ $4.07`) o negativo (`-Q120.00`).",
    },
    chipLabel: {
      control: "text",
      description: "Copy del chip de estado. Solo aplica en las variantes que tienen chip.",
    },
    showMeta: {
      control: "boolean",
      description: "Muestra el ID de Figma debajo del playground.",
    },
  },
};

export const DocsPlayground = {
  name: "Docs Playground",
  args: {
    variantPath: "Molecule/History Card/Service Payment",
    date: "",
    amount: "",
    chipLabel: "",
    showMeta: true,
  },
  render: (args) => {
    const card = resolveHistoryCard(args);
    const base = findHistoryCard(args.variantPath);

    return `
      <div class="mars-story">
        <div class="mars-label">Variant: ${card.path}</div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          ${base.recommendation}
        </div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          Layout: ${card.layout} · Width: 328px · Border: --border-main · Ícono FA: ${
            card.icon ? `${card.icon.weight} ${card.icon.glyph}` : "iniciales"
          }
        </div>
        ${args.showMeta ? `<div class="mars-label">ID Figma: ${card.id}</div>` : ""}
        ${renderHistoryCard(card)}
      </div>
    `;
  },
};

export const Variants = {
  name: "Variants",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: "Las 9 variantes de historial (con los 4 estados de Yayo). Las dos últimas usan la anatomía `order` con lista de ítems.",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div style="display:flex;flex-direction:column;gap:20px">
        ${HISTORY_CARD_VARIANTS.map(
          (card) => `
          <div>
            <div class="mars-label" style="margin-bottom:8px">${card.path} · ${card.id}</div>
            ${renderHistoryCard(card)}
          </div>
        `,
        ).join("")}
      </div>
    </div>
  `,
};

export const StatusChips = {
  name: "Status Chips",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "El chip de estado va **sin ícono** (decisión del equipo, 29/10): solo texto y color de los tokens de soporte. " +
          "`is-success` usa `--success-bg` / `--success-text` e `is-error` usa `--error-bg` / `--error-text`.",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <span class="history-card-chip is-success">Acreditado</span>
        <span class="history-card-chip is-success">Pago aprobado</span>
        <span class="history-card-chip is-error">Rechazada</span>
      </div>
    </div>
  `,
};

/* ── OKY Cash / Movimiento (sprint 20/10) ─────────────────
   La fila de OKY Cash de Mi billetera con su panel plegable:
   «Con qué lo ganaste» (ganado) / «En qué lo usaste» (usado). Al
   usarlo, el desglose incluye el costo por servicio. */
export const OkyCashMovement = {
  name: "OKY Cash · Movimiento",
  render: () => `
    <div style="display:flex;flex-direction:column;gap:16px">
      ${renderCashMovement({ positive: true, open: false })}
      ${renderCashMovement({ positive: true, open: true })}
      ${renderCashMovement({ positive: false, open: false, order: "Orden #11112443" })}
      ${renderCashMovement({ positive: false, open: true, order: "Orden #11112443" })}
    </div>`,
};



const MARS_MOV = "https://www.figma.com/design/5j7iSrNCzdga5CikWyoKJx/MARS?node-id=";
const movCell = (label, body) => `
  <div style="display:flex;flex-direction:column;gap:8px">
    <div class="mars-label">${label}</div>
    ${body}
  </div>`;

/* MARS «OKY Cash / Movimiento · Ajuste por devolución» (9079:140008):
   Saldo=Mixto | Alcanza | Cero × Cerrado | Abierto. */
export const OkyCashAjuste = {
  name: "OKY Cash · Movimiento · Ajuste por devolución",
  parameters: {
    docs: {
      description: {
        story:
          `MARS: [9079:140008](${MARS_MOV}9079-140008). Devolvieron un vale que había ganado OKY Cash: se descuenta lo ganado, ` +
          "primero del saldo de hoy y, si no alcanza, del próximo OKY Cash ganado. Nunca hay saldo negativo. " +
          "**Mixto**: parte hoy y parte después. **Alcanza**: todo sale del saldo. **Cero**: no hay saldo, chip «Pendiente» y monto $0.00.",
      },
    },
  },
  render: () => `
    <div class="mars-story" style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">
      ${["mixto", "alcanza", "cero"]
        .map(
          (saldo) => `
        <div style="display:flex;flex-direction:column;gap:16px">
          ${movCell(`Saldo=${saldo[0].toUpperCase() + saldo.slice(1)} · Cerrado`, renderCashAdjust({ saldo }))}
          ${movCell(`Saldo=${saldo[0].toUpperCase() + saldo.slice(1)} · Abierto`, renderCashAdjust({ saldo, open: true }))}
        </div>`,
        )
        .join("")}
    </div>`,
};

/* MARS «OKY Cash / Movimiento · Ganado con descuento pendiente»
   (9079:139898): Cerrado | Abierto. */
export const OkyCashGanadoPendiente = {
  name: "OKY Cash · Movimiento · Ganado con descuento pendiente",
  parameters: {
    docs: {
      description: {
        story:
          `MARS: [9079:139898](${MARS_MOV}9079-139898). El OKY Cash que se gana después de un ajuste: ` +
          "el desglose muestra lo ganado y, resaltado en warning, el descuento pendiente que se cobra de ahí.",
      },
    },
  },
  render: () => `
    <div class="mars-story" style="display:flex;flex-direction:column;gap:16px">
      ${movCell("Estado=Cerrado", renderCashEarnedPending())}
      ${movCell("Estado=Abierto", renderCashEarnedPending({ open: true }))}
    </div>`,
};

/* ── Historial (MARS · OA-548) ────────────────────────────
   Las History Card de «3 · Componentes creados o actualizados» en
   MARS, con la anatomía de la «Matriz · History Cards» de Pages 3.0.
   Comparten las clases `oky-hist-*` con el Historial del prototipo. */

const W = 328;
const col = (body, gap = 12) => `<div style="display:flex;flex-direction:column;gap:${gap}px;width:${W}px">${body}</div>`;
const cell = (label, body) => `
  <div style="display:flex;flex-direction:column;gap:8px">
    <div class="mars-label">${label}</div>
    ${body}
  </div>`;
const grid = (cells) => `<div class="mars-story"><div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">${cells.join("")}</div></div>`;
const figmaNote = (key) => `MARS: [${MARS_HISTORY_NODES[key]}](${marsLink(key)}).`;

const DATE = "24 / AGO / 2026";
const ITEMS = {
  cemaco: { logo: "cemaco.png", brand: "Cemaco", product: "Vale de Q300" },
  campero: { logo: "pollo-campero.webp", brand: "Pollo Campero", product: "Combo familiar" },
  mcd: { logo: "mcdonalds.webp", brand: "McDonald's", product: "Hamburguesa de Pollo" },
  tigo: { logo: "tigo.webp", brand: "Tigo", product: "Recarga Tiempo Aire Q50" },
  dominos: { logo: "dominos.png", brand: "Domino's", product: "Vale Q75" },
  nike: { logo: "oky-card-nike.png", brand: "Nike", product: "Gift Card $50" },
  amazon: { logo: "amazon.png", brand: "Amazon", product: "Gift Card $25" },
};

export const HistorialEstado = {
  name: "Historial · Estado (pastillas)",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "«History Card / Estado»: 11 variantes, **solo texto y color semántico, sin ícono**, alineadas a la derecha de la card. " +
          "Éxito `--success-bg` / `--success-text`, Info `--info-bg` / `--info-text`, Neutro `--divider` / `--text-secondary`, " +
          "Aviso `--warning-bg` / `--warning-text` y Error `--error-bg` / `--error-text`. Nunito Sans Regular 13 / 22, radio 16. " +
          figmaNote("estado"),
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <table style="border-collapse:collapse;font-family:'Nunito Sans',sans-serif;font-size:12px;color:var(--text-primary)">
        <thead><tr>${["Familia", "Pastilla", "Cuándo se usa"].map((h) => `<th style="text-align:left;padding:6px 12px;color:var(--text-secondary)">${h}</th>`).join("")}</tr></thead>
        <tbody>${HIST_STATES.map(
          (st) => `<tr style="border-top:1px solid var(--divider)">
            <td style="padding:8px 12px">${st.family}</td>
            <td style="padding:8px 12px">${histPill(st.label)}</td>
            <td style="padding:8px 12px;max-width:340px">${st.when}</td>
          </tr>`,
        ).join("")}</tbody>
      </table>
    </div>`,
};

export const HistorialItem = {
  name: "Historial · Ítem",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "«History Card / Ítem»: logo de 64 × 40 (esquinas de 4, borde gris), marca en `--text-secondary`, producto SemiBold 12 en " +
          "`--primary-base`, pastilla de estado y ⋮. Un ítem fallido lleva el logo desaturado, la ✕ roja arriba a la izquierda y el texto en gris. " +
          "Columnas: con y sin ⋮. " + figmaNote("item"),
      },
    },
  },
  render: () =>
    grid([
      cell("Con ⋮", col(HIST_STATES.map((st, i) => histItem({ ...Object.values(ITEMS)[i % 7], status: st.label })).join(""))),
      cell("Sin ⋮", col(HIST_STATES.map((st, i) => histItem({ ...Object.values(ITEMS)[i % 7], status: st.label, menu: false })).join(""))),
    ]),
};

export const HistorialOrden = {
  name: "Historial · Orden",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "«History Card / Orden» (Gift Cards y OKY Vales). **Cerrada:** avatar, fecha, «#orden · destinatario», monto y `chevron-right`, sin chips. " +
          "**Abierta:** `chevron-down`, línea punteada (`--pile-front`), los ítems y el pie: una fila por método de reembolso (tarjeta, PayPal u " +
          "OKY Cash, nunca combinado), «OKY Cash ganado» (solo gift cards USA) o «Código promocional». El avatar va sin fondo de color: " +
          "emoji de «Para mí», de «Para otros» o el ícono 3D del servicio. Solo una card abierta a la vez. " + figmaNote("orden"),
      },
    },
  },
  render: () =>
    grid([
      cell(
        "Cerrada · el avatar cambia según para quién es",
        col(
          [
            histOrder({ avatarKind: "otros", date: DATE, num: "01112477", who: "Daniel Paz", amount: "$23.39" }),
            histOrder({ avatarKind: "mi", date: "23 / SEP / 2025", num: "01112460", who: "Mi número", amount: "$160.00" }),
            histOrder({ avatarKind: "electrico", date: DATE, num: "01112481", who: "EEGSA", amount: "$20.00" }),
          ].join(""),
        ),
      ),
      cell(
        "Abierta · OKY Vales GT · mixta con reembolso por método",
        col(
          histOrder({
            avatarKind: "otros",
            date: DATE,
            num: "01112477",
            who: "Daniel Paz",
            amount: "$43.39",
            open: true,
            items: [
              { ...ITEMS.cemaco, status: "Sin canjear" },
              { ...ITEMS.tigo, status: "En proceso" },
              { ...ITEMS.campero, status: "Canjeado" },
              { ...ITEMS.dominos, status: "Fallido" },
            ],
            foot: [
              ["card", "$6.00"],
              ["cashRefund", "$4.00"],
            ],
          }),
        ),
      ),
      cell(
        "Abierta · Gift Cards USA · OKY Cash ganado y código",
        col(
          histOrder({
            avatarKind: "mi",
            date: "23 / SEP / 2025",
            num: "01112460",
            who: "Mi número",
            amount: "$70.00",
            open: true,
            items: [
              { ...ITEMS.nike, status: "Sin usar" },
              { ...ITEMS.amazon, status: "Usada" },
            ],
            foot: [
              ["promo", "−$5.00"],
              ["earned", "+$3.25"],
            ],
          }),
        ),
      ),
    ]),
};

export const HistorialServicio = {
  name: "Historial · Servicio",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "«History Card / Servicio»: Estado (Pagado / Fallido) × Avatar (Ícono / Logo). Pagado lleva el monto local («Q155»); Fallido, " +
          "la fecha y el monto tachado en `--text-secondary`, los logos a media opacidad y la pastilla «Fallido». Un pago exitoso no lleva pastilla. " +
          figmaNote("servicio"),
      },
    },
  },
  render: () =>
    grid([
      cell("Avatar = Ícono", col([histService({ state: "Pagado" }), histService({ state: "Fallido" })].join(""))),
      cell("Avatar = Logo", col([histService({ state: "Pagado", avatarKind: "logo" }), histService({ state: "Fallido", avatarKind: "logo" })].join(""))),
      cell(
        "Ícono por servicio",
        col(
          [
            histService({ service: "agua", provider: "EMPAGUA", logo: "empagua.webp", amount: "$12.77", local: "Q96.40" }),
            histService({ service: "internet", provider: "Claro Hogar", logo: "claro.png", amount: "$39.74", local: "Q300" }),
          ].join(""),
        ),
      ),
    ]),
};

export const HistorialOkyCash = {
  name: "Historial · OKY Cash",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "«History Card / OKY Cash» e «Ítem · OKY Cash»: solo en la pestaña OKY Cash del Historial, con la misma anatomía y tamaño que la Orden. " +
          "La moneda ocupa el avatar con la insignia de entrada (aqua oscuro) o salida (gris). Ganado y Reembolso en `--oky-cash-dark`; Usado en " +
          "`--primary-base`. En el ítem, donde va el producto, la moneda con «OKY Cash ganado», «Pagado con OKY Cash» o «Reembolso en OKY Cash». " +
          "Las cards grandes («OKY Cash / Movimiento») se quedan en la actividad de Mi billetera. " + figmaNote("okyCash"),
      },
    },
  },
  render: () => {
    const kinds = [
      { kind: "earned", num: "01112450", total: "$10.00", lines: [{ ...ITEMS.nike, amount: "+ $5.00" }, { ...ITEMS.amazon, amount: "+ $5.00" }] },
      { kind: "used", num: "01112447", total: "$3.00", lines: [{ ...ITEMS.mcd, amount: "- $3.00" }] },
      { kind: "refund", num: "01112452", total: "$4.00", lines: [{ ...ITEMS.dominos, amount: "+ $4.00" }] },
    ];
    return grid([
      cell("Cerrada", col(kinds.map((k) => histCash({ ...k, date: DATE })).join(""))),
      cell("Abierta", col(kinds.map((k) => histCash({ ...k, date: DATE, open: true })).join(""))),
    ]);
  },
};
