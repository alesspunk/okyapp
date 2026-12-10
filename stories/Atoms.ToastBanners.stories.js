import { renderStatusToast } from "./_shared/okyCashParts";

const TOAST_VARIANTS = ["Success", "Warning", "Error"];
const TOAST_ICON_OPTIONS = [
  "circle-check",
  "gift",
  "clock",
  "circle-exclamation",
  "triangle-exclamation",
  "circle-info",
];
const TOAST_MESSAGE_LIMIT = 30;
const TOAST_ICON_TONES = {
  Success: "icon-main-success",
  Warning: "icon-main-warning",
  Error: "icon-main-error",
};

const TOAST_CONFIG = {
  Success: {
    nodeId: "1807:17380",
    icon: "circle-check",
    iconWeight: "fa-solid",
    message: "Vale enviado correctamente",
    description: "Toast de confirmación usando semantic tokens de success.",
  },
  Warning: {
    nodeId: "1807:18261 / 2189:10119",
    icon: "gift",
    iconWeight: "fa-solid",
    message: "Revisa las condiciones del vale",
    description: "Toast preventivo o informativo usando semantic tokens de warning.",
  },
  Error: {
    nodeId: "2189:10151",
    icon: "circle-exclamation",
    iconWeight: "fa-solid",
    message: "No pudimos procesar tu vale",
    description: "Toast de error sin acción secundaria.",
  },
};

function limitToastMessage(message) {
  const trimmed = message?.trim() || "";
  if (trimmed.length <= TOAST_MESSAGE_LIMIT) return trimmed;
  return `${trimmed.slice(0, TOAST_MESSAGE_LIMIT - 1).trimEnd()}…`;
}

function resolveToast(args = {}) {
  const variant = TOAST_VARIANTS.includes(args.variant) ? args.variant : "Success";
  const base = TOAST_CONFIG[variant];
  const requestedIcon = TOAST_ICON_OPTIONS.includes(args.icon) ? args.icon : base.icon;

  let icon = requestedIcon;
  let message = limitToastMessage(args.message || base.message);

  if (variant === "Warning" && !args.message && requestedIcon === "clock") {
    message = "Puede tardar unos minutos";
  }

  return {
    ...base,
    variant,
    icon,
    iconToneClass: TOAST_ICON_TONES[variant],
    message,
  };
}

function renderToastBanner(args = {}) {
  const toast = resolveToast(args);

  return `
    <article class="toast-banner toast-banner-${toast.variant.toLowerCase()}" data-figma-node="${toast.nodeId}">
      <span class="fa-icon toast-banner-icon ${toast.iconToneClass}" aria-hidden="true">
        <i class="${toast.iconWeight} fa-${toast.icon}"></i>
      </span>
      <p class="token-body1 toast-banner-message">${toast.message}</p>
    </article>
  `;
}

export default {
  title: "Atoms/Toast Banners",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Átomo **Toast Banners** para mensajes cortos de feedback. " +
          "Incluye variantes **Success**, **Warning** y **Error**, sin action button, " +
          "y reutiliza el átomo base de ícono (`.fa-icon`) con equivalentes Font Awesome inspirados en la referencia de Figma.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: TOAST_VARIANTS,
      description: "Severidad principal del toast.",
    },
    icon: {
      control: "select",
      options: TOAST_ICON_OPTIONS,
      description: "Permite probar distintos íconos de Font Awesome en el visor. El color sigue dependiendo del estado.",
    },
    message: {
      control: "text",
      description: "Mensaje visible dentro del banner.",
    },
  },
};

export const DocsPlayground = {
  name: "Docs Playground",
  args: {
    variant: "Success",
    icon: "circle-check",
    message: "",
  },
  render: (args) => {
    const toast = resolveToast(args);

    return `
      <div class="mars-story">
        <div class="mars-label">Toast Banner · ${toast.variant} · Ref Figma: ${toast.nodeId}</div>
        <div class="mars-label" style="margin-bottom:10px;color:var(--text-secondary)">
          Recomendado: máximo ${TOAST_MESSAGE_LIMIT} caracteres para mantener una sola línea en 328px.
        </div>
        ${renderToastBanner(args)}
      </div>
    `;
  },
};

export const VariantMatrix = {
  name: "Variant Matrix",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Referencia de las variantes del átomo con copys ajustados al límite de una línea.",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div style="display:flex;flex-direction:column;gap:20px;max-width:328px">
        ${renderToastBanner({ variant: "Success" })}
        ${renderToastBanner({ variant: "Warning", icon: "gift" })}
        ${renderToastBanner({ variant: "Warning", icon: "clock" })}
        ${renderToastBanner({ variant: "Error" })}
      </div>
    </div>
  `,
};

/* ── Payment Request (Info) ──────────────────────────────
   Figma 99140:54682 — toast especial del flujo Yayo.
   Rompe tres reglas del toast base a propósito: dos líneas
   (el base es nowrap + ellipsis con límite de 30 caracteres),
   ancho fluido (el base fija 328px) y una acción de cierre.
   Por eso vive como modificador `toast-banner-info` y no
   como una severidad más de `TOAST_VARIANTS`.              */

export const PaymentRequestInfo = {
  name: "Payment Request (Info)",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Toast de solicitud de pago. Usa el tono **info** (`--info-bg` de fondo, `--info-text` en el texto y " +
          "`--info-main` en el ícono, vía la clase `icon-main-info` que ya existía sin uso). " +
          "A diferencia de los toasts de severidad, este admite **dos líneas** —copy + monto en 24px Bold— " +
          "y trae un **botón de cierre** a la derecha. Ancho fluido en vez de los 328px fijos del base.",
      },
    },
  },
  render: () => `
    <div class="mars-story">
      <div class="mars-label">Toast Banner · Payment Request · Ref Figma: 99140:54682</div>
      <div class="mars-label" style="margin-bottom:12px;color:var(--text-secondary)">
        Modificador <code>toast-banner-info</code> + <code>toast-banner-stack</code> + <code>toast-banner-close</code>.
      </div>
      <div style="max-width:328px">
        <article class="toast-banner toast-banner-info" data-figma-node="99140:54682">
          <span class="fa-icon toast-banner-icon icon-main-info" aria-hidden="true">
            <i class="fa-regular fa-circle-info"></i>
          </span>
          <div class="toast-banner-stack">
            <p class="toast-banner-message">Tienes un solicitud de pago por</p>
            <p class="toast-banner-amount">Q380.00</p>
          </div>
          <button class="toast-banner-close" type="button" aria-label="Cerrar">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </article>
      </div>
    </div>
  `,
};

/* ── Poscompra · Toast de estado (sprint 20/10) ───────────
   MARS: Poscompra / Toast de estado (8367:207911). Va en el centro de
   la cabecera de la poscompra cuando la compra no dio OKY Cash; si dio,
   ahí va la pastilla de saldo y no el toast. */
export const PoscompraToast = {
  name: "Poscompra · Toast de estado",
  parameters: {
    docs: {
      description: {
        story:
          "**Exito** y **Error**: MARS «Poscompra / Toast de estado» (8367:207911). " +
          "**En proceso** («Compra en proceso», warning, HIS-33) y **Acreditada** («Recarga acreditada», success, HIS-36): " +
          "el Fat Toast de MARS (6434:20316) en la recarga Tigo abierta desde el Historial.",
      },
    },
  },
  render: () => `
    <div style="display:flex;flex-direction:column;gap:16px;align-items:flex-start">
      ${["Exito", "Error", "En proceso", "Acreditada"]
        .map(
          (estado) => `
        <div style="display:flex;flex-direction:column;gap:6px">
          <div class="mars-label">Estado=${estado}</div>
          ${renderStatusToast({ estado })}
        </div>`,
        )
        .join("")}
    </div>`,
};
