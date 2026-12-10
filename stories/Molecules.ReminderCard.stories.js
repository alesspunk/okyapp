/* ─────────────────────────────────────────────────────────
   Molecules / Reminder Card
   Figma: 99105:14325 (card) · 99105:14130 (pantalla con carrusel)
   Variantes: Default · With Brand · Mini · Yayo Approval
   (With Channels existe pero está oculta)
───────────────────────────────────────────────────────── */

import {
  findReminderCard,
  REMINDER_CARD_PATHS,
  renderReminderCard,
  renderReminderCarousel,
  resolveReminderCard,
  VISIBLE_REMINDER_CARD_VARIANTS,
} from "./_shared/reminderCards";

export default {
  title: "Molecules/Reminder Card",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "**Reminder Card** es la molécula de recordatorio de pago recurrente (agua, luz, telco). " +
          "Usa el surface token **$Info BG** (`--info-bg`), borde `--border-main`, radio `16px` y ancho `328px`. " +
          "Incluye las variantes de Figma: **Default** (título + contexto + CTA), " +
          "**With Brand** (logo del proveedor a 71x45, a sangre), " +
          "**Mini** (With Brand en una sola fila, ~68px, para el carrusel de la pantalla de la marca) y " +
          "**Yayo Approval** (variante prima del flujo Yayo: monto + comercio, chip de countdown y doble acción " +
          "rechazar/aprobar; radio `20px` y shadow *Plateu*). " +
          "La variante **With Channels** (pills de canal y proveedor) está implementada pero **oculta** " +
          "(`hidden: true` en `reminderCards.js`): el producto no la necesita por ahora. " +
          "El CTA reutiliza el átomo `btn btn-primary btn-medium` a ancho completo y el menú lateral usa " +
          "`fa-light fa-ellipsis-vertical`. " +
          "No vive solo en la pantalla de recordatorios: cuando hay varias marcas se listan en el " +
          "**carrusel** (story *Carousel*), que reutiliza los dots existentes `carrusel-dot`. " +
          "Figma: `99105:14325` · Tokens: `--info-bg`, `--primary-base`, `--border-main`, " +
          "`--success-bg` / `--success-text` (pill de canal), `--white`, `--disable-text` (label de sección). " +
          "La variante *Yayo Approval* reutiliza el átomo **Super Ribbon** (`super-ribbon-type-vence`) y los tokens " +
          "de soporte `--warning-bg` / `--warning-main` / `--error-text` / `--error-main` / `--success-main` / `--info-text`.",
      },
    },
  },
  argTypes: {
    variantPath: {
      control: "select",
      options: REMINDER_CARD_PATHS,
      description: "Selecciona la variante base del componente.",
    },
    title: {
      control: "text",
      description: "Título del recordatorio. Base Figma: `Electricidad de Daniel Paz`.",
    },
    body: {
      control: "text",
      description: "Contexto del recordatorio (última vez que pagó o aviso programado).",
    },
    ctaLabel: {
      control: "text",
      description: "Label del CTA. Base Figma: `Ver saldo` o `Pagar ahora`.",
    },
    showMenu: {
      control: "boolean",
      description: "Switch para mostrar u ocultar el menú de opciones (kebab).",
    },
    showCta: {
      control: "boolean",
      description: "Switch para mostrar u ocultar el CTA inferior.",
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
    variantPath: "Molecule/Reminder Card/With Brand",
    title: "",
    body: "",
    ctaLabel: "",
    showMenu: true,
    showCta: true,
    showMeta: true,
  },
  render: (args) => {
    const card = resolveReminderCard(args);
    const base = findReminderCard(args.variantPath);

    return `
      <div class="mars-story">
        <div class="mars-label">Variant: ${card.path}</div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          ${base.recommendation}
        </div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          Surface: Info BG · Border: --border-main · Radius: 16px · Width: 328px · CTA: btn-primary btn-medium
        </div>
        ${args.showMeta ? `<div class="mars-label">ID Figma: ${card.id}</div>` : ""}
        ${renderReminderCard(card)}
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
        story: "Referencia visual de las variantes base de `Reminder Card`.",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div style="display:flex;flex-wrap:wrap;gap:20px">
        ${VISIBLE_REMINDER_CARD_VARIANTS.map(
          (card) => `
          <div class="story-card">
            <div class="mars-label">${card.path}</div>
            ${renderReminderCard({ ...card, showMenu: true, showCta: true })}
            <div class="mars-label" style="margin-top:10px">ID Figma: ${card.id}</div>
          </div>
        `,
        ).join("")}
      </div>
    </div>
  `,
};

export const Carousel = {
  name: "Carousel",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Cuando el usuario tiene varias marcas con recordatorio, las cards se listan en un carrusel " +
          "horizontal con scroll-snap y dots (`carrusel-dot`), precedido por el label de sección " +
          "`RECORDATORIOS` (`token-exchange` en `--disable-text`).",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div class="mars-mobile">
        ${renderReminderCarousel(
          VISIBLE_REMINDER_CARD_VARIANTS.filter((card) => card.kind !== "approval").map((card) => ({
            ...card,
            showMenu: true,
            showCta: true,
          })),
          { activeIndex: 0 },
        )}
      </div>
    </div>
  `,
};

/* ── MARS · Reminder Card (8909:39673) ─────────────────────
   Las 5 variantes del set de MARS: Mini y With Brand × Activo /
   Apagado × Menú cerrado / presionado. Mismos datos que el master. */
const MARS_REMINDER = "https://www.figma.com/design/5j7iSrNCzdga5CikWyoKJx/MARS?node-id=8909-39673";
const MARS_BRAND = {
  ...findReminderCard("Molecule/Reminder Card/With Brand"),
  title: "Luz de Aracely",
  body: "Hace 29 días pagaste Q188.50",
};
const MARS_MINI = findReminderCard("Molecule/Reminder Card/Mini");
const MARS_REMINDER_STATES = [
  { label: "Tipo=Mini · Activo · Menú cerrado", id: "8909:39600", card: { ...MARS_MINI } },
  { label: "Tipo=Mini · Activo · Menú presionado", id: "8909:39614", card: { ...MARS_MINI, menuPressed: true } },
  { label: "Tipo=With Brand · Activo · Menú cerrado", id: "8909:39628", card: { ...MARS_BRAND } },
  { label: "Tipo=With Brand · Activo · Menú presionado", id: "8909:39645", card: { ...MARS_BRAND, menuPressed: true } },
  { label: "Tipo=With Brand · Apagado", id: "8909:39659", card: { ...MARS_BRAND, off: true, ctaLabel: "Activar" } },
];

export const MarsEstados = {
  name: "MARS · Estados",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          `Las 5 variantes de [MARS · Reminder Card](${MARS_REMINDER}). ` +
          "**Mini**: ícono de recordatorio + alias, «Hace 29 días pagaste Q188.50» y «Ver más», sin logo. " +
          "**Menú presionado**: el ⋮ en un círculo de 32 px `--primary-main-a16` mientras la hoja está abierta (`menuPressed`). " +
          "**Apagado**: fondo `--background`, textos `--disable-text`, logo apagado y CTA «Activar» (`off`).",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div style="display:flex;flex-direction:column;gap:20px">
        ${MARS_REMINDER_STATES.map(
          (s) => `
          <div>
            <div class="mars-label">${s.label} · ${s.id}</div>
            ${renderReminderCard({ ...s.card, showMenu: true, showCta: true })}
          </div>`,
        ).join("")}
      </div>
    </div>
  `,
};
