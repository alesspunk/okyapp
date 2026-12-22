/* ─────────────────────────────────────────────────────────
   Card (Organismo)

   Extraído de Organisms.Card.stories.js para que la story y
   Pages/OKY Cash/Prototype compongan el mismo organismo.
   Apila Top Card + separador + Middle Card + separador +
   Bottom Card, todos moléculas ya existentes.
───────────────────────────────────────────────────────── */

import {
  DISCOUNT_RIBBON_TYPES,
  findMiddleCard,
  MIDDLE_CARD_PATHS,
  renderMiddleCard,
  resolveMiddleCard,
} from "./middleCard";
import {
  CARD_BOTTOM_PATHS,
  CARD_TOP_PATHS,
  findCardBottom,
  findCardTop,
  renderCardBottom,
  renderCardTop,
  resolveCardBottom,
  resolveCardTop,
} from "./primeCards";

/* Tamaños del master New Card en MARS (propiedad `Responsive`).
   Solo cambia el ancho; el alto lo pone el contenido. Sin
   `responsive` el organismo queda como siempre (342 como tope). */
export const CARD_RESPONSIVE_WIDTHS = {
  "iPhone SE": 312,
  "iPhone 13/14": 342,
  "iPhone 16 Pro": 354,
  "iPhone 16 Max": 392,
};
export const CARD_RESPONSIVE_OPTIONS = Object.keys(CARD_RESPONSIVE_WIDTHS);

export function resolveCardOrganismArgs(args = {}) {
  const topBase = findCardTop(args.topVariantPath);
  const middleBase = findMiddleCard(args.middleCardPath);
  const bottomBase = findCardBottom(args.bottomVariantPath);

  return {
    top: resolveCardTop({
      variantPath: CARD_TOP_PATHS.includes(args.topVariantPath) ? args.topVariantPath : topBase.path,
      showBrandLabel: args.topShowBrandLabel,
      brandLabel: args.topBrandLabel?.trim() || topBase.brandLabel,
      heroImage: args.topHeroImage?.trim() || topBase.heroImage,
      heroAlt: args.topHeroAlt?.trim() || topBase.heroAlt,
      flagCode: args.topFlagCode?.trim() || topBase.flagCode,
      flagImage: args.topFlagImage?.trim() || topBase.flagImage,
      flagAlt: args.topFlagAlt?.trim() || topBase.flagAlt,
      footerLeftLabel: args.topFooterLeftLabel?.trim() || topBase.footerLeftLabel,
      /* Vacío es una respuesta: el vale lleva un solo enlace arriba y
         el pie se centra. Con `||` se colaba el de la variante. */
      footerRightLabel:
        typeof args.topFooterRightLabel === "string"
          ? args.topFooterRightLabel.trim()
          : topBase.footerRightLabel,
    }),
    middle: resolveMiddleCard({
      variantPath: MIDDLE_CARD_PATHS.includes(args.middleCardPath) ? args.middleCardPath : middleBase.path,
      pageContext: "PDP",
      title: args.middleTitle?.trim() || middleBase.title,
      currency: args.middleCurrency?.trim() || middleBase.currency,
      amount: args.middleAmount?.trim() || middleBase.amount,
      leftLabel: args.middleLeftLabel?.trim() || middleBase.leftLabel,
      rightLabel: args.middleRightLabel?.trim() || middleBase.rightLabel,
      /* Con un solo enlace el pie deja de ser un par y se centra. */
      singleLabel: args.middleSingleLabel?.trim() || "",
      image: args.middleImage?.trim() || middleBase.image,
      showDiscountRibbon: args.middleShowDiscountRibbon === true,
      discountRibbonType: DISCOUNT_RIBBON_TYPES.includes(args.middleDiscountRibbonType)
        ? args.middleDiscountRibbonType
        : "Normal",
      discountRibbonLabel: args.middleDiscountRibbonLabel?.trim() || "25% OFF",
      discountRibbonSize: "Default",
    }),
    bottom: resolveCardBottom({
      variantPath: CARD_BOTTOM_PATHS.includes(args.bottomVariantPath) ? args.bottomVariantPath : bottomBase.path,
      transactionId: typeof args.bottomTransactionId === "string" ? args.bottomTransactionId : bottomBase.transactionId,
      expiry: typeof args.bottomExpiry === "string" ? args.bottomExpiry : bottomBase.expiry,
      /* El vale compartido cambia los códigos por el sello: se puede
         pasar una lista vacía y un media propio. */
      lines: Array.isArray(args.bottomLines) ? args.bottomLines : undefined,
      media: args.bottomMedia,
      /* Contenido completo a medida; sin él manda la variante. */
      content: args.bottomContent,
      showButton: args.bottomShowButton,
      /* Clarita puede ser solo un aviso o el que abre el recorrido de
         la card; quien dibuja la pantalla decide cuál. */
      claritaAction: args.bottomClaritaAction || "",
      claritaDeck: args.bottomClaritaDeck || "",
      buttonLabel: args.bottomButtonLabel?.trim() || bottomBase.buttonLabel,
      showButtonLabel:
        typeof args.bottomShowButtonLabel === "boolean" ? args.bottomShowButtonLabel : true,
      whatsappImage: args.bottomWhatsappImage?.trim() || "whatsapp-icon-card-bottom.png",
    }),
  };
}

export function renderCardOrganism(args = {}) {
  const resolved = resolveCardOrganismArgs(args);
  const width = CARD_RESPONSIVE_WIDTHS[args.responsive];
  const sizing = width
    ? ` data-responsive="${args.responsive}" style="--card-organism-width:${width}px"`
    : "";

  return `
    <section class="card-organism"${sizing} aria-label="Card organism">
      <div class="card-organism-stack">
        <div class="card-organism-part card-organism-part-top">
          ${renderCardTop(resolved.top)}
        </div>
        <div class="card-organism-separator-slot">
          <div class="separator-atom" role="separator" aria-orientation="horizontal"></div>
        </div>
        <div class="card-organism-part card-organism-part-middle">
          ${renderMiddleCard(resolved.middle)}
        </div>
        <div class="card-organism-separator-slot">
          <div class="separator-atom" role="separator" aria-orientation="horizontal"></div>
        </div>
        <div class="card-organism-part card-organism-part-bottom">
          ${renderCardBottom(resolved.bottom)}
        </div>
      </div>
    </section>
  `;
}
