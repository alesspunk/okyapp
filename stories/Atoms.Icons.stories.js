import { SHARE_ICON_ANDROID, SHARE_ICON_IOS } from "./_shared/okyCashParts";
import { SERVICE_ART } from "./_shared/historyCardsMars";

export default {
  title: "Atoms/Icons",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "FA Icon component — 3 sizes estándar (Large 40px, Medium 32px, Small 24px) × 2 states (Default, Active), " +
          "más la variante **Card Use** para íconos secundarios dentro de cards, como `arrow-up-right-from-square`.",
      },
    },
  },
};

export const Playground = {
  args: {
    usage: "Standard",
    size: "Large",
    state: "Default",
    icon: "house",
  },
  argTypes: {
    usage: {
      control: "inline-radio",
      options: ["Standard", "Card Use"],
      description: "Variante del átomo: estándar o uso dentro de cards.",
    },
    size: {
      control: "inline-radio",
      options: ["Large", "Medium", "Small"],
      if: { arg: "usage", eq: "Standard" },
    },
    state: {
      control: "inline-radio",
      options: ["Default", "Active"],
      if: { arg: "usage", eq: "Standard" },
    },
    icon: { control: "text" },
  },
  render: ({ usage, size, state, icon }) => {
    if (usage === "Card Use") {
      return `
        <div class="mars-story">
          <div class="mars-label">Icon/FA/Card Use · Ref node: 7069:86385</div>
          <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
            Recomendado: usar <code>arrow-up-right-from-square</code> en cards. Tamaño fijo 16px wrapper / 14px glyph.
          </div>
          <span class="fa-icon fa-icon-card-use">
            <i class="fa-thin fa-${icon}"></i>
          </span>
        </div>
      `;
    }

    const sizeClass = { Large: "fa-icon-lg", Medium: "fa-icon-md", Small: "fa-icon-sm" }[size];
    const activeClass = state === "Active" ? " fa-icon-active" : "";
    const penIds = {
      "Large-Default": "7r6Cm", "Medium-Default": "aLtcq", "Small-Default": "s3Hoi",
      "Large-Active": "v0Am1", "Medium-Active": "G1vvo", "Small-Active": "X3XC4",
    };
    const penId = penIds[`${size}-${state}`];
    const iconWeight = state === "Active" ? "fa-solid" : "fa-regular";
    return `
      <div class="mars-story">
        <div class="mars-label">Icon/FA/${size}/${state} · ID .pen: ${penId}</div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          Recomendado: máximo 20 caracteres en el nombre del ícono (control icon).
        </div>
        <span class="fa-icon ${sizeClass}${activeClass}">
          <i class="${iconWeight} fa-${icon}"></i>
        </span>
      </div>
    `;
  },
};

export const CardUse = {
  name: "Card Use",
  args: {
    icon: "arrow-up-right-from-square",
  },
  render: ({ icon }) => `
    <div class="mars-story">
      <div class="mars-label">Icon/FA/Card Use · Ref node: 7069:86385</div>
      <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
        Icon token para cards: 16x16 wrapper · glyph 14px · <code>Primary Main</code>.
      </div>
      <span class="fa-icon fa-icon-card-use">
        <i class="fa-thin fa-${icon}"></i>
      </span>
    </div>
  `,
};

export const AllSizes = {
  name: "All Sizes & States",
  render: () => {
    const sizes = [
      { label: "Large · 40px", cls: "fa-icon-lg", penDef: "7r6Cm", penAct: "v0Am1" },
      { label: "Medium · 32px", cls: "fa-icon-md", penDef: "aLtcq", penAct: "G1vvo" },
      { label: "Small · 24px",  cls: "fa-icon-sm", penDef: "s3Hoi", penAct: "X3XC4" },
    ];
    const icons = ["house", "bell", "gear", "magnifying-glass", "user", "cart-shopping"];

    const rows = sizes
      .map(
        (s) => `
        <tr>
          <td style="color:var(--text-secondary);font-size:12px;padding:12px 8px;white-space:nowrap">${s.label}</td>
          <td style="padding:12px 16px">
            <span class="fa-icon ${s.cls}"><i class="fa-regular fa-house"></i></span>
            <div style="font-size:10px;color:var(--text-secondary);margin-top:4px">Default · ${s.penDef}</div>
          </td>
          <td style="padding:12px 16px">
            <span class="fa-icon ${s.cls} fa-icon-active"><i class="fa-solid fa-house"></i></span>
            <div style="font-size:10px;color:var(--text-secondary);margin-top:4px">Active · ${s.penAct}</div>
          </td>
        </tr>`
      )
      .join("");

    const iconGrid = icons
      .map(
        (ic) => `
        <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
          <span class="fa-icon fa-icon-lg"><i class="fa-regular fa-${ic}"></i></span>
          <span style="font-size:10px;color:var(--text-secondary)">${ic}</span>
        </div>`
      )
      .join("");

    return `
      <div class="mars-story">
        <h3 style="margin:0 0 4px;color:var(--primary-main)">FA Icon — Sizes & States</h3>
        <p class="mars-subtitle">Reusable components: Icon/FA/[Large|Medium|Small]/[Default|Active] + Icon/FA/Card Use.</p>
        <table style="border-collapse:collapse;margin-bottom:24px">
          <thead>
            <tr>
              <th style="background:var(--primary-main);color:#fff;padding:8px 8px;text-align:left;font-size:11px">Size</th>
              <th style="background:var(--primary-main);color:#fff;padding:8px 16px;text-align:left;font-size:11px">Default</th>
              <th style="background:var(--primary-main);color:#fff;padding:8px 16px;text-align:left;font-size:11px">Active</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="mars-label" style="margin-bottom:8px">Card Use</div>
        <div style="display:flex;gap:16px;align-items:center;margin-bottom:20px">
          <span class="fa-icon fa-icon-card-use"><i class="fa-thin fa-arrow-up-right-from-square"></i></span>
          <span style="font-size:11px;color:var(--text-secondary)">arrow-up-right-from-square · card icon token</span>
        </div>
        <div class="mars-label" style="margin-bottom:8px">Sample icons (Default / Large)</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end">${iconGrid}</div>
      </div>
    `;
  },
};

/* ── Icono / Compartir (sprint 20/10) ─────────────────────
   El ícono de compartir del vale cambia según la plataforma: la caja
   con flecha en iOS y los tres nodos en Android y web. */
export const Share = {
  name: "Compartir · iOS / Android y web",
  render: () => `
    <div style="display:flex;gap:32px;align-items:center;color:var(--neutral-900, #1a1a1a)">
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${SHARE_ICON_IOS}<div class="mars-label">iOS</div></div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${SHARE_ICON_ANDROID}<div class="mars-label">Android y web</div></div>
    </div>`,
};

/* ── MARS · íconos del Historial y de Servicios ──────────── */
const MARS_FILE = "https://www.figma.com/design/5j7iSrNCzdga5CikWyoKJx/MARS?node-id=";
const SERVICE_3D = [
  ["generico", "Genérico", "9079:140316"],
  ["internet", "Internet", "9079:140317"],
  ["cable", "Cable", "9079:140318"],
  ["movil", "Móvil", "9079:140319"],
  ["electrico", "Eléctrico", "9079:140320"],
  ["agua", "Agua", "9079:140321"],
  ["gas", "Gas", "9079:140322"],
];

/* «Ícono servicio 3D» (9079:140315): el arte del tipo de servicio. Va en
   el avatar de History Card / Servicio (26 px sobre el círculo de 40) y
   en la lista de servicios. */
export const ServicioTresD = {
  name: "Ícono servicio 3D",
  parameters: {
    docs: {
      description: {
        story: `MARS: [Ícono servicio 3D · 9079:140315](${MARS_FILE}9079-140315). 7 tipos. PNG en \`images/servicio-3d-*.png\` (Genérico: \`pagos-ic-servicios.png\`).`,
      },
    },
  },
  render: () => `
    <div class="mars-story" style="display:flex;flex-wrap:wrap;gap:24px">
      ${SERVICE_3D.map(
        ([key, label, id]) => `
        <div style="display:flex;flex-direction:column;gap:8px;align-items:center;width:72px">
          <img src="${SERVICE_ART[key]}" alt="" style="width:40px;height:40px;object-fit:contain" />
          <div class="mars-label" style="text-align:center">${label}</div>
          <div class="mars-label" style="color:var(--text-secondary)">${id}</div>
        </div>`,
      ).join("")}
    </div>`,
};

/* «Icono / Recordatorio» (8930:39345): el calendario con check de Menú ›
   Recordatorios, en primary/main. Va junto al alias de la Reminder Card
   Mini (15 px). */
export const Recordatorio = {
  name: "Recordatorio",
  parameters: {
    docs: {
      description: {
        story: `MARS: [Icono / Recordatorio · 8930:39345](${MARS_FILE}8930-39345). En código es \`fa-regular fa-calendar-check\` en \`--primary-main\`.`,
      },
    },
  },
  render: () => `
    <div class="mars-story" style="display:flex;gap:24px;align-items:flex-end;color:var(--primary-main)">
      ${[24, 15].map(
        (size) => `
        <div style="display:flex;flex-direction:column;gap:8px;align-items:center">
          <i class="fa-regular fa-calendar-check" aria-hidden="true" style="font-size:${size}px"></i>
          <div class="mars-label">${size} px</div>
        </div>`,
      ).join("")}
    </div>`,
};

/* «Sello / Agotado» (9129:131760): borde y texto error/dark sobre blanco.
   Cada pantalla lo gira 12° encima de la foto de la marca. */
export const SelloAgotado = {
  name: "Sello · Agotado",
  parameters: {
    docs: {
      description: {
        story: `MARS: [Sello / Agotado · 9129:131760](${MARS_FILE}9129-131760). Clase \`oky-sold-out-stamp\`; en Storybook se muestra suelto con \`is-inline\`.`,
      },
    },
  },
  render: () => `
    <div class="mars-story" style="display:flex;gap:32px;align-items:center">
      <span class="oky-sold-out-stamp is-inline">Agotado</span>
      <span class="oky-sold-out-stamp is-inline" style="transform:rotate(-12deg)">Agotado</span>
    </div>`,
};
