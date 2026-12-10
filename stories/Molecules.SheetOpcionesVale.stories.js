/* ─────────────────────────────────────────────────────────
   Molecules / Sheet · Opciones del vale
   MARS: «Sheet / Opciones del vale» (9079:139720), 10 variantes.
   Se abre con el ⋮ de un ítem del Historial (OA-548, OA-527).
───────────────────────────────────────────────────────── */

import { renderSheetOpciones, SHEET_OPCIONES_NODE, SHEET_OPCIONES_STATES, sheetOpcionesLink } from "./_shared/sheetOpcionesVale";

export default {
  title: "Molecules/Sheet · Opciones del vale",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          `Hoja del ⋮ de un ítem del Historial. MARS: [${SHEET_OPCIONES_NODE}](${sheetOpcionesLink()}). ` +
          "Asa de 40 × 4, filas de 56 px con ícono Font Awesome solid de 20 px, rótulo Nunito Sans Regular 16 en `--primary-base` " +
          "y chevron (o interruptor), separadas por una línea `--divider`. " +
          "Cuando una acción no se puede hacer, la fila se apaga y lleva la pastilla de History Card / Estado que dice por qué " +
          "(«Agotado», «En proceso»). Comparte las clases `oky-flow-cardmenu` / `oky-hist-sheet` con el Historial del prototipo.",
      },
    },
  },
  argTypes: {
    estado: {
      control: "select",
      options: SHEET_OPCIONES_STATES.map((s) => s.key),
      description: "Variante de MARS.",
    },
  },
};

export const Playground = {
  args: { estado: "default" },
  render: ({ estado }) => `<div class="mars-story" style="background:var(--background);padding:24px">${renderSheetOpciones(estado)}</div>`,
};

export const Estados = {
  name: "Estados (10)",
  parameters: { controls: { disable: true } },
  render: () => `
    <div class="mars-story" style="background:var(--background);padding:24px">
      <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">
        ${SHEET_OPCIONES_STATES.map(
          (s) => `
          <div style="display:flex;flex-direction:column;gap:8px;width:360px">
            <div class="mars-label">Estado=${s.label} · ${s.id}</div>
            <div class="mars-label" style="color:var(--text-secondary);text-transform:none;letter-spacing:0">${s.when}</div>
            ${renderSheetOpciones(s.key)}
          </div>`,
        ).join("")}
      </div>
    </div>`,
};
