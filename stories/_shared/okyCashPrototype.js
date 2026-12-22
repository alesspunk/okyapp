/* ─────────────────────────────────────────────────────────
   OKY Cash — Prototipo clickable end-to-end
   Pages/OKY Cash/Prototype

   Fuente de verdad: Figma "7600 - UX Exploration",
   canvas "Cash Back" (99101:20345). Frames leídos con el MCP:

     Home                   99105:31149
     PDP Lyft               99105:32284
     PDP Nike tier naranja  99105:37017   ($200 → 20%)
     PDP Nike tier aqua     99140:13571   ($201 → 5%)
     Carrito (drawer)       99105:38191
     Checkout               99105:31768
     Métodos de pago        99105:41588
     Progress Bar           99140:56017
     Success (Lottie)       99140:56018
     Tus compras            99140:56031
     Mi wallet              99105:43773
     OKY Cash (dashboard)   99135:103474
     Onboarding Contactos   99140:47037

   Reglas del diseño que se respetan aquí:
   · El monto se escribe en un input con label flotante
     "Desde 10 hasta 1,000"; arranca en 0.
   · El cashback vive SOLO en el ribbon y el Saving Bar; nunca
     se suma al summary de precio (regla del frame 99105:32415).
   · Tier: ≤$50 y >$200 → aqua #a8faf5/#00524d al 5%.
     $50–$200 → naranja al 20%. En el CARRITO el chip siempre va
     aqua, sin importar el tier (verificado en 99105:38191).
   · El carrito NO es una pantalla: es un drawer que entra desde
     la derecha con backdrop, y deja fuera saving bar y navbar.
   · La navbar va fija abajo en TODAS las pantallas.
   · El ícono de wallet del header abre "Mi wallet"; el coin de la
     navbar abre "OKY Cash", que es otra página (99135:103474).

   Iconografía: se usa solo fa-solid / fa-regular. Las clases
   fa-light dependen de las webfonts Pro servidas desde /public,
   que no existen fuera de Storybook y dejaban los iconos en
   blanco (back arrow y navbar incluidos).

   Reutiliza sin reimplementar: .homecard-* (mockup de homepage),
   .middle-card-*, .brand-item-atom, .summary-box, .discount-ribbon,
   .saving-bar, .payment-method-*, .dual-molecule, .plateu-*,
   .input-dinamic, .bottom-nav, .btn, History Card y Payment Card.
───────────────────────────────────────────────────────── */

import { findPaymentCard, renderPaymentCard } from "./paymentCards";
import { CARD_DESIGNS } from "./okyCashParts";
import { renderHistoryCard } from "./historyCards";
import { findReminderCard, renderReminderCard, renderReminderCarousel } from "./reminderCards";
import { renderDiscoveryHeader } from "./discoveryHeader";
import { renderCardOrganism } from "./cardOrganism";
import { renderClaritaPet } from "./primeCards";
import { GUA_HOME_MARKUP } from "./guaHome";
import { renderFlag } from "./flag";
import { lottie } from "./lottieLight";
import { OKY_CASH_WIN_ANIMATION } from "./okyCashWinAnimation";
import { OKY_FLAGS_US, OKY_FLAGS_GT } from "./okyFlagsAnimation";
import { OKY_COIN_FLIP } from "./okyCoinFlipAnimation";
import { OKY_CONFETTI } from "./okyConfettiAnimation";
import { sendYayoTopup } from "./yayoInbox";

/* ── Catálogo ────────────────────────────────────────────── */

const PRODUCTS = {
  nike: {
    key: "nike",
    label: "Nike",
    cardTitle: "Nike Gift Card",
    art: "oky-card-nike.png",
    bg: "#ef4c26",
    hero: "photo-nike-lossless.webp",
    min: 10,
    max: 1000,
    legal: true,
  },
  lyft: {
    key: "lyft",
    label: "Lyft",
    cardTitle: "Lyft Gift Card",
    art: "oky-card-lyft.png",
    bg: "#1d0c17",
    hero: "promo-image1-lossless.webp",
    min: 10,
    max: 1000,
    legal: false,
  },
};

/* Marcas del Home, con el arte de gift card que ya vive en images/.
   Todas abren el mismo PDP que Nike y Lyft —monto editable, ribbon de
   cashback y "Agregar"— arrancando en $5.00. */
const BRANDS = {
  googleplay: { label: "Google Play", art: "google.webp", bg: "#ffffff", rate: 5 },
  starbucks: { label: "Starbucks", art: "starbucks.webp", bg: "#ffffff", rate: 10 },
  /* CVS salía pixelado —su arte es un webp de 14 KB—; Home Depot viene
     a 1200px y aguanta cualquier tamaño. */
  homedepot: { label: "Home Depot", art: "homedepot.png", bg: "#f68b1f", rate: 5 },
  apple: { label: "Apple", art: "apple.webp", bg: "#f2f2f5", rate: 5 },
  /* Macy's y Ulta Beauty comparten la dinámica de Nike y Lyft: sin
     porcentaje propio, su cashback lo decide el monto mientras el
     reloj de Spooky Deals siga vivo. */
  macys: { label: "Macy's", art: "macys.webp", bg: "#ffffff", rate: 0 },
  ulta: { label: "Ulta Beauty", art: "ulta.png", bg: "#ffffff", rate: 0 },
  target: { label: "Target", art: "target.webp", bg: "#99464a", rate: 8 },
  seveneleven: { label: "7 Eleven", art: "7eleven.png", bg: "#ea572d", rate: 6 },
  burgerking: { label: "Burger King", art: "burguerking.webp", bg: "#f6ead5", rate: 9 },
  ihop: { label: "IHOP", art: "ihop.webp", bg: "#669482", rate: 7 },
  mcdonalds: { label: "McDonald's", art: "mcdonalds.webp", bg: "#fe0015", rate: 6 },
  dominos: { label: "Domino's", art: "dominos.png", bg: "#006aa6", rate: 8 },
  applebees: { label: "Applebee's", art: "applebees.webp", bg: "#eac7cb", rate: 8 },
  amazon: { label: "Amazon", art: "amazon.png", bg: "#141c26", rate: 7 },
  ebay: { label: "eBay", art: "ebay.png", bg: "#00186b", rate: 7 },
  xbox: { label: "Xbox", art: "xbox.png", bg: "#4d9d4c", rate: 7 },
  /* Marcas del strip de moda. Gap y Old Navy no tienen arte de gift
     card en el repo: van con una card de texto en images/ —fácil de
     reemplazar por la buena en cuanto exista. */
  /* Deportes & Apparel se anuncia como bloque: cada marca conserva su
     tasa y la card enseña la mejor de las tres. */
  adidas: { label: "Adidas", art: "adidas.png", bg: "#1c1919", rate: 9 },
  gap: { label: "Gap", art: "brand-gap.svg", bg: "#0b2a4a", rate: 8 },
  oldnavy: { label: "Old Navy", art: "brand-oldnavy.svg", bg: "#12284c", rate: 10 },
};

/* Diseños de la tarjeta de OKY Cash (Figma 99135:103902). La molécula
   Payment Card ya acepta fondo sólido o degradado por `buildStyle`, así
   que cada diseño es solo eso más su arte. */
/* Los cinco diseños viven en okyCashParts.js, junto a las stories. */

const findCardDesign = (key) => CARD_DESIGNS.find((d) => d.key === key) || CARD_DESIGNS[0];

/* Monto con el que abre el PDP de una marca nueva. */
const BRAND_DEFAULT_AMOUNT = 5;

/* Tigo es la única marca comprable de la home de Guatemala. No entra
   por BRANDS porque no vive en ninguna parrilla del home de USA: su
   PDP es la página propia que ya existe en Pages/PDP Pages, y ahí el
   monto se elige con slider. */
const TIGO_DEFAULT_AMOUNT = 50;

/* En el flujo de Guatemala la compra va a un contacto ya conocido, así
   que el checkout no pregunta para quién es: lo dice. */
/* Daniel Paz lleva sus iniciales aquí y no solo en la agenda: en
   Guatemala es el destinatario de salida, y sin ellas el pago abría con
   el muñeco genérico hasta que se pasara por la agenda. */
const GUA_RECIPIENT = { name: "Daniel Paz", phone: "+502 6578-8744", initials: "DP" };
const USA_RECIPIENT = { name: "Para mí", phone: "+1 407 287-8787" };
/* El destinatario de salida en /apple: la compra va a Para otros sin
   preguntar. El número es de los reservados para ejemplos (555-01XX). */
const APPLE_RECIPIENT = { name: "Mamá", phone: "+1 407 555-0142", initials: "MA" };

/* Quién recibe lo sale del carrito, no del país en el que se esté: una
   compra de Guatemala va a un contacto y una de USA es para uno mismo,
   y el orden en que se hagan no puede cambiarlo. */
function orderCountry(state) {
  const items = state.cart.length
    ? state.cart.map((item) => item.productKey)
    : state.lastOrder.map((p) => p.productKey);
  /* Sin nada de donde deducirlo manda dónde se está: dar por hecho
     USA mandaba a la tienda equivocada a quien estaba en Guatemala. */
  if (!items.length) return state.country === "gua" ? "gua" : "usa";
  return items.some((key) => (PRODUCTS[key] || {}).country === "gua") ? "gua" : "usa";
}

/* Las dos marcas que arrancan dentro de la banda del descuento
   especial, y el monto con el que abren mientras la promo vive. */
const PROMO_PRODUCTS = ["nike", "lyft", "macys", "ulta"];
const PROMO_DEFAULT_AMOUNT = 51;

/* Los apartados del prototipo. Cada uno vive en su ruta (/timer,
   /miscompras) o, donde el prototipo no tiene ruta propia —un
   Artifact—, en el hash (#timer, #miscompras). El enlace de siempre
   (/usa, /latam) no enciende ninguno.
   · /timer: todo /miscompras más el cronómetro de Spooky Deals y
     Clarita, para probar esas dos cosas (en revisión). Lo que abajo
     dice «en /miscompras» vale también aquí: va con V3_ROUTE.
   · /miscompras: la variante 3 completa —Mis compras, OKY Cash con sus
     métodos de pago— sin cronómetro y sin Clarita. */
function routeHas(name) {
  if (typeof location === "undefined") return false;
  const parts = location.pathname.toLowerCase().split("/");
  return parts.includes(name) || new RegExp(`(^#|[-&])${name}\\b`).test(location.hash.toLowerCase());
}

/* /apple: el flujo de la gift card de Apple para InComm, sin nada de
   OKY Cash ni ofertas. La enciende solo su propia página
   (prototypes/apple/index.html), no la ruta ni el hash, para que ningún
   enlace de los otros apartados pueda activarla. */
const APPLE_ROUTE = typeof window !== "undefined" && window.__OKY_APPLE === true;
const TIMER_ROUTE = !APPLE_ROUTE && routeHas("timer");
const MISCOMPRAS_ROUTE = !APPLE_ROUTE && !TIMER_ROUTE && routeHas("miscompras");
/* Lo que es de la variante 3 y no del reloj: los dos apartados y /apple. */
const V3_ROUTE = TIMER_ROUTE || MISCOMPRAS_ROUTE || APPLE_ROUTE;
/* El prefijo del hash al cambiar de país, para no perder el apartado. */
const ROUTE_PREFIX = TIMER_ROUTE ? "timer" : MISCOMPRAS_ROUTE ? "miscompras" : "";

/* En la variante 3 el wallet se presenta como "Mis compras", con su
   icono de dos bolsas: en el home, en el acuse y en el título de la
   pantalla. El punto rojo y su latido siguen las mismas reglas. */
const WALLET_NAME = V3_ROUTE ? "Mis compras" : "Mi wallet";
/* Caso límite de la variante 3: nadie ha guardado tarjeta todavía
   (/timer/sintarjetas, /miscompras/sintarjetas o su hash). */
const NO_CARDS_ROUTE =
  V3_ROUTE && typeof location !== "undefined" && /sintarjeta/.test(`${location.pathname}${location.hash}`.toLowerCase());
const WALLET_ICON = V3_ROUTE ? "Mis-compras-icon.png" : "Wallet-icon.png";

/* El ícono de compartir es el del sistema, así que cambia según la
   plataforma: en iOS la caja abierta con la flecha (el mismo que el
   componente «Icono / Compartir (iOS)» de MARS); en Android y en la web,
   los tres nodos unidos de Material (variante «Android y web»). */
const SHARE_ICON_IOS = `<svg class="oky-flow-share-ios" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M8.5 9.25H7.25C6.007 9.25 5 10.257 5 11.5V19.25C5 20.493 6.007 21.5 7.25 21.5H16.75C17.993 21.5 19 20.493 19 19.25V11.5C19 10.257 17.993 9.25 16.75 9.25H15.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 14.75V2.75" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M8.5 6.25L12 2.75L15.5 6.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SHARE_ICON_ANDROID = `<svg class="oky-flow-share-ios" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="17.5" cy="5.5" r="2.5" stroke="currentColor" stroke-width="1.75"/><circle cx="6.5" cy="12" r="2.5" stroke="currentColor" stroke-width="1.75"/><circle cx="17.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="1.75"/><path d="M8.7 10.7L15.3 6.8M8.7 13.3L15.3 17.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>`;
const IS_IOS =
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const SHARE_ICON = IS_IOS ? SHARE_ICON_IOS : SHARE_ICON_ANDROID;

/* Interruptores de la prueba de usabilidad. Lo que está apagado sigue
   en el código, listo para volver a encenderse:
   · usaGuide: Clarita en la home de USA y su recorrido. La de la card
     del vale no depende de esto y sigue.
   · spookyTimer: el cronómetro de Spooky Deals; solo en /timer, igual
     que usaGuide, tierHint, walletV3, walletSeed y cardClarita.
     Apagado, el strip se
     queda en aqua con el porcentaje de siempre y las marcas abren en su
     monto de siempre.
   · superRibbon: el ribbon "Super Deals" junto al título del strip;
     encendido, sin cronómetro se queda en su versión aqua.
   · walletVersions: los interruptores 2 y 3 de Mi wallet; apagados, se
     usa el wallet por defecto.
   · foodDiscounts: los precios rebajados de la comida de Guatemala
     (McDonald's). Apagado, todo va a precio regular: sin tachado ni
     "% OFF"; el ahorro que queda es el del costo por servicio. */
const TEST_FEATURES = {
  /* Clarita ya no sale en ningún apartado (26/10). En /timer el
     recorrido de la home de USA arranca solo, al pasar la pared de
     banderas, como en el flujo First Timer de 7600 (F00-FT-04 → 08). */
  usaGuide: false,
  usaTour: TIMER_ROUTE,
  spookyTimer: TIMER_ROUTE,
  /* El relevo del ribbon y el aviso en la barra al teclear un monto de
     otro tramo. Solo en /timer, que es donde existe el tramo del 20%. */
  tierHint: TIMER_ROUTE,
  /* Y Mi wallet abre en la variante 3 (Para mí / Compartidas). */
  walletV3: V3_ROUTE,
  /* Las gift cards y vales de muestra del wallet. Fuera de /timer la
     prueba arranca con el wallet vacío: lo que haya es lo que la
     persona compró durante la sesión. */
  walletSeed: false,
  /* Clarita en la card del vale ("¿Necesitas ayuda con el canje?"),
     en gift cards y OKY Vales. Fuera de /timer no sale. */
  cardClarita: false,
  /* El código promocional del carrito de Guatemala ("verano26"), que
     desplaza al OKY Cash. En la versión actual la píldora se ve pero
     tocarla no hace nada. */
  promoCodes: V3_ROUTE,
  superRibbon: !APPLE_ROUTE,
  walletVersions: false,
  foodDiscounts: false,
};

/* La promo de "Spooky Deals" dura tres minutos: mientras corre, el
   rango de $50 a $200 paga 20%; al vencer, todo vuelve al 5% base.
   Sigue siendo corta a propósito —la prueba de usabilidad quiere ver
   qué hace la persona con el reloj encima— pero con dos no alcanzaba
   a recorrer la compra antes de que venciera. */
const PROMO_MS = 3 * 60 * 1000;

/* El reloj se detiene mientras la persona está en el carrito o
   ajustando el checkout: que se le venza a media compra sería una
   trampa, no la ansiedad que busca la prueba. */
function promoPaused(state) {
  return state.cartOpen || state.screen === "checkout" || state.screen === "methods";
}

/* mm:ss para el Super Ribbon "Por tiempo". */
function countdownLabel(msLeft) {
  const total = Math.max(0, Math.ceil(msLeft / 1000));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/* Toda marca es también un producto: así el PDP, el carrito y el
   checkout funcionan igual venga de donde venga. */
Object.entries(BRANDS).forEach(([key, brand]) => {
  PRODUCTS[key] = {
    key,
    label: brand.label,
    cardTitle: `${brand.label} Gift Card`,
    art: brand.art,
    hero: brand.art,
    min: 5,
    max: 1000,
    /* Porcentaje propio de la marca: no depende del monto como en
       Nike y Lyft, que son los que enseñan la regla de tiers. */
    rate: brand.rate,
    /* Color de fondo del arte, para que la card no deje blanco
       asomando por las esquinas. */
    bg: brand.bg,
    legal: true,
  };
});

/* Las marcas de la promo arrancan en 10 como Nike y Lyft: su banda de
   descuento empieza en 50 y un mínimo de 5 no dice nada ahí. */
["macys", "ulta"].forEach((key) => {
  PRODUCTS[key].min = 10;
});

/* El rango de Apple según la presentación para InComm (AGC-03). */
if (APPLE_ROUTE) Object.assign(PRODUCTS.apple, { min: 10, max: 500 });

/* Claro, la marca de recargas de la home de Guatemala. No da cashback
   —no lleva ribbon ni saving bar en ningún paso—, pero sí se puede
   pagar con el OKY Cash acumulado. Su PDP es la página propia, con
   slider y costo por servicio.

   La clave sigue diciendo "tigo" de cuando esta página era la de Tigo:
   las dos marcas se cambiaron de sitio porque las denominaciones de
   tiempo aire son las que vende Tigo, y esas viven en el PDP de monto.
   Renombrar la clave tocaba media docena de sitios sin que se viera
   nada distinto en pantalla. */
PRODUCTS.tigo = {
  key: "tigo",
  label: "Claro",
  cardTitle: "Recargas Tiempo Aire",
  art: "claro.png",
  hero: "claro.png",
  min: 5,
  max: 100,
  rate: 0,
  /* Sin descuento: ni ribbon ni saving bar, y no suma OKY Cash. */
  noCashback: true,
  country: "gua",
  /* El arte de Claro ya trae su fondo blanco, como el resto de vales.
     Es png y no webp porque el original traía pintada una rayita gris a
     la izquierda del logo —resto de la maqueta de tarjeta— y se quitó
     repintando esas dos columnas; en esta máquina no hay con qué volver
     a escribir un webp. */
  bg: "#ffffff",
  legal: false,
  /* Comprado, se guarda con los vales y no con las gift cards. */
  wallet: "vales",
};

/* Secciones de marcas del Home (Figma "Theme 1", 99135:106016). */
const HOME_SECTIONS = [
  {
    title: "Novedades",
    keys: APPLE_ROUTE
      ? ["apple", "starbucks", "homedepot", "googleplay", "macys", "target"]
      : ["googleplay", "starbucks", "homedepot", "apple", "macys", "target"],
  },
  {
    key: "comida",
    title: "Comida Rápida",
    keys: ["seveneleven", "burgerking", "ihop", "mcdonalds", "dominos", "applebees"],
  },
];

/* Las marcas de la categoría "Comida" del home de USA. La taxonomía ya
   está dicha en la sección de arriba, así que se lee de ahí en vez de
   copiarla; Starbucks se suma a mano porque el home la anuncia entre
   las novedades pero es comida igual. */
const USA_FOOD_KEYS = [
  ...HOME_SECTIONS.find((section) => section.key === "comida").keys,
  "starbucks",
];

/* Fila de marcas con su chip de cashback, bajo un título con CTA. */
const GEEKY_DEALS = APPLE_ROUTE
  ? [{ key: "apple" }, { key: "googleplay" }, { key: "xbox" }]
  : [
      { key: "amazon", rate: 7 },
      { key: "ebay", rate: 7 },
      { key: "xbox", rate: 7 },
    ];

/* Accesos por categoría (Molecules/Tiles · Macro/Tile). */
const HOME_CATEGORIES = [
  { label: "Comida", icon: "tile-comida.png", category: "comidausa" },
  { label: "Diversión", icon: "tile-diversion.png" },
  { label: "Experiencias", icon: "tile-experiencias.png" },
  { label: "Hogar", icon: "tile-hogar.png" },
  { label: "Regalos", icon: "tile-regalos.png" },
  { label: "Tecnología", icon: "tile-tecnologia.png" },
];

/* Tarjetas de "Solo por hoy" (MARS 7295:52037). */
/* Strip de moda, debajo de Geeky Deals: mismo patrón que Spooky Deals
   —foto, logo encima y ribbon— pero sin cronómetro. */
/* "Deportes & Apparel" usa el Home Card With Photo (Figma
   101239:26172): foto a la derecha y el logo de la marca encima, a la
   izquierda, con su nombre debajo. */
const STYLE_CARDS = [
  { key: "adidas", photo: "photo-adidas.png" },
  { key: "gap", photo: "photo-gap.png" },
  { key: "oldnavy", photo: "photo-oldnavy.png" },
];

const TODAY_CARDS = [
  { key: "macys", photo: "promo-image2-lossless.webp" },
  { key: "ulta", photo: "promo-image-ulta.jpg" },
];

/* Estatus de campaña de muestra, solo en /miscompras (guía 7700 › 6.1
   y MARS › Pages 3.0 HOME-33…36, PDP-34…36). Nike y Lyft se quedan
   normales porque cargan los flujos de compra.
   · soldOut  → OUT_OF_STOCK: la marca en gris con el sello rojo
     «Agotado», sin listón y sin abrir nada. Con alguna agotada, el
     carrusel arranca con el banner «¡Hay más marcas abajo!».
   · used     → USER_CAMPAIGN_LIMIT_REACHED: a todo color, el listón
     dice «Ya usada» y el PDP explica el límite con el botón apagado.
   · fewLeft  → poco inventario: el PDP avisa «¡Quedan pocas!» en la
     barra ámbar, sin decir cuántas. */
/* Agotado parcial por defecto (OUT_OF_STOCK: algunas marcas, sin
   banner). Con ?agotado=total se agota la campaña entera
   (CAMPAIGN_LIMIT_REACHED): todo Spooky Deals en gris y el banner
   «¡Hay más marcas abajo!» al frente del carrusel. */
const AGOTADO_TOTAL = (() => {
  try {
    return new URLSearchParams(window.location.search).get("agotado") === "total";
  } catch (e) {
    return false;
  }
})();
const CAMPAIGN_DEMO = MISCOMPRAS_ROUTE
  ? {
      /* Parcial: Ulta en el tactic strip (con sello) y eBay en el promo
         strip (chip «Agotado»), los dos a la vista al entrar. */
      soldOut: new Set(AGOTADO_TOTAL ? ["nike", "lyft", "macys", "ulta", "ebay", "gap"] : ["ulta", "ebay", "gap"]),
      used: new Set(["xbox"]),
      fewLeft: new Set(["amazon"]),
      banner: AGOTADO_TOTAL,
    }
  : { soldOut: new Set(), used: new Set(), fewLeft: new Set(), banner: false };
const CAMPAIGN_DEMO_NAME = "Spooky Deals";
const CAMPAIGN_USER_LIMIT = 5;

const soldOutStamp = () => `<span class="oky-sold-out-stamp" aria-hidden="true">Agotado</span>`;

/* Tier del cashback. Verificado contra los dos frames de Nike:
   $200 → "Ganas 20%" naranja · $201 → "Ganas 5%" aqua.

   Solo Nike y Lyft se mueven con el monto; el resto de las marcas
   trae su propio porcentaje fijo y el tier se arma con él. */
function getTier(amount, product, promoLive = true) {
  if (APPLE_ROUTE || (product && product.noCashback)) {
    return { rate: 0, ribbon: "", bar: "" };
  }
  if (product && product.rate) {
    const promo = product.rate >= 20;
    return {
      rate: product.rate / 100,
      ribbon: promo ? "is-tier-promo" : "is-tier-base",
      bar: promo ? "is-tier-promo" : "",
    };
  }
  /* El 20% solo existe mientras la promo esté viva. */
  if (promoLive && amount > 50 && amount <= 200) {
    return { rate: 0.2, ribbon: "is-tier-promo", bar: "is-tier-promo" };
  }
  return { rate: 0.05, ribbon: "is-tier-base", bar: "" };
}

/* Lo que guarda el wallet además de gift cards. Cada sección tiene su
   propio mazo: el carrusel del detalle recorre lo de esa sección, no
   todo lo que haya en la billetera. */
const WALLET_EXTRAS = {
  /* Las recargas viven con los vales: son lo mismo para quien las
     guarda —algo canjeable que no es una gift card de marca— y dos
     secciones de un elemento cada una no le servían a nadie. */
  /* Tigo no va de muestra: aparece aquí solo cuando se compra, como
     tarjeta nueva. */
  vales: [
    { key: "pollogranjero", label: "Pollo Granjero", art: "pollo-granjero.webp", bg: "#f5c518", count: 2, amounts: [12, 20] },
    { key: "dominosgt", label: "Domino's", art: "dominos.png", bg: "#006aa6", count: 1, amounts: [20] },
    { key: "pollocampero", label: "Pollo Campero", art: "pollo-campero.webp", bg: "#ed761c", count: 1, amounts: [15] },
    /* Clave propia: "burgerking" ya es la gift card de USA, y son dos
       cosas distintas —un vale salvadoreño y una gift card
       estadounidense de la misma marca—. */
    { key: "burgerkingsv", label: "Burger King", art: "burguerking.webp", bg: "#f6ead5", count: 1, amounts: [18] },
  ],
  servicios: [
    { key: "eegsa", label: "EEGSA", art: "eggsa.webp", bg: "#ffffff", count: 1, amounts: [32] },
    { key: "tigohogar", label: "Tigo Internet Residencial", art: "tigo.webp", bg: "#00377b", count: 1, amounts: [45] },
  ],
};

/* Un wallet vacío no se puede probar: el mazo arranca como el de
   alguien que lleva meses usando la app. Los vales de una misma marca
   no se apilan uno encima de otro —eso sería la misma card repetida—
   sino que se acumulan en una sola con su contador; `amounts` guarda
   lo que vale cada uno, y el detalle los recorre de a uno. */
const WALLET_VOUCHERS = [
  { key: "krispy", label: "Krispy Kreme", art: "oky-card-krispy.png", bg: "#ffffff", live: false, amounts: [25, 10] },
  { key: "lyft", label: "Lyft", art: "oky-card-lyft.png", bg: "#1d0c17", live: true, amounts: [15, 25, 8] },
  { key: "underarmour", label: "Under Armour", art: "oky-card-underarmour.png", bg: "#ed1b24", live: false, amounts: [50] },
  { key: "nike", label: "Nike", art: "oky-card-nike.png", bg: "#ef4c26", live: true, amounts: [40] },
];

/* Sin muestra, el wallet arranca vacío. Se vacían las listas en vez de
   quitarlas para que todo lo que las recorre siga funcionando igual. */
if (!TEST_FEATURES.walletSeed) {
  WALLET_VOUCHERS.length = 0;
  WALLET_EXTRAS.vales.length = 0;
  WALLET_EXTRAS.servicios.length = 0;
}

/* El mazo del detalle va de vale en vale, no de marca en marca: una
   card con contador 3 esconde tres vales, y deslizando se ven los
   tres con su propio monto. */
function expandUnits(list) {
  return list.flatMap((v) => {
    const amounts = v.amounts && v.amounts.length ? v.amounts : [v.amount];
    const units = v.units && v.units.length ? v.units : amounts.map((_, i) => i);
    return amounts.map((amount, i) => ({ ...v, amount, unit: units[i] }));
  });
}

/* Compartir y archivar son decisiones sobre un vale concreto, no sobre
   la marca: tener una Nike archivada no puede mandar al archivo la
   siguiente Nike que se compre. De ahí que el estado se guarde por
   vale —"nike#0"— y no por marca. */
const unitId = (key, unit = 0) => `${key}#${unit}`;

/* Un vale recién comprado y el mismo vale visto en el wallet son la
   misma cosa: esto dice qué número de vale de su marca le toca, para
   que compartirlo desde "Tus compras" y compartirlo desde el wallet
   acaben marcando exactamente el mismo. Los montos de una marca van
   primero los de muestra y después los comprados, del más reciente al
   más antiguo, que es como los arma walletVouchers. */
function unitOfPurchase(state, purchase) {
  const key = purchase.productKey;
  const section = (PRODUCTS[key] || {}).wallet || "gift";
  const demo =
    section === "gift" ? ((WALLET_VOUCHERS.find((v) => v.key === key) || {}).amounts || []).length : 0;
  /* Por orden de compra, no al revés: las compras solo se añaden al
     final, así que contando desde la primera el índice de un vale ya
     comprado no se mueve cuando se compra otro de la misma marca.
     Contando desde la última se corrían todos, y con ellos lo
     compartido, lo archivado y lo visto, que se guardan por ese
     índice. */
  const mine = state.purchases.filter((p) => p.productKey === key);
  const at = mine.findIndex((p) => p.id === purchase.id);
  return demo + Math.max(at, 0);
}

/* Para quién fue la compra: lo marca el destinatario del pago. La luz
   (EEGSA) ya tiene su flujo: la que se paga «Para mí» —la de «Para mí»—
   vive en Para mí. Los demás servicios y recargas —Claro se guarda con
   los vales, pero es una recarga— van siempre a "Para otros" mientras
   no tengan el suyo. */
function purchaseIsForSelf(state, productKey, corr = "", to = "") {
  /* Un pago de servicio nunca es «Para mí» (24/11): la agenda no lo
     ofrece, sea un número nuevo o una cuenta con saldo, y lo pagado se
     guarda siempre en Para otros. */
  if (isSvcKey(productKey)) return false;
  if (((PRODUCTS[productKey] || {}).wallet || "gift") === "servicios") return false;
  if (categoryOf(productKey) === "servicios") return false;
  const who = recipientOf(state);
  return Boolean(who.self) || who.name === USA_RECIPIENT.name;
}

/* El vale concreto ("nike#1") es de la compra con ese mismo número de
   vale; sin compra detrás —muestra— cuenta como propio. */
function unitForSelf(state, key, unit = 0) {
  /* Los servicios van siempre a Para otros, también los de muestra. */
  if (isSvcKey(key) || sectionOfVoucher(key) === "servicios") return false;
  const p = state.purchases.find((x) => x.productKey === key && unitOfPurchase(state, x) === unit);
  return p ? p.forSelf !== false : true;
}

function unitGroup(state, key, unit = 0) {
  const id = unitId(key, unit);
  if (state.archivedVouchers.includes(id)) return "archivados";
  /* En la variante 3 la pestaña la decide para quién fue, no si se
     compartió: compartir solo cambia el vale (su sello), no de sitio. */
  if (TEST_FEATURES.walletV3) return unitForSelf(state, key, unit) ? "activos" : "compartidos";
  return state.sharedVouchers.includes(id) ? "compartidos" : "activos";
}

/* En la 3 el cajón de usados es uno solo para Para mí y Para otros: las
   dos pestañas enseñan lo mismo. Lo de Para otros que llega ahí es solo
   lo que se puede marcar en esa pestaña (Cemaco). */
const V3_SELF_TAB = { v3mio: true, v3comp: false };

/* La pestaña dueña de un vale: un usado de Para otros abierto desde el
   cajón compartido se comporta como de Para otros (Mándale foto abajo)
   aunque se haya entrado desde Para mí, y al revés. */
function v3DeckOf(state, key, unit = 0) {
  return unitForSelf(state, key, unit) ? "v3mio" : "v3comp";
}

/* Tarjetas tokenizadas. La seleccionada es la que se combina con
   OKY Cash; la otra baja como fila suelta (Figma 99105:41895). */
/* "Para mí" y "Para otros" se dibujan con imagen y no con el emoji del
   sistema: ningún tono de piel trae pelo negro con tez clara, y cada
   teléfono pinta el emoji distinto. Son el emoji de Apple con la tez
   clara entibiada y el pelo llevado a negro. */
const EMOJI_SELF = `<img class="oky-flow-emoji-img" src="oky-emoji-para-mi.png" alt="" />`;
const EMOJI_OTHERS = `<img class="oky-flow-emoji-img" src="oky-emoji-para-otros.png" alt="" />`;

const CARDS = [
  { key: "visa", label: "**2111", brand: "Visa", last4: "2111", mark: "fa-cc-visa", variant: "Molecule/Payment Card/Visa" },
  { key: "mastercard", label: "**4566", brand: "Mastercard", last4: "4566", mark: "fa-cc-mastercard", variant: "Molecule/Payment Card/Mastercard" },
];

/* Las tarjetas que la persona tiene guardadas. En el caso límite de
   /timer arranca sin ninguna y la primera se agrega desde el estado
   vacío de métodos de pago. */
function savedCards(state) {
  return CARDS.filter((c) => (state.savedCards || []).includes(c.key));
}

function selectedCardOf(state) {
  const cards = savedCards(state);
  return cards.find((c) => c.key === state.selectedCard) || defaultCardOf(state);
}

/* La tarjeta "para pago": la predeterminada. Solo una lo es; las demás
   son secundarias. Es distinta de la elegida en una compra —en el
   checkout se puede pagar con otra sin cambiar la predeterminada—. */
function defaultCardOf(state) {
  const cards = savedCards(state);
  return cards.find((c) => c.key === state.defaultCard) || cards[0] || null;
}

/* La card grande de arriba dice si esa es la de pago o una secundaria:
   es el único sitio donde se marca, debajo del número. */
function methodTopCard(state, card) {
  const top = { ...findPaymentCard(card.variant) };
  const isDefault = (defaultCardOf(state) || {}).key === card.key;
  top.balance = { ...top.balance, label: isDefault ? "para pago" : "secundaria" };
  return top;
}



const money = (v) => `$${(Number(v) || 0).toFixed(2)}`;
/* El monto grande de la card va sin decimales cuando es redondo
   ("$ 200"), como en Figma, y con dos cuando no ("$ 12.50"). */
const bigAmount = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
/* Índice circular para los carruseles. */
const wrap = (i, n) => (n <= 0 ? 0 : ((i % n) + n) % n);

const MONTHS_SHORT = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
const MONTHS_LONG = [
  "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
  "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE",
];

function stamp(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return `${String(d.getDate()).padStart(2, "0")} / ${MONTHS_SHORT[d.getMonth()]} / ${d.getFullYear()}`;
}

/* Título del grupo del historial: el mes en curso es "ESTE MES" y el
   resto se nombra "JULIO 2026", como en 99135:103474. */
function monthGroup(offsetDays = 0) {
  const now = new Date();
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
    return "ESTE MES";
  }
  return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/* ── Estado ──────────────────────────────────────────────── */

/* Enlace directo a una de las dos homes: #usa / #gua, o ?home=usa.
   Sirve para mandar a cada persona de la prueba a la que toque sin
   explicarle cómo cambiar de país. */
const USA_ALIASES = ["usa", "eeuu", "estados"];
const GUA_ALIASES = ["gua", "guate", "guatemala", "latam"];

function initialScreen() {
  /* Vale el último tramo de la ruta —/prototypes/oky-cash/usa, /latam—
     y también el hash o la query, que es lo que se puede usar dentro de
     un Artifact. El tramo se compara entero: así ninguna carpeta que
     lleve esas letras dentro decide el país por accidente. */
  if (APPLE_ROUTE) return "home";
  const loc = typeof location === "undefined" ? null : location;
  if (!loc) return "homegua";

  const segment = loc.pathname.replace(/\/+$/, "").split("/").pop().toLowerCase();
  if (USA_ALIASES.includes(segment)) return "home";
  if (GUA_ALIASES.includes(segment)) return "homegua";

  const raw = `${loc.hash}${loc.search}`.toLowerCase();
  if (USA_ALIASES.some((a) => raw.includes(a))) return "home";
  if (GUA_ALIASES.some((a) => raw.includes(a))) return "homegua";
  return "homegua";
}

/* Y al cambiar de país el enlace se actualiza, para poder copiarlo tal
   como está en pantalla. */
function markCountryInUrl(country) {
  /* /apple es solo USA: su enlace no cambia. */
  if (APPLE_ROUTE) return;
  if (typeof history === "undefined" || !history.replaceState) return;
  try {
    /* Donde el prototipo vive en su propia ruta, el enlace que queda en
       la barra es esa misma ruta; en un Artifact, el hash. */
    const trimmed = location.pathname.replace(/\/+$/, "");
    const segment = trimmed.split("/").pop().toLowerCase();
    const known = USA_ALIASES.includes(segment) || GUA_ALIASES.includes(segment);
    const base = known ? trimmed.slice(0, trimmed.lastIndexOf("/")) : trimmed;
    if (/\/prototypes\/oky-cash(\/timer|\/miscompras)?$|^\/(timer|miscompras)$/.test(base)) {
      history.replaceState(null, "", `${base}/${country === "usa" ? "usa" : "latam"}`);
      return;
    }
    /* En el hash el apartado del cronómetro va delante del país para
       que el enlace copiado siga abriendo con reloj. */
    history.replaceState(null, "", `#${ROUTE_PREFIX ? `${ROUTE_PREFIX}-` : ""}${country}`);
  } catch (error) {
    /* Algunos hosts no dejan tocar la URL; no es crítico. */
  }
}

function createInitialState(userType) {
  const returning = userType === "returning";
  /* Quien entra por primera vez arranca sin OKY Cash ni historial: el
     saldo se descubre ganándolo en USA, y la actividad abre en su estado
     vacío (101742:103434). */
  const startingCash = returning ? 56 : 0;

  return {
    userType,
    okyCashBalance: startingCash,
    /* El prototipo abre en Guatemala; USA se descubre por el folder. La
       prueba puede empezar en cualquiera de las dos con un enlace. */
    screen: initialScreen(),
    /* País del flujo en curso: cambia con el folder y decide las dos
       cosas que no se comparten —el modal de para quién es y los datos
       de quien recibe—. */
    country: initialScreen() === "home" ? "usa" : "gua",
    params: {},
    history: [],
    /* Arranca en 51, dentro del rango de descuento especial (20%);
       al vencer la promo vuelve a los 5 del resto de marcas. */
    amounts: TEST_FEATURES.spookyTimer
      ? PROMO_PRODUCTS.reduce((acc, key) => ({ ...acc, [key]: PROMO_DEFAULT_AMOUNT }), {})
      : /* En la presentación para InComm todo el recorrido va por $51. */
        APPLE_ROUTE
        ? { apple: 51 }
        : {},
    cart: [],
    cartOpen: false,
    checkoutIndex: 0,
    /* Pago de servicios: cuentas de EEGSA, sus pagos y la consulta. */
    svc: svcInitialState(),
    okyCashEnabled: false,
    okyCashApplied: 0,
    /* Código promocional aplicado a la orden (solo Guatemala), lo que
       se está tecleando en el modal y si el último intento falló. */
    promo: null,
    /* OKY Cash que se desmarcó solo porque el código cubrió el total:
       al quitar el código se vuelve a marcar. */
    cashOffByPromo: false,
    promoOpen: false,
    promoDraft: "",
    promoError: false,
    selectedCard: "visa",
    defaultCard: "visa",
    savedCards: NO_CARDS_ROUTE ? [] : CARDS.map((c) => c.key),
    /* Repositorio acumulado de gift cards: alimenta Mi wallet. */
    purchases: returning
      ? [{ id: "seed", productKey: "lyft", amount: 20, cashback: 1, used: 5, date: stamp(6) }]
      : [],
    /* Solo las gift cards de la última orden: es lo que se ve en
       "Tus compras" al terminar de pagar. No acumula. */
    lastOrder: [],
    lastEarned: 0,
    /* La ventana del Double Dash (OA-561) mientras «No cerrar app»:
       { start, base, baseTotal, corr, closing }. */
    dash: null,
    /* Historial de ejemplo. Las entradas de una misma orden van juntas y
       en orden, que es como las agrupa la pantalla: las órdenes con más
       de un movimiento traen su desglose por marca detrás del toque. */
    activity: !returning ? [] : [
      /* Agosto */
      { date: stamp(18), group: monthGroup(18), amount: "+ $2.80", order: "Orden #01112442", kind: "credit", label: "Amazon", value: 2.8 },
      { date: stamp(18), group: monthGroup(18), amount: "+ $1.27", order: "Orden #01112442", kind: "credit", label: "Starbucks", value: 1.27 },
      { date: stamp(24), group: monthGroup(24), amount: "+ $2.10", order: "Orden #01112441", kind: "credit", label: "Target", value: 2.1 },
      { date: stamp(33), group: monthGroup(33), amount: "+ $1.50", order: "Orden #01112439", kind: "credit", label: "Apple", value: 1.5 },
      { date: stamp(33), group: monthGroup(33), amount: "+ $0.95", order: "Orden #01112439", kind: "credit", label: "CVS", value: 0.95 },
      { date: stamp(33), group: monthGroup(33), amount: "- $8.00", order: "Orden #01112439", kind: "debit", label: "Pagado con OKY Cash", value: -8,
        detail: [
          { label: "Apple", amount: "- $5.00", share: 20 },
          { label: "CVS", amount: "- $3.00", share: 30 },
        ] },
      { date: stamp(41), group: monthGroup(41), amount: "+ $2.24", order: "Orden #01112438", kind: "credit", label: "Google Play", value: 2.24 },
      /* Julio */
      { date: stamp(48), group: monthGroup(48), amount: "+ $1.35", order: "Orden #01112434", kind: "credit", label: "Burger King", value: 1.35 },
      { date: stamp(48), group: monthGroup(48), amount: "+ $0.90", order: "Orden #01112434", kind: "credit", label: "McDonald's", value: 0.9 },
      { date: stamp(52), group: monthGroup(52), amount: "+ $1.85", order: "Orden #01112430", kind: "credit", label: "eBay", value: 1.85 },
      { date: stamp(60), group: monthGroup(60), amount: "- $12.00", order: "Orden #01112427", kind: "debit", label: "Pagado con OKY Cash", value: -12,
        detail: [{ label: "eBay", amount: "- $12.00", share: 24 }] },
    ],
    /* El folder del Discovery Header se colapsa al scrollear el home. */
    headerCollapsed: false,
    /* El menú de la hamburguesa, que tapa la pantalla mientras está. */
    menuOpen: false,
    /* Cuál de los dos avisos del header dio la última novedad. Solo
       late uno: dos puntos parpadeando a la vez no dicen a cuál mirar. */
    beacon: null,
    /* Cuál de los vales de la orden enseña el acuse cuando todos son
       de la misma marca. */
    orderIndex: 0,
    /* Qué versión de Mi wallet se está mirando: 1 la de tipos de vale
       —gift cards, vales, servicios—, que es la de casa; 2 la de "para
       quién es"; 3 la de países. Los dos interruptores de la cabecera
       llevan a las otras dos, y apagados se vuelve a la 1. */
    walletVer: TEST_FEATURES.walletV3 ? 3 : 1,
    /* A quién apunta el radio de la agenda mientras está abierta; al
       tocar "Siguiente" pasa a ser el destinatario de la orden. */
    contactPick: null,
    recipientPhone: "",
    /* Pestaña abierta del wallet y secciones de estado desplegadas
       dentro de ella. Las dos las decide la entrada al wallet; esto es
       solo el arranque para quien lo abra sin pasar por su botón. */
    /* El aviso de "Agrega más, paga menos" sale una sola vez, con el
       primer producto de comida que entra al carrito. */
    savingsSheet: false,
    savingsSeen: false,
    savingsFromPdp: false,
    /* El aviso de "Tienes OKY Cash" sale una vez por sesión, la primera
       vez que se llega al checkout con saldo para usar. */
    cashNotice: false,
    /* Cuántas veces seguidas se eligió «Para mí» en la pregunta del
       destinatario. A la tercera ya se sabe y no se vuelve a preguntar;
       elegir «Para otros» la reinicia. */
    selfStreak: 0,
    /* El webview de la landing de OKY Cash: null, o { phase: "loading" |
       "ready" | "error", fresh } —fresh solo la primera vez, para que
       suba desde abajo una vez y no en cada repintado—. */
    webview: null,
    cashNoticeSeen: false,
    /* Si se marcó OKY Cash desde el propio aviso. */
    cashNoticePick: false,
    /* La primera de la versión de casa. Con "gift" —la de la versión
       de tipos— no había pestaña que marcar al abrir. */
    walletTab: APPLE_ROUTE ? "v3comp" : TEST_FEATURES.walletV3 ? "v3mio" : "gift",
    openGroups: ["activos"],
    /* Aviso de cambio de marketplace; guarda a dónde se iba. */
    countrySheet: null,
    /* Qué línea del carrito tiene la caja de cantidad abierta. */
    qtyOpen: null,
    /* Qué país enseña cada lado del folder. Cambia la bandera y el
       código de la pestaña; el catálogo es el del lado, compartido
       entre los países de esa región. */
    market: { left: "US", right: "GT" },
    /* Qué lado abrió la hoja de marketplaces, o null si está cerrada. */
    marketSheet: null,
    /* Aviso de "agregado al carrito", que se apaga solo. */
    addedToast: false,
    /* Lo que estaba abierto antes de filtrar, para devolverlo al
       quitar el filtro. */
    openBeforeFilter: null,
    /* Presentación de USA: la lluvia de banderas y el recorrido guiado.
       Se ven una sola vez, la primera que se entra al marketplace. */
    /* La bandera de la lluvia que está cayendo ("US" o "GT"), o nada. */
    flagIntro: null,
    tourStep: null,
    /* Qué recorrido está abierto: el de la home o el de la card. */
    tourDeck: null,
    /* Clarita se calla en el vale que estás mirando; al abrir otro
       vuelve a ofrecerse. Ella no se va nunca. */
    claritaMuted: false,
    /* Clarita en la home de USA: se asoma al acabar las banderas y
       ofrece el recorrido. guideAsk dice si está preguntando; sin él
       sigue ahí, callada. */
    guideOn: false,
    guideAsk: false,
    guideAway: false,
    /* Terminado el recorrido, Clarita se retira; veinte segundos
       después vuelve de acompañante y ya no se va. */
    helpOn: false,
    /* La cuenta se cumplió fuera de la home: el reloj arranca al
       volver, no a espaldas de nadie. */
    promoPending: false,
    tourCount: false,
    tourReady: false,
    tourFlag: false,
    tourConfetti: false,
    tourSeen: false,
    /* Cuántas cards se han pedido ya en cada pestaña y estado del
       wallet, con la clave "pestaña:estado". */
    walletShown: {},
    /* Lo que se ha escrito en el buscador de marcas. */
    searchQuery: "",
    /* La mitad abierta de OKY Cash en la versión 3: el saldo o los
       métodos de pago. */
    cashSoloTab: "cash",
    /* Vales que ya se compartieron y vales archivados (por key). Los dos
       primeros arrancan compartidos para que el filtro de compartidas y
       el sello del vale se vean sin tener que compartir algo antes. */
    /* Solo con la muestra: sin ella, "nike#0" sería la primera Nike
       que se compre, y nacería ya guardada. */
    sharedVouchers: TEST_FEATURES.walletSeed ? ["underarmour#0", "pollocampero#0"] : [],
    archivedVouchers: TEST_FEATURES.walletSeed ? ["nike#0"] : [],
    /* Del ⋮ de la agenda: favoritos y contactos a los que no se les
       mandan alertas de los pagos de servicio (por key). */
    favContacts: [],
    mutedContacts: [],
    /* Hoja de confirmación abierta, si hay: {type, key}. */
    sheet: null,
    /* Categoría por la que se filtra la pestaña abierta del wallet;
       vacío es "todas". Servicios no se filtra, se ordena. */
    walletFilter: "",
    serviceOrder: "fecha",
    /* Aviso efímero al pie: {text, action, label, key}. */

    /* Correlativo de órdenes para el historial de OKY Cash. */
    orderSeq: 0,
    /* Historial (Menú › Historial, 9082:102253): cada orden pagada en
       esta sesión, con sus ítems tal como salieron —también los que
       fallaron—, su recibo y lo que movió de OKY Cash. Arranca vacío:
       sin compras, cada pestaña enseña su estado vacío (HIS-42…45). */
    orders: [],
    /* /apple: el texto legal del vale, los regalos ya enviados y la
       orden cuyo detalle se mira. */
    legalOpen: false,
    sentGifts: {},
    detailOrder: null,
    /* Pestaña abierta del Historial, cards desplegadas (por orden y
       sección) y la que se acaba de pagar, para resaltarla al llegar
       desde la poscompra. */
    hist: { tab: APPLE_ROUTE ? "gift" : "cash", open: [], flash: null },
    /* Orden del Historial cuyo recibo está abierto en el webview: la
       factura lee esa orden y no la última pagada. */
    histOrder: null,
    /* Marcas cuyo vale ya se abrió: las demás llevan el punto rojo. */
    seenVouchers: [],
    /* Cashback que aún no se ha mirado: hace saltar la moneda de la
       navbar. El saldo con el que se arranca cuenta igual que el
       recién ganado —nadie lo ha visto todavía—, así que la moneda
       avisa desde el primer momento en los dos mercados y se calla al
       entrar, con las mismas reglas que después de una compra. */
    cashUnseen: startingCash > 0,
    /* Órdenes con el desglose abierto en la actividad. */
    openOrders: [],
    /* Diseño de la tarjeta de OKY Cash y el que se está hojeando. */
    cardDesign: "black",
    cardDesignIndex: 0,
    /* La promo no arranca con el prototipo: empieza cuando termina la
       presentación de USA, para que se vea el momento en que el reloj
       se pone en marcha. Hasta entonces el strip es un Super Deals
       normal al 5%. */
    promoEndsAt: Date.now() + PROMO_MS,
    promoLive: false,
    /* Ventana corta para animar el arranque del cronómetro. */
    promoStarting: false,
    /* Ventana corta tras el vencimiento, para el aviso del strip. */
    promoEnded: false,
    /* La promo es de una sola vez: una vez vencida no vuelve, aunque se
       repita la presentación de USA. */
    promoSpent: false,
    promoSettling: false,
    /* El chip "Nuevo" sobre USA es solo aviso: en cuanto se entra una
       vez, no vuelve a aparecer. */
    usaSeen: APPLE_ROUTE,
    recipient: "",
    /* De qué pago salió el destinatario elegido ("usa" | "gua"). */
    recipientMarket: "",
  };
}

/* ── Comida de Guatemala ─────────────────────────────────
   Productos de precio fijo que se compran por unidades, no gift cards
   de monto libre: ni slider, ni cashback. Lo que sí tienen es un costo
   por servicio que baja cuanto más se lleva, y ahí está el gancho.
   (94757:61696, 94758:72010) */
const FOOD_PRODUCTS = [
  {
    key: "mcd-pollo",
    brand: "mcdonalds",
    label: "Hamburguesa de Pollo",
    art: "mcd-hamburguesa-pollo.png",
    price: 5.69,
    /* Precio de lista: la diferencia con el de venta es ahorro y se
       suma al total ahorrado de la orden. */
    was: 8.69,
  },
  {
    key: "mcd-cajita",
    brand: "mcdonalds",
    label: "Cajita Feliz de Nuggets de Pollo",
    art: "mcd-cajita-feliz.png",
    price: 5.2,
  },
  {
    key: "mcd-combo",
    brand: "mcdonalds",
    label: "4 Hamburguesas de Pollo y 4 Sodas",
    art: "mcd-combo-4.png",
    price: 12.69,
  },
  {
    key: "mcd-cuarto",
    brand: "mcdonalds",
    label: "Hamburguesa Cuarto de Libra",
    art: "mcd-cuarto-libra.png",
    price: 6.69,
  },
  /* La lista tiene que dar para hacer scroll: con cuatro filas cabía
     entera y no se probaba el desplazamiento. */
  {
    key: "mcd-mcnuggets",
    brand: "mcdonalds",
    label: "McNuggets de 10 piezas y Papas Medianas",
    art: "mcd-cajita-feliz.png",
    price: 7.45,
    was: 9.95,
  },
  {
    key: "mcd-familiar",
    brand: "mcdonalds",
    label: "Combo Familiar de 6 Hamburguesas",
    art: "mcd-combo-4.png",
    price: 18.9,
  },
  {
    key: "mcd-doble",
    brand: "mcdonalds",
    label: "Doble Cuarto de Libra con Queso",
    art: "mcd-cuarto-libra.png",
    price: 8.25,
  },
];

/* Cada producto de comida costaría $2.99 de servicio por su cuenta.
   Llevando más, el costo se reparte: el primero sale a $0.99, dos a
   $2.98 y de tres en adelante hay tope. Cuanto más lleva el carrito,
   más se ahorra — que es justo lo que la promesa dice. */
const SERVICE_FEE_UNIT = 2.99;
const SERVICE_FEE_STEPS = [0, 0.99, 2.78];
const serviceFeeOf = (n) =>
  n <= 0 ? 0 : n < SERVICE_FEE_STEPS.length ? SERVICE_FEE_STEPS[n] : SERVICE_FEE_UNIT;
const serviceFeeList = (n) => n * SERVICE_FEE_UNIT;

FOOD_PRODUCTS.forEach((food) => {
  /* Sin descuentos para la prueba: se queda el precio que se cobra y se
     quita el de lista, que es lo que pinta el tachado y el "% OFF". */
  if (!TEST_FEATURES.foodDiscounts) delete food.was;
  PRODUCTS[food.key] = {
    ...food,
    bg: "#ffffff",
    cardTitle: food.label,
    country: "gua",
    wallet: "vales",
    /* Como Tigo: en Guatemala todavía no se gana OKY Cash, pero sí se
       puede pagar con el que ya se tiene. */
    noCashback: true,
    rate: 0,
    food: true,
    /* Paga costo por servicio, como todo lo que se entrega. */
    service: true,
  };
});

/* ── Marcas de Guatemala que se compran por monto ──────────
   Un vale en quetzales que se paga en dólares: mismo PDP, mismo rango
   y mismo costo por servicio para todas, y lo único suyo es el logo.
   Las claves llevan prefijo porque varias de estas marcas ya existen
   en el catálogo de USA con otra ficha. */
const GUA_RATE = 7.55;
const GUA_VALE_MIN = 10;
const GUA_VALE_MAX = 1000;
const GUA_VALE_DEFAULT = 50;

/* Se teclea en quetzales y se cobra en dólares: el carrito y el
   checkout hablan en dólares, así que la conversión pasa una sola vez,
   al entrar al carrito. */
const toUsd = (q) => Math.round(((Number(q) || 0) / GUA_RATE) * 100) / 100;
/* Mil quetzales se leen "1,000", no "1000". */
const bigQuetzal = (v) => (Number.isInteger(v) ? Number(v).toLocaleString("en-US") : v.toFixed(2));

const GUA_BRANDS = [
  { key: "gua-pollocampero", label: "Pollo Campero", art: "pollo-campero.webp" },
  { key: "gua-burgerking", label: "Burger King", art: "burguerking.webp" },
  { key: "gua-pollogranjero", label: "Pollo Granjero", art: "pollo-granjero.webp" },
  { key: "gua-ihop", label: "IHOP", art: "ihop.webp" },
  { key: "gua-dominos", label: "Domino's", art: "dominos.png" },
  /* La clave sigue diciendo "claro" de cuando este vale era de Claro;
     se cambiaron de sitio las dos marcas. */
  { key: "gua-claro", label: "Tigo", art: "tigo.webp", bg: "#00377b" },
  /* Yayo se compra como cualquier vale de monto; lo que cambia es que
     se recarga: los envíos se suman en el mismo vale del teléfono. No
     es comida, así que no paga costo por servicio ni saca "Agrega más,
     paga menos". */
  { key: "gua-yayo", label: "yayo", art: "yayo-card.webp", cardTitle: "OKY Vale Recargable", service: false, telco: true },
  /* Cemaco es el ejemplo del vale de GT cuyo canje no podemos trackear
     (antes el estado «Sin tiempo real», que se eliminó: confirmado con
     Viper el 3/dic/2026). Pasa lo mismo que con las gift cards de USA:
     no sabemos si ya se usó, así que en Mis compras lleva «Marcar como
     usado». No es comida: no paga costo por servicio. */
  { key: "gua-cemaco", label: "Cemaco", art: "cemaco.png", bg: "#004187", service: false, untracked: true },
];

GUA_BRANDS.forEach((brand) => {
  PRODUCTS[brand.key] = {
    ...brand,
    /* La card enseña qué es; el carrito, de quién es. */
    cardTitle: brand.cardTitle || "OKY Vale",
    cartTitle: `OKY Vale ${brand.label}`,
    hero: brand.art,
    /* Blanco salvo que la marca traiga el suyo: el arte de Tigo es su
       logo en blanco sobre azul y encima de blanco se perdía el canto. */
    bg: brand.bg || "#ffffff",
    min: GUA_VALE_MIN,
    max: GUA_VALE_MAX,
    rate: 0,
    /* Precio regular: no llevan descuento, así que no hay ribbon ni
       tachado en ningún paso. Como Tigo, tampoco dan OKY Cash, pero
       se pueden pagar con el que ya se tiene. */
    noCashback: true,
    country: "gua",
    wallet: "vales",
    quetzal: true,
    service: brand.service !== false,
    legal: false,
  };
});

/* Los vales de Tigo, de cualquier denominación, se quedan «En proceso»:
   el pago ya se hizo, pero el proveedor todavía no entrega el código.
   Pasa igual si se compran solos o junto a otros vales; en ese caso solo
   el de Tigo queda en proceso y el resto sale con su código (7700 ·
   Bonnus · Vale en proceso). La clave dice "claro" por el cambio de
   sitio de las dos marcas (ver GUA_BRANDS). */
const PROCESSING_KEYS = ["gua-claro"];
const isProcessingKey = (key) => PROCESSING_KEYS.includes(key);
const isProcessing = (p) => !!p && !p.failed && isProcessingKey(p.productKey);

/* Lo que dice la card en proceso de la pila: para quién se está
   preparando el vale (M1b · «Preparando el vale de Daniel…»). */
function processingWho(p) {
  if (!p || p.forSelf) return "Preparando tu vale…";
  const name = String(p.to || GUA_RECIPIENT.name || "").trim().split(/\s+/)[0];
  return name ? `Preparando el vale de ${escapeHtml(name)}…` : "Preparando tu vale…";
}

/* La card en proceso de la pila (7700 · M1b, sello grande): fondo azul
   claro, el logo arriba a la izquierda, «Regresa luego…» donde va el
   contador, el sello «En Proceso» y para quién se prepara. Sirve igual
   en la pila de «Tus compras» que en Mis compras. */
function processingStackInner(v, p) {
  const product = PRODUCTS[v.key] || v;
  return `
    <span class="oky-flow-voucher-proc">
      <img class="oky-flow-voucher-proc-logo" src="${v.art || product.art}" alt="" />
      <span class="oky-flow-voucher-proc-tag">Regresa luego…</span>
      <img class="oky-flow-voucher-proc-seal" src="Stamp_Enproceso@3x.webp" alt="En proceso" />
      <span class="oky-flow-voucher-proc-who">${processingWho(p)}</span>
    </span>`;
}

/* EEGSA, el pago de servicios de Guatemala. No tiene PDP: su pantalla es
   la de los recordatorios y el monto lo pone la consulta. La card dice lo
   que es, un pago de servicio; paga costo por servicio como el resto de
   Guatemala y no da OKY Cash. Se guarda en Mis compras › Servicios. */
PRODUCTS.eegsa = {
  key: "eegsa",
  label: "EEGSA",
  art: "eggsa.webp",
  hero: "eggsa.webp",
  bg: "#ffffff",
  /* La card dice qué se paga: la luz. */
  cardTitle: "Electricidad",
  cartTitle: "Electricidad EEGSA",
  min: 1,
  max: 5000,
  rate: 0,
  noCashback: true,
  country: "gua",
  wallet: "servicios",
  quetzal: true,
  service: true,
  legal: false,
};

/* EMPAGUA, el agua de la Ciudad de Guatemala: el mismo flujo de pago de
   servicios que EEGSA (consulta por número de 10 dígitos, ¿Para quién
   es?, checkout, recordatorio). La card dice «Agua» y el recordatorio
   nace como «Agua de» + el contacto elegido. */
PRODUCTS.empagua = {
  ...PRODUCTS.eegsa,
  key: "empagua",
  label: "EMPAGUA",
  art: "empagua.webp",
  hero: "empagua.webp",
  cardTitle: "Agua",
  cartTitle: "Agua EMPAGUA",
};

/* Los pagos de servicios que funcionan, y cómo se nombra cada cuenta. */
const SVC_KEYS = ["eegsa", "empagua"];
const isSvcKey = (key) => SVC_KEYS.includes(key);
const SVC_NOUN = { eegsa: "Electricidad", empagua: "Agua" };
/* El proveedor de una cuenta: las de ejemplo son todas de EEGSA. */
const svcProviderOf = (acc) => (acc && acc.provider) || "eegsa";

/* Cuántas unidades del carrito pagan costo por servicio: la comida y
   los vales de monto de Guatemala. Las recargas de Tigo no, ni nada de
   USA, así que tampoco cuentan para el tope. */
const cartServiceCount = (state) =>
  state.cart.reduce((n, item) => n + ((PRODUCTS[item.productKey] || {}).service ? item.qty || 1 : 0), 0);

/* Un pago de servicio (EEGSA) cuesta $2.99 de servicio, sin rebaja:
   la escalera de «agrega más, paga menos» es de la comida y los vales,
   así que aquí no hay tachado ni ahorro en aqua. */
const isSvcCart = (state) => isServicePayment(state.cart.map((item) => item.productKey));
const cartServiceFee = (state) => (isSvcCart(state) ? SERVICE_FEE_UNIT : serviceFeeOf(cartServiceCount(state)));
const cartServiceFeeList = (state) => (isSvcCart(state) ? SERVICE_FEE_UNIT : serviceFeeList(cartServiceCount(state)));

/* Lo ahorrado en esta orden: lo que se deja de pagar en costo por
   servicio más los descuentos de precio de cada producto. */
function cartSavings(state) {
  const n = cartServiceCount(state);
  const onFee = isSvcCart(state) ? 0 : serviceFeeList(n) - serviceFeeOf(n);
  const onPrice = state.cart.reduce((sum, item) => {
    const product = PRODUCTS[item.productKey] || {};
    return sum + (product.was ? (product.was - product.price) * (item.qty || 1) : 0);
  }, 0);
  return onFee + onPrice + appliedPromo(state);
}

const cartSubtotal = (state) =>
  state.cart.reduce((sum, item) => sum + item.amount * (item.qty || 1), 0);

/* Cuántas cosas lleva el carrito de verdad: dos hamburguesas iguales
   son una línea pero dos productos, y el contador del resumen habla
   de lo que se lleva, no de cómo está agrupado. */
const cartCount = (state) => state.cart.reduce((n, item) => n + (item.qty || 1), 0);

/* Lo que sumaria el carrito a precio de lista. Si es mas que el
   subtotal real es que algo lleva descuento, y el resumen lo ensena
   igual que el costo por servicio: el de lista tachado delante. */
const cartSubtotalList = (state) =>
  state.cart.reduce((sum, item) => {
    const product = PRODUCTS[item.productKey] || {};
    return sum + (product.was || item.amount) * (item.qty || 1);
  }, 0);

/* El par "antes / ahora" con el que se pintan subtotal y servicio:
   mismo esquema en los dos, para que la rebaja se lea igual. */
function dealAmount(now, was) {
  return was > now + 0.001
    ? `<span class="oky-flow-fee-was">${money(was)}</span><span class="oky-flow-fee-now">${money(now)}</span>`
    : money(now);
}

/* La fila sabe si lleva tachado: con rebaja, el rótulo de la izquierda
   va en el aqua oscuro del tachado; sin rebaja, en morado OKY. Vale
   para el Summary Box del carrito y del checkout. */
const dealRowClass = (now, was) => (was > now + 0.001 ? " is-deal" : "");

/* Códigos promocionales de Guatemala. Hoy solo vive uno; el objeto
   deja sitio para más sin tocar el flujo, y el valor es lo que rebaja
   en dólares. Se comparan en minúsculas: en el campo se teclea como
   se quiera. */
const PROMO_CODES = { verano26: 10 };
const promoValue = (code) => PROMO_CODES[String(code || "").trim().toLowerCase()] || 0;

/* Lo que pide el carrito antes de cualquier descuento de pago. */
const cartGross = (state) => cartSubtotal(state) + cartServiceFee(state);

/* Lo que rebaja el código. Convive con OKY Cash, pero el saldo va
   primero: el código solo cubre lo que el saldo deja. Si entre los dos
   pasan del total, el código se aplica en parte (nunca deja el total
   en negativo). */
function appliedPromo(state) {
  if (!state.promo) return 0;
  return Math.min(promoValue(state.promo), Math.max(cartGross(state) - orderCash(state), 0));
}

/* Si al marcar OKY Cash el saldo cubre todo, el código queda en $0:
   ya no rebaja nada, así que sale de la orden y su cintillo deja de
   verse en el carrito. Si todavía cubre una parte, se queda. */
function dropUnusedPromo(state) {
  if (state.promo && state.okyCashEnabled && appliedPromo(state) <= 0) state.promo = null;
}

/* Lo que el saldo puede cubrir de la orden. Se mide contra el total
   antes del código porque OKY Cash se consume primero. */
const cashCap = (state) => Math.min(state.okyCashBalance, cartGross(state));

const cartTotal = (state) => Math.max(cartGross(state) - appliedPromo(state), 0);
const cartCashback = (state) =>
  state.cart.reduce((sum, item) => sum + item.cashback * (item.qty || 1), 0);

/* Saldo que se va a aplicar a esta orden. */
function appliedOkyCash(state) {
  if (!state.okyCashEnabled) return 0;
  return clamp(state.okyCashApplied, 0, cashCap(state));
}

/* Lo que esta orden le quita al saldo de OKY Cash y lo que acaba
   pagando la tarjeta. El carrito y el checkout enseñan el mismo
   resumen, así que sacan la cifra del mismo sitio: si cada uno la
   calculara por su cuenta, acabarían discrepando. */
function orderCash(state) {
  if (!state.okyCashEnabled) return 0;
  return Math.min(state.okyCashApplied || state.okyCashBalance, cashCap(state));
}

const orderDue = (state) => Math.max(cartTotal(state) - orderCash(state), 0);

/* Lo que se anuncia como ahorro de la orden. Lo que el carrito rebaja
   por sí solo —costo por servicio repartido, productos con descuento y
   el código promocional— más lo que el saldo quita de la cuenta:
   marcar OKY Cash también es pagar menos, y la barra de abajo tiene que
   decirlo. Las barras de "Llena el carrito" se quedan con cartSavings:
   ahí todavía no hay saldo elegido y lo que se anuncia es lo que se
   gana llenando. */
const orderSavings = (state) => cartSavings(state) + orderCash(state);

/* El cashback se gana sobre dinero real: la parte que sale del saldo de
   OKY Cash no genera más OKY Cash. Se reparte en proporción a lo que
   acaba pagando la tarjeta. */
function earnedCashback(state) {
  const total = cartTotal(state);
  if (total <= 0) return 0;
  const byCard = total - appliedOkyCash(state);
  return cartCashback(state) * (byCard / total);
}

/* ── Piezas compartidas ─────────────────────────────────── */

/* ── Webview · landing de OKY Cash (F05-FT2…FT4) ─────────
   Lo que abre la (i) de la barra de la PDP de USA: un navegador dentro
   de la app con la landing de okyapp.com/oky-cash. Carga con esqueleto
   y barra de progreso, y si no hay conexión muestra el error con
   Reintentar. La landing sigue PDP-16 de Pages 3.0 (30/10): el ciclo
   Compras → Ganas → Lo usas, el párrafo y tres datos con su ícono. */
/* El ícono del recibo (receipt light de MARS, el vector de «Recibo · icono»; se exportó de Figma): SVG porque el
   prototipo suelto solo trae los glifos de Free. */
const RECEIPT_SVG = `<svg viewBox="0 0 21 24" width="21" height="24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M16.125 11.25C16.3125 11.25 16.5 11.4375 16.5 11.625V12.375C16.5 12.6094 16.3125 12.75 16.125 12.75H4.875C4.6406 12.75 4.5 12.6094 4.5 12.375V11.625C4.5 11.4375 4.6406 11.25 4.875 11.25H16.125ZM16.125 15.75C16.3125 15.75 16.5 15.9375 16.5 16.125V16.875C16.5 17.1094 16.3125 17.25 16.125 17.25H4.875C4.6406 17.25 4.5 17.1094 4.5 16.875V16.125C4.5 15.9375 4.6406 15.75 4.875 15.75H16.125ZM19.5938 0C20.2969 0 21 0.60938 20.9531 1.40625V22.6406C20.9531 23.4375 20.2969 24 19.5938 24C19.3125 24 19.0312 23.9531 18.75 23.7656L16.7344 22.2656L14.9062 23.5781C14.5312 23.8594 14.0625 24 13.5938 24C13.125 24 12.7031 23.8594 12.2812 23.5781L10.5 22.2656L8.6719 23.5781C8.2969 23.8594 7.8281 24 7.3594 24C6.8906 24 6.4219 23.8594 6.0469 23.5781L4.21875 22.2656L2.20312 23.7656C1.92188 23.9531 1.64062 24 1.35938 24C0.65625 24 0 23.4375 0 22.6406V1.40625C0 0.60938 0.65625 0.04688 1.35938 0C1.64062 0 1.92188 0.09375 2.20312 0.28125L4.21875 1.73438L6.0469 0.46875C6.4219 0.1875 6.8906 0.0468798 7.3594 0.0468798C7.8281 0.0468798 8.2969 0.1875 8.6719 0.46875L10.5 1.73438L12.2812 0.46875C12.7031 0.1875 13.125 0.0468798 13.5938 0.0468798C14.0625 0.0468798 14.5312 0.1875 14.9062 0.46875L16.7344 1.73438L18.75 0.28125C19.0312 0.09375 19.3125 0 19.5938 0ZM19.5 22.4062V1.64062L17.625 2.95312L16.7344 3.60938L15.8438 2.95312L14.0625 1.6875C13.9219 1.59375 13.7812 1.54688 13.5938 1.54688C13.4531 1.54688 13.3125 1.59375 13.1719 1.6875L11.3438 2.95312L10.5 3.60938L9.6094 2.95312L7.7812 1.6875C7.6406 1.59375 7.5 1.54688 7.3594 1.54688C7.2188 1.54688 7.0312 1.59375 6.9375 1.6875L5.1094 2.95312L4.21875 3.60938L3.375 2.95312L1.5 1.64062V22.4531L3.375 21.0469L4.21875 20.4375L5.1094 21.0469L6.8906 22.3594C7.0312 22.4531 7.1719 22.5 7.3594 22.5C7.5 22.5 7.6406 22.4531 7.7812 22.3594L9.6094 21.0469L10.5 20.4375L11.3438 21.0469L13.1719 22.3594C13.3125 22.4531 13.4531 22.5 13.5938 22.5C13.7812 22.5 13.9219 22.4531 14.0625 22.3594L15.8438 21.0469L16.7344 20.4375L17.625 21.0469L19.5 22.4062ZM16.125 6.75C16.3125 6.75 16.5 6.9375 16.5 7.125V7.875C16.5 8.1094 16.3125 8.25 16.125 8.25H4.875C4.6406 8.25 4.5 8.1094 4.5 7.875V7.125C4.5 6.9375 4.6406 6.75 4.875 6.75H16.125Z"/></svg>`;

/* El ícono del detalle de la compra (rectangle-list, peso light): en la
   poscompra fallida, donde no hay recibo, abre el detalle. Vector igual
   al de MARS («Detalle · icono»), con el trazo de 1.5 del receipt light. */
const DETAIL_SVG = `<svg viewBox="0 0 24 21" width="24" height="21" fill="none" aria-hidden="true" focusable="false"><rect x="0.75" y="0.75" width="22.5" height="19.5" rx="2.25" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="6.5" r="1.125" fill="currentColor"/><circle cx="6" cy="10.5" r="1.125" fill="currentColor"/><circle cx="6" cy="14.5" r="1.125" fill="currentColor"/><path d="M9.75 6.5H18.75M9.75 10.5H18.75M9.75 14.5H18.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

/* «18 / NOV / 2026 - 14:55hrs (CST)», como el recibo de 7600. */
function receiptStamp(at) {
  const d = new Date(at);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${String(d.getDate()).padStart(2, "0")} / ${MONTHS_SHORT[d.getMonth()]} / ${d.getFullYear()} - ${hh}:${mm}hrs (CST)`;
}

/* ── Recibo de un pago de servicios (webview) ─────────────
   Sigue el recibo de 7600 (102195:139643) con los datos de servicios:
   cada recibo con su cuenta, correlativo y número de transacción, el
   costo por servicio y lo cobrado. Es una página ficticia de
   okyapp.com: la factura real vivirá en una URL externa. */
/* El recibo de una orden del Historial: la factura y su webview leen
   esa orden (sus ítems y su recibo) en lugar de la última pagada. */
function orderView(state) {
  const o = state.histOrder != null ? state.orders.find((x) => x.num === state.histOrder) : null;
  return o && o.receipt ? { ...state, lastOrder: o.items, lastReceipt: o.receipt } : state;
}

function invoiceBody(state) {
  state = orderView(state);
  const r = state.lastReceipt;
  /* La factura lista todo lo de la orden, separado por tipo: los pagos
     de servicios (EEGSA, EMPAGUA) y los vales y productos — también los
     que se sumaron en el cross-selling (Double Dash). Lo que falló va
     aparte y no se cobra. */
  const all = state.lastOrder.filter((p) => p.corr);
  const rows = all.filter((p) => !p.failed);
  const notDone = all.filter((p) => p.failed);
  /* Vales y productos: la orden guarda una línea por unidad; aquí se
     juntan por producto y monto («2 × Cajita Feliz»). */
  const groupGoods = (list) => {
    const out = [];
    list.forEach((p) => {
      const k = `${p.productKey}|${p.quetzales != null ? p.quetzales : p.amount}`;
      const g = out.find((x) => x.k === k);
      if (g) g.units += 1;
      else out.push({ k, p, units: 1 });
    });
    return out;
  };
  const goods = groupGoods(state.lastOrder.filter((p) => !p.corr && !p.failed));
  const valesFailed = groupGoods(state.lastOrder.filter((p) => !p.corr && p.failed));
  const goodsUnits = goods.reduce((n, g) => n + g.units, 0);
  /* Lo cobrado es solo lo procesado; lo que falló se autorizó y se
     libera (el aviso de «Cargo temporal autorizado»). */
  const svcProcessed = rows.reduce((sum, p) => sum + p.amount, 0);
  const goodsProcessed = goods.reduce((sum, g) => sum + g.p.amount * g.units, 0);
  const processed = svcProcessed + goodsProcessed;
  const charged = Math.max(processed + r.fee - r.used, 0);
  const acc = (corr) => state.svc.accounts[corr] || {};
  const line = (k, v, cls = "") => `<div class="oky-invoice-row${cls}"><span>${k}</span><span>${v}</span></div>`;
  /* «EEGSA · Electricidad de Aracely» / «EMPAGUA · Agua de Daniel Paz». */
  const svcName = (p) => {
    const prod = PRODUCTS[p.productKey] || PRODUCTS.eegsa;
    return `${prod.label} · ${escapeHtml(acc(p.corr).alias || prod.cardTitle)}`;
  };
  const svcIdLabel = (p) => (p.productKey === "empagua" ? "Cuenta" : "Correlativo");
  /* La columna de la derecha va siempre en dólares (lo cobrado), para
     que sume hacia abajo. Los quetzales —el monto del recibo o del vale—
     van en el nombre, a la izquierda. */
  const goodName = (g) => {
    const prod = PRODUCTS[g.p.productKey] || {};
    return prod.quetzal
      ? `${escapeHtml(prod.label || "")} · OKY Vale ${quetzalOf(g.p.quetzales * g.units)}`
      : prod.food || !prod.cardTitle || prod.cardTitle === prod.label
        ? escapeHtml(prod.cartTitle || prod.label || "")
        : /* Una recarga dice qué es: «Claro · Recargas Tiempo Aire». */
          `${escapeHtml(prod.label || "")} · ${escapeHtml(prod.cardTitle)}`;
  };
  const goodValue = (g) => money(g.p.amount * g.units);
  const qtyOf = (g) => (g.units > 1 ? `${g.units} × ` : "");
  return `
    <article class="oky-invoice">
      <header class="oky-invoice-head">
        <img src="logo-oky-white.svg" alt="OKY" />
        <p>Yes, <span>tú puedes.</span></p>
      </header>
      <div class="oky-invoice-paper">
        <p class="oky-invoice-tag">Hecho por latinos para latinos</p>
        <div class="oky-invoice-block">
          ${line("Fecha", receiptStamp(r.at))}
          ${line("Orden", `#${r.order}`)}
        </div>
        <div class="oky-invoice-block">
          ${line("Remitente", "Mi número")}
          ${line("Teléfono", USA_RECIPIENT.phone)}
          ${line("Método de pago", escapeHtml(r.card))}
        </div>
        ${
          notDone.length || valesFailed.length
            ? `<div class="oky-invoice-hold" role="note">
          <i class="fa-solid fa-building-columns" aria-hidden="true"></i>
          <div>
            <p><strong>Cargo temporal autorizado: ${money(r.paid)}</strong></p>
            <p>Este cargo puede mostrarse en tu estado de cuenta y se ajustará automáticamente.</p>
          </div>
        </div>`
            : ""
        }
        ${
          rows.length
            ? `<div class="oky-invoice-block">
          <p class="oky-invoice-section">Pagos de servicios procesados:</p>
          ${rows
            .map(
              (p, i) => `
          <div class="oky-invoice-item">
            ${line(`${svcName(p)} · ${quetzalOf(p.quetzales)}`, money(p.amount))}
            <p class="oky-invoice-note">${svcIdLabel(p)} #${p.corr}</p>
            <p class="oky-invoice-note">Quien recibe: ${escapeHtml(p.to || acc(p.corr).contact || r.recipient)}</p>
            <p class="oky-invoice-note">No. de transacción ${r.tx}${i}</p>
          </div>`,
            )
            .join("")}
        </div>`
            : ""
        }
        ${
          goods.length
            ? `<div class="oky-invoice-block">
          <p class="oky-invoice-section">Vales y productos procesados:</p>
          ${goods
            .map(
              (g, i) => `
          <div class="oky-invoice-item">
            ${line(`${qtyOf(g)}${goodName(g)}`, goodValue(g))}
            <p class="oky-invoice-note">Quien recibe: ${escapeHtml(g.p.to || r.recipient)}</p>
            <p class="oky-invoice-note">No. de transacción ${r.tx}${rows.length + i}</p>
          </div>`,
            )
            .join("")}
        </div>`
            : ""
        }
        ${
          notDone.length
            ? `<div class="oky-invoice-block is-failed">
          <p class="oky-invoice-section">Pagos de servicios NO procesados:</p>
          ${notDone
            .map(
              (p) => `
          <div class="oky-invoice-item">
            ${line(`${svcName(p)} · ${quetzalOf(p.quetzales)}`, money(p.amount))}
            <p class="oky-invoice-note">${svcIdLabel(p)} #${p.corr}</p>
            <span class="oky-invoice-chip">Pago fallido - No cobrado</span>
          </div>`,
            )
            .join("")}
        </div>`
            : ""
        }
        ${
          valesFailed.length
            ? `<div class="oky-invoice-block is-failed">
          <p class="oky-invoice-section">Vales y productos NO procesados:</p>
          ${valesFailed
            .map(
              (g) => `
          <div class="oky-invoice-item">
            ${line(`${qtyOf(g)}${goodName(g)}`, goodValue(g))}
            <span class="oky-invoice-chip">Pago fallido - No cobrado</span>
          </div>`,
            )
            .join("")}
        </div>`
            : ""
        }
        <div class="oky-invoice-block">
          <p class="oky-invoice-section">Resumen:</p>
          ${rows.length ? line(`${rows.length} ${rows.length === 1 ? "Pago de servicio procesado" : "Pagos de servicio procesados"}:`, money(svcProcessed)) : ""}
          ${goodsUnits ? line(`${goodsUnits} ${goodsUnits === 1 ? "Vale o producto procesado" : "Vales y productos procesados"}:`, money(goodsProcessed)) : ""}
          ${line("Costo por servicio:", money(r.fee))}
          ${r.used > 0 ? line("OKY Cash:", `-${money(r.used)}`, " is-cash") : ""}
          ${line("TOTAL FINAL COBRADO:", money(charged), " is-total")}
          ${/* Sin quetzales en una compra de USA, no hay tipo de cambio. */ orderMarketOf(state) === "US" ? "" : `<p class="oky-invoice-note">Tipo de cambio: Q ${GUA_RATE.toFixed(2)}</p>`}
        </div>
        <footer class="oky-invoice-foot">
          <p class="oky-invoice-thanks">Agradecemos tu confianza</p>
          <img src="logo-oky.svg" alt="OKY" />
          <p>www.okyapp.com</p>
          <p>soporte@okyapp.com</p>
          <p><strong>Consultas: 1 (888) 423 0471</strong></p>
        </footer>
      </div>
      <button class="btn btn-primary btn-large oky-invoice-back" data-action="close-webview" type="button">Volver</button>
    </article>
  `;
}

function webviewSheet(state) {
  const { phase, fresh } = state.webview;
  const invoice = state.webview.kind === "invoice";
  const body =
    phase === "loading"
      ? `<div class="oky-webview-skeleton" aria-hidden="true">
          <span class="is-hero"></span>
          <span class="is-line" style="width:73%"></span>
          <span class="is-line" style="width:92%"></span>
          <span class="is-line" style="width:86%"></span>
          <span class="is-line" style="width:61%"></span>
          <span class="is-block"></span>
          <span class="is-block is-cta"></span>
        </div>`
      : phase === "error"
        ? `<div class="oky-webview-error" role="alert">
            <span class="oky-webview-error-art"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i></span>
            <h2>No pudimos cargar la página</h2>
            <p>Revisa tu conexión e inténtalo de nuevo. Tu saldo y tus vales no cambian.</p>
            <button class="btn btn-primary btn-large" data-action="reload-webview" type="button">Reintentar</button>
            <button class="btn btn-outlined btn-large" data-action="close-webview" type="button">${invoice ? "Volver" : "Volver a OKY Cash"}</button>
          </div>`
        : invoice
          ? invoiceBody(state)
          : `<article class="oky-webview-landing">
            <img class="oky-webview-cycle" src="oky-cash-landing-ciclo.png"
              alt="Compras gift cards para USA y Canadá, ganas OKY Cash y ahorras en tu próxima compra" />
            <p class="oky-webview-intro"><strong class="is-cash">OKY Cash</strong> es el saldo a favor que ganas al comprar gift cards de <strong>USA</strong> en <strong>OKY</strong>.</p>
            <ul class="oky-webview-facts">
              <li><span class="oky-webview-fact-icon"><i class="fa-solid fa-globe" aria-hidden="true"></i></span>
                <div><strong>Úsalo en tu próxima compra</strong><p>Aplica para todos los países.</p></div></li>
              <li><span class="oky-webview-fact-icon"><i class="fa-solid fa-clock" aria-hidden="true"></i></span>
                <div><strong>Vence en 180 días</strong><p>Cada compra nueva en <b>USA</b> o <b>Canadá</b> reinicia el plazo.</p></div></li>
              <li><span class="oky-webview-fact-icon"><i class="fa-solid fa-layer-group" aria-hidden="true"></i></span>
                <div><strong>Se reparte entre tus gift cards</strong><p>Si compras más de una, tu <b class="is-cash">OKY Cash</b> se distribuye por igual entre todas.</p></div></li>
              <li class="is-terms"><span class="oky-webview-fact-icon"><i class="fa-solid fa-file-lines" aria-hidden="true"></i></span>
                <div><strong>Términos y Condiciones</strong></div></li>
            </ul>
          </article>`;
  return `
    <div class="oky-webview${fresh ? " is-fresh" : ""}${invoice ? " is-invoice" : ""}" role="dialog" aria-modal="true"
      aria-label="${invoice ? "Recibo · okyapp.com" : "OKY Cash · okyapp.com"}">
      ${statusBar()}
      <header class="oky-webview-bar">
        <button class="oky-webview-icon" data-action="close-webview" type="button" aria-label="Cerrar">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <div class="oky-webview-title">
          <strong>${invoice ? "Recibo" : "OKY Cash"}</strong>
          <span><i class="fa-solid fa-lock" aria-hidden="true"></i>${invoice ? `okyapp.com/recibo/${orderView(state).lastReceipt.order}` : "okyapp.com/oky-cash"}</span>
        </div>
        ${
          /* En la factura, compartir (el mismo ícono de compartir del vale)
             en vez de recargar: lo que se hace con una factura es mandarla. */
          invoice
            ? `<button class="oky-webview-icon oky-webview-share" data-action="share-invoice" type="button" aria-label="Compartir el recibo"${
                phase === "ready" ? "" : " disabled"
              }>${SHARE_ICON}</button>`
            : `<button class="oky-webview-icon" data-action="reload-webview" type="button" aria-label="Recargar">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
        </button>`
        }
        ${phase === "loading" ? `<span class="oky-webview-progress" aria-hidden="true"></span>` : ""}
      </header>
      <div class="oky-webview-body">${body}</div>
    </div>
  `;
}

function statusBar() {
  return `
    <div class="status-bar">
      <div>9:41</div>
      <div style="display:flex;gap:8px">
        <i class="fa-solid fa-signal" aria-hidden="true"></i>
        <i class="fa-solid fa-wifi" aria-hidden="true"></i>
        <i class="fa-solid fa-battery-full" aria-hidden="true"></i>
      </div>
    </div>
  `;
}

/* Píldora de saldo de OKY Cash, en las dos homes. Sin saldo no sale:
   un "$0.00" no invita a nada y ocupa el sitio de lo que sí se puede
   comprar. Vuelve sola en cuanto la primera compra deje algo. */
function cashStrip(state) {
  /* /apple: sin tira de saldo ni nada en su lugar. */
  if (APPLE_ROUTE) return "";
  if (!(state.okyCashBalance > 0)) return "";
  return `
    <button class="oky-flow-cash-strip" data-action="nav:okycash" type="button">
      <img src="oky-cash-coin.png" alt="" />
      <span class="oky-flow-cash-strip-copy">
        <span class="oky-flow-cash-strip-amount"><span>$</span><strong>${state.okyCashBalance.toFixed(2)}</strong></span>
        <span class="oky-flow-cash-strip-label">OKY Cash</span>
      </span>
      <span class="btn btn-primary btn-small" style="pointer-events:none">Explora</span>
    </button>
  `;
}

/* La pastilla flotante de saldo. En Mi wallet está siempre; en las dos
   homes y en las category pages entra al empezar a bajar, ocupando el
   sitio que dejan el back-to-top y Clarita —lo que se va con el primer
   scroll—. La idea es la isla dinámica: arriba la información vive
   grande y suelta; al desplazarse se recoge en una pieza chica que no
   se va nunca.

   Qué dice depende de dónde estés, porque lo que importa no es lo
   mismo en cada tienda. */
function cashDockText(state, { ahorro = false } = {}) {
  /* Guatemala habla de ahorro: ahí OKY Cash no se gana, se gasta, y lo
     que mueve es cuánto llevas descontado. Sin nada en el carrito
     manda el saldo, y sin saldo el tope del costo de servicio, que es
     la razón para seguir agregando. */
  if (ahorro && state.country === "gua") {
    const guardado = cartSavings(state);
    if (guardado > 0) return `Vas ahorrando ${money(guardado)}`;
    if (state.okyCashBalance > 0) return `${money(state.okyCashBalance)} en OKY Cash`;
    /* Sin ahorro ni saldo no se dice nada: "Fee $2.99 si agregas +"
       apuntaba a OKY Cash sin tener que ver con él y confundía en la
       prueba. La pastilla no sale hasta que haya algo que contar. */
    return "";
  }
  /* Y en USA, los tres estados de siempre: lo que acabas de ganar, lo
     que tienes, o una puerta. */
  if (state.cashUnseen && state.lastEarned > 0) return `+${money(state.lastEarned)} en OKY Cash`;
  if (state.okyCashBalance > 0) return `${money(state.okyCashBalance)} en OKY Cash`;
  return "OKY Cash, explora";
}

function cashDock(state, opts = {}) {
  /* /apple: sin pastilla flotante. */
  if (APPLE_ROUTE) return "";
  const text = cashDockText(state, opts);
  if (!text) return "";
  /* Nace escondida en las pantallas que la revelan al scrollear: si
     entrara ya puesta, el primer vistazo tendría la pieza chica y la
     grande a la vez. */
  return `
    <div class="oky-flow-cashdock${opts.hidden ? " is-hidden" : ""}">
      <button class="oky-flow-purchase-badge is-cash is-wallet${text.startsWith("Vas ahorrando") ? " is-ahorro" : ""}" data-action="nav:okycash" type="button">
        <span>${text}</span>
      </button>
    </div>
  `;
}

/* Cuál de los dos puntos del header late. Late el que trae la novedad
   más reciente; si el otro también tiene punto, se queda encendido pero
   quieto. Con uno solo encendido no hay competencia y late ese. */
function beaconOf(state) {
  const cart = state.cart.length > 0;
  const wallet = hasNewVouchers(state);
  if (cart && wallet) return state.beacon === "wallet" ? "wallet" : "cart";
  if (cart) return "cart";
  if (wallet) return "wallet";
  return null;
}

/* Un solo botón de atrás para todas las pantallas. Por defecto
   deshace el historial; el PDP lo apunta directo al home. */
function backButton(action = "back") {
  return `
    <button class="oky-flow-header-icon" data-action="${action}" type="button" aria-label="Atrás">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
    </button>
  `;
}

function titledHeader(title, { trailing = "", trailingAction = "", trailingHtml = "" } = {}) {
  /* El icono de la derecha es decorativo salvo que se le pase una
     acción; entonces pasa a ser botón (el carrito de la PLP). */
  const attrs = trailingAction
    ? `class="oky-flow-header-icon" data-action="${trailingAction}" role="button" tabindex="0"`
    : `class="oky-flow-header-icon" aria-hidden="true"`;
  return `
    <header class="oky-flow-header">
      ${backButton()}
      <h1 class="oky-flow-title">${title}</h1>
      ${trailingHtml || `<span ${attrs}>${trailing ? `<i class="${trailing}"></i>` : ""}</span>`}
    </header>
  `;
}

/* Acceso directo al Historial en la esquina de Mis compras y Mi
   billetera: el mismo reloj del ítem del Menú. */
const HIST_HEADER_BTN = `<button class="oky-flow-header-icon oky-flow-header-share" data-action="menu:historial"
  type="button" aria-label="Ver historial"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i></button>`;

/* Header del PDP/Checkout: atrás + carrito con su contador. */
function productHeader(state, { backAction = "back", title = "", small = false, cart = true, bell = false } = {}) {
  const count = state.cart.length;
  return `
    <header class="oky-flow-header">
      ${backButton(backAction)}
      <span class="oky-flow-title${small ? " is-small" : ""}"${title ? "" : ' aria-hidden="true"'}>${title}</span>
      ${cart ? "" : bell ? svcBell(state) : `<span class="oky-flow-header-icon" aria-hidden="true"></span>`}
      ${cart ? `<button class="header-icon header-icon-bitmap header-icon-bitmap-cart" data-action="open-cart"
        type="button" aria-label="Carrito">
        <img class="header-icon-bitmap-image header-icon-bitmap-cart-image" src="Cart-3d-icon.png" alt="" />
        ${count ? `<span class="header-icon-indicator-dot${beaconOf(state) === "cart" ? " is-pulsing" : ""}"></span>` : ""}
      </button>` : ""}
    </header>
  `;
}

/* Navbar: fija abajo en todas las pantallas. Solo Home y el coin
   de OKY Cash navegan; el resto queda atenuado. */
function navbar(active, state = {}) {
  /* /apple: donde iba la moneda van las bolsas de Mis compras. */
  if (APPLE_ROUTE && state.screen === "wallet") active = "miscompras";
  const item = (key, label, icon, action) => `
    <div class="nav-item ${key === active ? "active" : ""} ${action ? "" : "is-dim"}"
      ${action ? `data-action="${action}" role="button" tabindex="0"` : ""}>
      ${
        /* El item activo va en Solid y el resto en Light; OKY Cash es
           siempre la moneda, que es una imagen. */
        key === "miscompras"
          ? `<span class="oky-flow-coin-3d"><img class="oky-flow-coin" src="${WALLET_ICON}" alt="" /></span>`
          : key === "okycash"
          ? `<span class="oky-flow-coin-3d is-lottie">
              <img class="oky-flow-coin" src="oky-cash-coin.png" alt="" />
              ${
                /* La moneda es siempre el Lottie de diseño. Con cashback
                   nuevo gira en bucle (giro + pausa, como el Dock de la
                   Mac); sin él se queda quieta en el cuadro 0, que es la
                   misma pose de perfil con la que arranca el giro: así
                   no salta al empezar. La imagen de debajo solo se ve
                   hasta que el player está puesto. */ ""
              }
              <span class="oky-flow-coin-flip" data-role="coin-flip" data-play="${state.cashUnseen ? "1" : "0"}" aria-hidden="true"></span>
            </span>`
          : `<i class="fa-${key === active ? "solid" : "light"} fa-${icon}${
              /* Font Awesome Free no trae la casita en contorno —es
                 exclusiva de Pro— y caía a la sólida: el Home se veía
                 relleno aun sin estar activo. Se dibuja el contorno
                 del propio glifo, que es lo que haría la cara Light. */
              key === "home" && key !== active ? " oky-flow-nav-hollow" : ""
            }" style="font-size:20px" aria-hidden="true"></i>`
      }
      <span class="nav-label">${label}</span>
    </div>
  `;

  return `
    <nav class="oky-flow-navbar">
      <div class="bottom-nav">
        ${item("home", "Home", "house", "nav:country-home")}
        ${item("notif", "Notificaciones", "bell", null)}
        ${APPLE_ROUTE ? item("miscompras", "Mis compras", null, "nav:wallet") : item("okycash", "OKY Cash", null, "nav:okycash")}
        ${item("ayuda", "Ayuda", "messages", null)}
        ${item("menu", "Menú", "bars", "open-menu")}
      </div>
    </nav>
  `;
}

/* ── Menú (la hamburguesa de la navbar) ──────────────────
   El mismo menú de la app: morado a pantalla casi completa, la X y la
   campana con su contador arriba, y debajo la lista con icono, nombre
   y chevron. Los destinos no existen en el prototipo, así que las
   filas están ahí para reconocer el sitio, no para entrar: solo la X
   cierra. */
const MENU_ITEMS = [
  /* Las dos que llevan a algún sitio van arriba: el wallet es a donde
     se viene a ver lo comprado, y los métodos de pago son pantalla
     propia desde que se pueden mirar sin estar pagando. */
  /* En /timer el wallet se llama Mis compras y lleva bolsas, como su
     icono del header; en Free la bolsa solo existe en sólido. */
  V3_ROUTE
    ? { label: "Mis compras", icon: "bag-shopping", style: "solid", action: "menu:wallet" }
    : { label: "Mi Wallet", icon: "wallet", action: "menu:wallet" },
  /* La moneda va en sólido: Font Awesome Free no la trae en contorno y
     en Light caía a otro glifo. */
  { label: "OKY Cash", icon: "coins", style: "solid", action: "nav:okycash" },
  /* La sección se llama Mi billetera (sus pestañas: OKY Cash y Métodos
     de pago); el menú la nombra igual. */
  { label: "Mi billetera", icon: "wallet", action: "menu:methods" },
  /* Menú › Recordatorios (7500 · 99105:14317). */
  { label: "Recordatorios", icon: "calendar-check", action: "menu:reminders" },
  { label: "Notificaciones", icon: "bell" },
  /* Menú › Historial (9082:102253): cada orden pagada, por pestaña. */
  { label: "Historial", icon: "clock-rotate-left", action: "menu:historial" },
  /* OKY shops: apunta al Explora de antes (puntos de canje). Esa pantalla
     no está en este prototipo. */
  { label: "OKY shops", icon: "map" },
  { label: "Contactos", icon: "address-book", action: "open-contacts" },
  { label: "Perfil", icon: "user" },
  { label: "Ayuda", icon: "circle-question" },
  { label: "Términos y Condiciones", icon: "file-lines" },
  { label: "Salir", icon: "right-from-bracket" },
];

function menuSheet() {
  const row = (it) => `
    <div class="oky-flow-menu-row${it.action ? " is-live" : ""}"
      ${it.action ? `data-action="${it.action}" role="button" tabindex="0"` : ""}>
      <i class="fa-${it.style || "regular"} fa-${it.icon} oky-flow-menu-icon" aria-hidden="true"></i>
      <span class="oky-flow-menu-label">${it.label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-menu-go" aria-hidden="true"></i>
    </div>
  `;

  return `
    <div class="oky-flow-menu" role="dialog" aria-modal="true" aria-label="Menú">
      <header class="oky-flow-menu-head">
        <button class="oky-flow-menu-close" data-action="close-menu" type="button" aria-label="Cerrar el menú">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <span class="oky-flow-menu-bell" aria-hidden="true">
          <i class="fa-regular fa-bell"></i>
        </span>
      </header>
      <div class="oky-flow-menu-list">
        ${/* /apple: ni OKY Cash ni Recordatorios, que es de los pagos de
             servicios de Guatemala. */ ""}
        ${MENU_ITEMS.filter((it) => !APPLE_ROUTE || !["nav:okycash", "menu:reminders"].includes(it.action)).map(row).join("")}
      </div>
    </div>
  `;
}

/* `ending` pinta el aviso de promo vencida: la barra se pone en rojo y
   lo dice, y al momento vuelve a su color de siempre. */
function savingBar(cashback, tier, copy, { ending = false, settled = false, timer = null, info = false } = {}) {
  if (ending) {
    return `
      <div class="oky-flow-savingbar">
        <div class="saving-bar is-oky-cash is-ending">
          <div class="saving-bar-copy">
            <span><i class="fa-solid fa-hourglass-end" aria-hidden="true"></i>&nbsp;Promo terminada</span>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="oky-flow-savingbar">
      <div class="saving-bar is-oky-cash ${tier.bar} ${settled ? "is-settled" : ""}">
        ${
          /* La (i) va enfrente del reloj, en la esquina contraria, y
             toma el color del tier igual que el texto. Abre la landing
             de OKY Cash en un webview, sin salir de la PDP. */
          info
            ? `<button class="saving-bar-info" data-action="open-webview" type="button" aria-label="Qué es OKY Cash">
                <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
              </button>`
            : ""
        }
        ${
          timer
            ? `<span class="saving-bar-timer">
                <i class="fa-solid fa-clock" aria-hidden="true"></i>
                <span data-role="promo-countdown" data-format="short">${timer}</span>
              </span>`
            : ""
        }
        <div class="saving-bar-copy"><span>${copy(money(cashback))}</span></div>
      </div>
    </div>
  `;
}

/* Las cuatro paradas del recorrido de bienvenida a USA. Cada una
   apunta a algo que ya está en pantalla; el texto dice para qué sirve,
   no qué es. */
/* Dos paradas y numeradas: el recorrido ya no lo abre un punto suelto
   sino Clarita, así que aquí solo queda contar la historia —dónde
   aparece lo que compras y dónde ver lo que ganas. */
const TOUR_STEPS = [
  { target: ".header-icon-bitmap-wallet-wrap", title: "Mis Compras", label: "Encuentra tus Gift Cards comprados" },
  { target: ".oky-flow-navbar [data-action='nav:okycash']", title: "OKY Cash", label: "Encuentra tu OKY Cash ganado" },
];

/* El recorrido de la gift card de USA: lo abre Clarita desde la propia
   card y enseña en qué orden se usa lo que hay ahí. Cada variante tiene
   el suyo porque cada una se canjea distinto —una se pega en una URL y
   la otra se muestra en caja con su PIN—, y señalar algo que esa card
   no tiene sería mandar a buscar lo que no está.

   Solo se señala lo que se puede tocar: "Mostrar al cajero" es una
   etiqueta, no un enlace, y pararse ahí prometía una pantalla que no
   existe. */
const VOUCHER_TOURS = {
  /* Un vale de marca se canjea en el local: primero cómo, después qué
     enseñar y al final el código que te van a pedir. */
  vale: [
    { target: ".middle-card-footer-end", label: "Mira cómo se canjea" },
    { target: ".prime-card-bottom-line", nth: 0, label: "Y dicta este código" },
  ],
  /* La recarga ya se aplicó: no hay nada que canjear, hay que enseñar
     cuánto se fue y a qué número. */
  tigo: [
    { target: ".middle-card-amount", label: "Esto fue lo que recargaste" },
    { target: ".prime-card-bottom-line", nth: 0, label: "Y este es el número que lo recibió" },
  ],
  /* Un servicio pagado tampoco se canjea: lo que queda son los dos
     números con los que se reclama si algo sale mal. */
  servicio: [
    { target: ".middle-card-amount", label: "Tu pago ya está aplicado" },
    { target: ".middle-card-footer-single", label: "Este es el número de la orden" },
    { target: ".prime-card-bottom-line", nth: 0, label: "Y este el ID que pide la boleta" },
  ],
  url: [
    { target: ".middle-card-footer-single", label: "Mira cómo funciona" },
    { target: ".prime-card-bottom-line", nth: 0, label: "Copia el código" },
    { target: ".prime-card-bottom-line.is-action", label: "Pégalo aquí" },
  ],
  pin: [
    { target: ".middle-card-footer-single", label: "Mira cómo funciona" },
    { target: ".prime-card-bottom-line", nth: 0, label: "Copia el código" },
    { target: ".prime-card-bottom-line", nth: 1, label: "Y el PIN, si te lo piden" },
  ],
};

/* La guía de canje de Apple (AGC-11 y AGC-12 de la presentación para
   InComm): sin flecha, con el texto encima de lo que señala. */
const APPLE_TOUR = [
  { target: ".middle-card-molecule .middle-card-footer", label: "Mira cómo funciona", above: true, center: true },
  { target: ".prime-card-bottom-line.is-action", label: "Presiona aquí", above: true },
];

const TOUR_DECKS = { home: TOUR_STEPS, ...VOUCHER_TOURS, apple: APPLE_TOUR };

function tourStepsOf(state) {
  return TOUR_DECKS[state.tourDeck] || TOUR_STEPS;
}

/* Cerrado el recorrido, la home sube al inicio y ahí se celebra: la
   bandera entra cuando ya se ve la portada, no sobre media página. */
/* La vuelta al inicio se anima a mano. El scroll suave del navegador
   no sirve aquí: pedido en el mismo cuadro en el que se restaura la
   posición sale de golpe, y diferido tardaba más de un segundo en
   recorrer 475px. Con duración propia la subida se ve igual en
   escritorio y en móvil, y la cuenta atrás puede encadenarse a su
   final exacto en vez de a un número adivinado. */
const TOUR_SCROLL_MS = 420;
/* El silencio entre que la home se posa arriba y entra el "3". */
const TOUR_FINISH_BEAT_MS = 380;
/* Lo que se queda "¿Estás listo?" después de llegar arriba. */
const TOUR_READY_MS = 900;
/* Cada número de la cuenta atrás dura lo que su animación, así que el
   siguiente entra justo cuando el anterior acaba de irse. */
const TOUR_COUNT_MS = 520;
const TOUR_COUNT_LIGHTS = { 3: "is-red", 2: "is-amber", 1: "is-green" };
const TOUR_FLAG_MS = 1600;
/* Lo que se queda «Compra y gana» con la moneda girando (/timer). */
const TOUR_COIN_MS = 2400;
/* Lo que dura el estallido del final. Es un golpe, no una lluvia. */
const TOUR_CONFETTI_MS = 1200;

/* Lluvia de banderas al cambiar de marketplace: un guiño corto, que se
   quita solo. Sale cada vez que se cambia de país desde la pestaña, con
   la bandera del país al que se llega —las de USA o las de Guatemala—.
   Los demás países del folder son de mentira y no tienen la suya. */
/* En /miscompras la lluvia es el dotLottie de diseño (90 cuadros a
   30 fps): se deja terminar entera. */
const FLAG_WALL_MS = V3_ROUTE ? 3000 : 2100;

function flagIntro(code = "US") {
  /* En /miscompras las banderas son la animación de Lottie del folder
     (una escena por país). El player se monta después de dibujar. */
  if (V3_ROUTE) {
    return `<div class="oky-flow-flagrise is-lottie" data-role="flag-lottie" data-code="${code}" aria-hidden="true"></div>`;
  }
  /* El "Inferno" del botón de fuego de DuckDuckGo: no son partículas
     sueltas cruzando la pantalla, es una pared que cae desde el borde
     de arriba, se traga la vista y se va por abajo. Aquí la pared es de
     banderas: muchas, grandes, encimadas y a distinto ritmo. */
  const rnd = (seed) => {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const COUNT = 64;
  const flags = Array.from({ length: COUNT }, (_, i) => {
    /* Repartidas por columnas con jitter: cubren todo el ancho sin
       dejar huecos ni alinearse como una reja. */
    const left = (i / COUNT) * 108 - 4 + (rnd(i + 1) - 0.5) * 12;
    const size = 36 + rnd(i + 31) * 76;
    const delay = rnd(i + 61) * 432;
    const dur = 1035 + rnd(i + 91) * 630;
    const drift = (rnd(i + 121) - 0.5) * 140;
    const spin = (rnd(i + 151) - 0.5) * 60;
    const start = rnd(i + 181) * 90;
    return `<span class="oky-flow-flagrise-item" style="left:${left.toFixed(
      2,
    )}%;width:${size.toFixed(0)}px;top:${-90 - start.toFixed(0)}px;animation-delay:${delay.toFixed(
      0,
    )}ms;animation-duration:${dur.toFixed(0)}ms;--drift:${drift.toFixed(0)}px;--spin:${spin.toFixed(
      0,
    )}deg">${renderFlag({ code, size: "Large" })}</span>`;
  }).join("");
  return `<div class="oky-flow-flagrise" aria-hidden="true">${flags}</div>`;
}

/* Recorrido guiado: el fondo se atenúa con cuatro paneles que dejan un
   hueco sobre lo que se está señalando —así el elemento se ve tal cual,
   sin recortes ni copias— y el globo cuenta para qué sirve. */
function tourOverlay(state) {
  const step = tourStepsOf(state)[state.tourStep];
  if (!step) return "";

  /* El hueco deja ver lo que se señala —el elemento es el de verdad, no
     una copia— y encima solo van la flecha y la línea. Se toca donde
     sea para pasar. */
  return `
    <div class="oky-flow-tour${step.above ? " is-guide" : ""}${step.center ? " is-centered" : ""}" data-action="tour-next" role="dialog" aria-modal="true" aria-label="${step.title ? `${step.title}: ` : ""}${step.label}">
      <span class="oky-flow-tour-hole" aria-hidden="true"></span>
      <div class="oky-flow-tour-call">
        <i class="fa-solid fa-arrow-up oky-flow-tour-arrow" aria-hidden="true"></i>
        <div class="oky-flow-tour-text">
          ${step.title ? `<p class="oky-flow-tour-title">${step.title}</p>` : ""}
          <p class="oky-flow-tour-label${step.title ? " is-sub" : ""}">${step.label}</p>
        </div>
      </div>
    </div>
  `;
}

/* Clarita en la home de USA. Vive donde vivía la pista de scroll y
   ofrece el recorrido; tocarla lo abre. Si ya no está preguntando, el
   primer toque devuelve la pregunta y el segundo abre el recorrido:
   así no se entra sin querer. Se esconde al bajar y vuelve al llegar
   arriba, callada. */
function guideBubble() {
  return `
    <p class="prime-card-clarita-bubble oky-flow-guide-bubble">
      <span class="prime-card-clarita-say is-idle">Gana OKY Cash,<br />¿Quieres saber cómo?</span>
      <button class="prime-card-clarita-close" data-action="guide-hush" type="button"
        aria-label="Cerrar el aviso de Clarita">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </p>
  `;
}

function homeGuide(state) {
  if (!TEST_FEATURES.usaGuide) return "";
  return `
    <div class="oky-flow-guide${state.guideAway ? " is-away" : ""}" data-action="guide-tap"
      role="button" tabindex="0" aria-label="Clarita: Gana OKY Cash, ¿Quieres saber cómo?">
      ${state.guideAsk ? guideBubble() : ""}
      ${renderClaritaPet("oky-flow-guide-pet")}
    </div>
  `;
}

/* Y la de después: terminado el recorrido, Clarita se retira, pero a
   los veinte segundos vuelve para quedarse. Ocupa la misma esquina y
   acompaña todo el scroll —no se aparta como la otra, que estorbaba
   porque llevaba a algún sitio—, y por ahora solo pregunta: no abre
   nada, así que tampoco se deja tocar. */
function homeHelp(hidden = false) {
  return `
    <div class="oky-flow-guide oky-flow-help${hidden ? " is-away" : ""}" role="status">
      <p class="prime-card-clarita-bubble oky-flow-guide-bubble">
        <span class="prime-card-clarita-say is-idle">¿Necesitas ayuda?</span>
      </p>
      ${renderClaritaPet("oky-flow-guide-pet")}
    </div>
  `;
}

/* "¿Estás listo?" cierra el recorrido y abre la salida de carrera. */
function tourReady() {
  return `
    <div class="oky-flow-ready" aria-hidden="true">
      <p class="oky-flow-ready-card" role="status">¿Estás listo?</p>
    </div>
  `;
}

/* Meta del recorrido: una pancarta de línea de llegada sobre la home
   ya devuelta al inicio. No pide nada ni tapa nada —se deja atravesar
   con el dedo— y se va sola. */
function tourCountNumber(n) {
  return `<span class="oky-flow-tourcount-num ${TOUR_COUNT_LIGHTS[n]}">${n}</span>`;
}

/* La cuenta atrás de una salida de carrera: 3 en rojo, 2 en ámbar, 1
   en verde. La capa se pinta una sola vez y lo único que se releva es
   el número, para que el fondo no parpadee entre uno y otro. */
function tourCountdown() {
  return `
    <div class="oky-flow-tourcount" aria-hidden="true">
      ${tourCountNumber(3)}
    </div>
  `;
}

function tourFlag() {
  /* En el recorrido automático (/timer) el remate es el de F00-FT-08:
     «Compra y gana» sobre la home atenuada y la moneda girando. */
  if (TEST_FEATURES.usaTour) {
    return `
      <div class="oky-flow-tourflag is-coin" aria-hidden="true">
        <span class="oky-flow-tourflag-backdrop"></span>
        <div class="oky-flow-tourcoin" role="status">
          <p class="oky-flow-tourcoin-title">Compra y gana</p>
          <span class="oky-flow-tourcoin-coin" data-role="tour-coin"></span>
        </div>
      </div>
    `;
  }
  return `
    <div class="oky-flow-tourflag" aria-hidden="true">
      <span class="oky-flow-tourflag-backdrop"></span>
      <p class="oky-flow-tourflag-card" role="status">
        <span>¡Compra y gana! <span class="oky-flow-tourflag-wave">🏁</span></span>
      </p>
    </div>
  `;
}

/* Confirmación de que el vale entró al carrito (Figma 99105:32149):
   la pantalla se atenúa un instante y el toast lo dice en el centro. */
function addedToast() {
  return `
    <div class="oky-flow-added" aria-hidden="true">
      <div class="oky-flow-added-backdrop"></div>
      <article class="toast-banner toast-banner-success oky-flow-added-toast" role="status">
        <span class="fa-icon toast-banner-icon icon-main-success" aria-hidden="true">
          <i class="fa-solid fa-circle-check"></i>
        </span>
        <p class="token-body1 toast-banner-message">Agregado al carrito 🎉</p>
      </article>
    </div>
  `;
}

/* Cada marketplace tiene su propio carrito —marcas, monedas y reglas
   distintas—, así que cambiar de país lo vacía. Antes de hacerlo se
   avisa, con la salida de completar la compra a mano. */
function countrySheet(state) {
  return `
    <div class="oky-flow-country-backdrop" aria-hidden="true"></div>
    <section class="oky-flow-country" role="dialog" aria-modal="true" aria-labelledby="oky-country-title">
      <button class="oky-flow-country-close" data-action="country-stay" type="button" aria-label="Cerrar">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <h2 class="oky-flow-country-title" id="oky-country-title">¿Deseas cambiar el país destino?</h2>
      <p class="oky-flow-country-note">El cambio de país borra tu carrito.</p>
      <div class="oky-flow-country-art" aria-hidden="true">
        <img src="oky-globe-warning.png" alt="" />
      </div>
      <div class="oky-flow-country-actions">
        <button class="btn btn-large oky-flow-country-primary" data-action="country-checkout" type="button">
          Completar Compra
        </button>
        <button class="oky-flow-country-link" data-action="country-switch" type="button">Cambiar país</button>
      </div>
    </section>
  `;
}

/* Los marketplaces que ofrece cada lado del folder. La izquierda es
   Norteamérica y la derecha Latinoamérica: son dos catálogos, dos
   monedas y dos carritos, así que un país no puede salir en los dos.
   La lista va de norte a sur, que es como se busca un país en un mapa.
   El código de tres letras es el que cabe en la pestaña. */
const MARKETS = {
  left: [
    { iso: "US", code: "USA", label: "Estados Unidos", alt: "USA flag" },
    { iso: "CA", code: "CAN", label: "Canadá", alt: "Canada flag" },
  ],
  right: [
    { iso: "MX", code: "MEX", label: "México", alt: "México flag" },
    { iso: "GT", code: "GUA", label: "Guatemala", alt: "Guatemala flag" },
    { iso: "SV", code: "ESA", label: "El Salvador", alt: "El Salvador flag" },
    { iso: "HN", code: "HON", label: "Honduras", alt: "Honduras flag" },
    { iso: "NI", code: "NIC", label: "Nicaragua", alt: "Nicaragua flag" },
    { iso: "CR", code: "CRC", label: "Costa Rica", alt: "Costa Rica flag" },
    { iso: "PA", code: "PAN", label: "Panamá", alt: "Panamá flag" },
    { iso: "CO", code: "COL", label: "Colombia", alt: "Colombia flag" },
    { iso: "EC", code: "ECU", label: "Ecuador", alt: "Ecuador flag" },
    { iso: "PE", code: "PER", label: "Perú", alt: "Perú flag" },
    { iso: "AR", code: "ARG", label: "Argentina", alt: "Argentina flag" },
  ],
};

const SIDE_LABEL = { left: "Norteamérica", right: "Latinoamérica" };

/* El de arranque de cada lado, que ya no es el primero de la lista:
   la lista va por mapa y el marketplace en pie es Guatemala. */
const MARKET_HOME = { left: "US", right: "GT" };

function marketOf(state, side) {
  const iso = (state.market || {})[side];
  return (
    MARKETS[side].find((m) => m.iso === iso) ||
    MARKETS[side].find((m) => m.iso === MARKET_HOME[side]) ||
    MARKETS[side][0]
  );
}

/* La hoja de elegir país. Sale solo desde la doble flecha de la
   pestaña que está delante, así que lo que ofrece es siempre el lado
   que se está mirando: nunca se puede saltar de Guatemala a Canadá sin
   pasar por la pestaña de USA.

   El título dice "Elige el país" y no "Elige tu marketplace": lo que se
   lista son países con su bandera y su código, y marketplace es palabra
   de dentro de casa. El rótulo de debajo sigue diciendo de qué región
   son los que se ofrecen. */
function marketSheet(state) {
  const side = state.marketSheet;
  const current = marketOf(state, side);
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-market" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-market" role="dialog" aria-modal="true" aria-labelledby="oky-market-title">
      <span class="oky-flow-market-grip" aria-hidden="true"></span>
      <header class="oky-flow-market-head">
        <h2 class="oky-flow-market-title" id="oky-market-title">Elige el país</h2>
        <p class="oky-flow-market-note">${SIDE_LABEL[side]}</p>
      </header>
      <ul class="oky-flow-market-list">
        ${MARKETS[side]
          .map(
            (m) => `
          <li>
            <button class="oky-flow-market-item${m.iso === current.iso ? " is-current" : ""}"
              data-action="pick-market" data-side="${side}" data-iso="${m.iso}" type="button">
              <span class="oky-flow-market-flag">${renderFlag({ code: m.iso, size: "Large" })}</span>
              <span class="oky-flow-market-label">${m.label}</span>
              <span class="oky-flow-market-code">${m.code}</span>
              <span class="oky-flow-market-check" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
            </button>
          </li>
        `,
          )
          .join("")}
      </ul>
    </section>
  `;
}

/* ── Home (99105:31149) ─────────────────────────────────── */
/* El Discovery Header del home, en el estado que toque: State 1 con el
   folder desplegado y State 2 con el folder colapsado, que es el que
   el organismo trae para cuando la página ya está scrolleada. */
function homeHeader(state, headerState) {
  return renderDiscoveryHeader({
    /* El átomo Folder tiene dos variantes y la que manda es qué país
       está delante: Left con USA al frente, Right con GUA. Es el mismo
       comportamiento que la story del componente. */
    side: state.screen === "homegua" ? "Right" : "Left",
    /* El aviso va sobre la pestaña que todavía no se ha visitado. */
    showNewItemChip: !state.usaSeen,
    newItemSide: "left",
    state: headerState,
    walletAction: "nav:wallet",
    cartAction: "open-cart",
    cartIndicated: state.cart.length > 0,
    /* Mismo indicador que el carrito: hay vales comprados sin abrir. */
    walletIndicated: hasNewVouchers(state),
    /* Y de los dos, late solo el que trae lo más reciente. */
    beacon: beaconOf(state),
    /* El State 3 del organismo trae el carrusel de categorías; aquí no
       se usa, y el punto de colapsar es justamente ganar alto. */
    showPlateu: false,
    /* Bajando se queda arriba el header con el wallet y el carrito, y
       debajo el folder minimizado y el buscador. Antes el header era
       justo lo que se iba, y con él se perdían de vista dónde están
       los vales comprados —con su punto rojo— y qué hay en el
       carrito. */
    keepAppHeader: true,
    markets: { left: marketOf(state, "left"), right: marketOf(state, "right") },
  })
    /* El buscador del home no se escribe ahí: tocarlo abre la pantalla
       de búsqueda, con la barra arriba y ya enfocada. */
    .replace('<section class="discovery-header-search', '<section data-action="open-search" role="button" class="discovery-header-search')
    .replace('class="input-field search-input search-input-empty"', 'class="input-field search-input search-input-empty" readonly tabindex="-1"')
    .replace('src="Wallet-icon.png"', `src="${WALLET_ICON}"`)
    .replace('aria-label="Mi wallet"', `aria-label="${WALLET_NAME}"`);
}

/* Super Ribbon "Por tiempo" con la cuenta atrás real de la promo; al
   vencer cambia a la variante "Finito". */
function promoRibbon(state) {
  /* Al vencer hay un momento de aviso —el ribbon se pone en rojo y lo
     dice— y después el strip vuelve a su ribbon de siempre. */
  if (state.promoEnded) {
    return `
      <div class="super-ribbon super-ribbon-type-finito is-ending">
        <span class="super-ribbon-icon"><i class="fa-solid fa-hourglass-end" aria-hidden="true"></i></span>
        <span class="super-ribbon-text">Promo terminada</span>
      </div>
    `;
  }

  if (!state.promoLive) {
    if (!TEST_FEATURES.superRibbon) return "";
    return `
      <div class="super-ribbon super-ribbon-type-normal${state.promoSettling ? " is-settling" : ""}">
        <span class="super-ribbon-icon"><i class="fa-solid fa-percent" aria-hidden="true"></i></span>
        <span class="super-ribbon-text">Super Deals</span>
      </div>
    `;
  }
  const elapsed = promoStartElapsed(state);
  const cronometro = `
    <div class="super-ribbon super-ribbon-type-por-tiempo${elapsed >= 0 ? " is-starting" : ""}"${
      elapsed > 0 ? ` style="animation-delay:-${elapsed}ms"` : ""
    }>
      <span class="super-ribbon-icon"><i class="fa-solid fa-clock" aria-hidden="true"></i></span>
      <span class="super-ribbon-text" data-role="promo-countdown">Termina en ${countdownLabel(state.promoEndsAt - Date.now())}</span>
    </div>
  `;

  /* Al arrancar, los dos ribbons conviven un instante y se cruzan: el
     aqua se va mientras el mostaza entra por encima. Cambiándolo de
     golpe solo se notaba la sacudida, y lo que hay que entender es que
     el 5% pasó a 20%. */
  if (elapsed < 0 || elapsed >= PROMO_CROSS_MS) return cronometro;
  return `
    <span class="super-ribbon-swap">
      <span class="super-ribbon super-ribbon-type-normal is-leaving" aria-hidden="true" style="animation-delay:-${elapsed}ms">
        <span class="super-ribbon-icon"><i class="fa-solid fa-percent" aria-hidden="true"></i></span>
        <span class="super-ribbon-text">Super Deals</span>
      </span>
      ${cronometro}
    </span>
  `;
}

/* Milisegundos desde que arrancó la promo, o -1 si no está
   arrancando. Se usa como desfase negativo en las animaciones del
   cruce: un render a media transición la retoma donde iba en vez de
   rebobinarla. */
const PROMO_CROSS_MS = 360;
const PROMO_BUMP_DELAY_MS = 340;
const PROMO_BUMP_MS = 640;

function promoStartElapsed(state) {
  if (!state.promoStarting) return -1;
  return Math.max(Date.now() - (state.promoStartedAt || 0), 0);
}

function screenHome(state) {
  /* Una oferta del strip táctico: foto, logo de marca colgado a la
     izquierda y el ribbon con el cashback (MARS 7295:52037). */
  const promoStart = promoStartElapsed(state);
  const offer = ({ key, photo, rate, action }) => {
    const product = PRODUCTS[key];
    if (CAMPAIGN_DEMO.soldOut.has(key)) {
      return `
        <div class="tactic-offer tactic-offer-left is-sold-out" role="img" aria-label="${product.label}, agotado">
          <div class="tactic-offer-hero-wrap">
            <img class="tactic-offer-hero" src="${photo}" alt="" />
            <div class="tactic-logo-wrap tactic-logo-wrap-left">
              <img class="tactic-logo" src="${product.art}" alt="" />
            </div>
            ${soldOutStamp()}
          </div>
          <div class="tactic-brand-row">
            <p class="token-brand tactic-brand">${product.label}</p>
          </div>
        </div>
      `;
    }
    if (CAMPAIGN_DEMO.used.has(key)) {
      return `
        <button class="tactic-offer tactic-offer-left" data-action="${action}" data-product="${key}" data-brand="${key}" type="button">
          <div class="tactic-offer-hero-wrap">
            <img class="tactic-offer-hero" src="${photo}" alt="${product.label}" />
            <div class="tactic-logo-wrap tactic-logo-wrap-left">
              <img class="tactic-logo" src="${product.art}" alt="${product.label}" />
            </div>
            <div class="tactic-discount-wrap tactic-discount-wrap-left">
              <div class="discount-ribbon discount-ribbon-wrap is-tier-base">
                <span class="discount-ribbon-text token-price-percent">Ya usada</span>
              </div>
            </div>
          </div>
          <div class="tactic-brand-row">
            <p class="token-brand tactic-brand">${product.label}</p>
          </div>
        </button>
      `;
    }
    return `
      <button class="tactic-offer tactic-offer-left" data-action="${action}" data-product="${key}" data-brand="${key}" type="button">
        <div class="tactic-offer-hero-wrap">
          <img class="tactic-offer-hero" src="${photo}" alt="${product.label}" />
          <div class="tactic-logo-wrap tactic-logo-wrap-left">
            <img class="tactic-logo" src="${product.art}" alt="${product.label}" />
          </div>
          ${APPLE_ROUTE ? "" : `<div class="tactic-discount-wrap tactic-discount-wrap-left">
            ${/* Al arrancar la promo, el ribbon viejo se queda encima un
                 instante y se disuelve: así se ve el aqua del 5% dar
                 paso al mostaza del 20%, en vez de cambiar de golpe. */ ""}
            ${
              promoStart >= 0 && promoStart < PROMO_CROSS_MS
                ? `<div class="discount-ribbon discount-ribbon-wrap is-tier-base is-leaving" aria-hidden="true" style="animation-delay:-${promoStart}ms">
                     <span class="discount-ribbon-text token-price-percent">Gana 5%</span>
                   </div>`
                : ""
            }
            <div class="discount-ribbon discount-ribbon-wrap ${rate >= 20 ? "is-tier-promo" : "is-tier-base"}${
              promoStart >= 0 && promoStart < PROMO_BUMP_DELAY_MS + PROMO_BUMP_MS ? " is-bumped" : ""
            }"${
              promoStart > 0 && promoStart < PROMO_BUMP_DELAY_MS + PROMO_BUMP_MS
                ? ` style="animation-delay:${PROMO_BUMP_DELAY_MS - promoStart}ms"`
                : ""
            }>
              <span class="discount-ribbon-text token-price-percent">Gana ${rate}%</span>
            </div>
          </div>`}
        </div>
        <div class="tactic-brand-row">
          <p class="token-brand tactic-brand">${product.label}</p>
        </div>
      </button>
    `;
  };

  /* Las cuatro marcas de Spooky Deals anuncian el tier de la promo;
     cuando vence, el 5% base. */
  const promoRate = state.promoLive ? 20 : 5;

  /* Card de marca del organismo Promo Strip: arte de la gift card,
     nombre debajo y, si trae rate, el chip de cashback. */
  const brandCard = (key, rate) => {
    const product = PRODUCTS[key];
    /* En el promo strip no va el sello: la marca agotada se pone en
       gris y su chip dice «AGOTADO», en mayúscula cerrada (blanco con
       borde rojo). */
    if (CAMPAIGN_DEMO.soldOut.has(key)) {
      return `
        <div class="promo-strip-item oky-flow-brand-card is-sold-out" role="img" aria-label="${product.label}, agotado">
          <span class="promo-strip-image-box">
            <img src="${product.art}" alt="" />
          </span>
          <span class="token-brand promo-strip-brand">${product.label}</span>
          <span class="oky-flow-brand-rate is-sold-out">AGOTADO</span>
        </div>
      `;
    }
    const used = CAMPAIGN_DEMO.used.has(key);
    return `
      <button class="promo-strip-item oky-flow-brand-card" data-action="open-pdp" data-product="${key}" type="button">
        <span class="promo-strip-image-box">
          <img src="${product.art}" alt="${product.label}" />
        </span>
        <span class="token-brand promo-strip-brand">${product.label}</span>
        ${used ? `<span class="oky-flow-brand-rate">Ya usada</span>` : rate ? `<span class="oky-flow-brand-rate">Gana ${rate}%</span>` : ""}
      </button>
    `;
  };

  return `
    <div class="oky-flow-home${APPLE_ROUTE ? " is-plain" : ""}">
      ${homeHeader(state, state.headerCollapsed ? "State 3" : "State 1")}

      <div class="oky-flow-theme-band">
        <div class="carousel-container oky-flow-banner-track">
          ${
            CAMPAIGN_DEMO.banner
              ? `<button class="carousel-banner oky-more-brands-banner" data-action="scroll-to-available" type="button">
                   <span class="oky-more-brands-title">¡Hay más marcas abajo!</span>
                   <span class="oky-more-brands-copy">Algunas se agotaron, pero estas siguen disponibles.</span>
                   <span class="oky-more-brands-cta">Ver marcas <i class="fa-solid fa-arrow-down" aria-hidden="true"></i></span>
                 </button>`
              : ""
          }
          ${
            APPLE_ROUTE
              ? `<button class="carousel-banner oky-apple-banner" data-action="open-pdp" data-product="apple" type="button">
                   <span class="oky-apple-banner-copy">
                     <span class="oky-apple-banner-title">Apple Gift Card</span>
                     <span class="oky-apple-banner-note">Un regalo para quien tú quieras.</span>
                   </span>
                   <img class="oky-apple-banner-art" src="${PRODUCTS.apple.art}" alt="" />
                 </button>
                 <div class="carousel-banner"><img src="oky-banner-usa-lossless.webp" alt="Nueva sección de USA para comprar gift cards" /></div>`
              : `<div class="carousel-banner"><img fetchpriority="high" loading="eager" decoding="async" src="oky-banner-spooky-1-lossless.webp" alt="Spooky Deals · 20% 30% 40% OFF" /></div>
          <div class="carousel-banner"><img src="oky-banner-spooky-2-lossless.webp" alt="Spooky Deals · hasta 40% OFF en experiencias" /></div>`
          }
        </div>
      </div>

    <div class="oky-flow-section">
      <section class="tactic-strip">
        <header class="tactic-strip-header">
          <h3 class="token-h6 tactic-strip-title">${APPLE_ROUTE ? "🎁 Marcas destacadas" : "🎃 Spooky Deals"}</h3>
          ${promoRibbon(state)}
        </header>

        <div class="tactic-strip-carousel-window">
          <div class="tactic-strip-carousel-track">
            ${(() => {
              const cards = [
                { key: "nike", photo: PRODUCTS.nike.hero },
                { key: "lyft", photo: PRODUCTS.lyft.hero },
                ...TODAY_CARDS,
              ];
              /* En /miscompras la marca agotada va justo después de Nike,
                 para que el agotado parcial se vea al entrar (HOME-33). */
              if (MISCOMPRAS_ROUTE && !AGOTADO_TOTAL) {
                const i = cards.findIndex((c) => CAMPAIGN_DEMO.soldOut.has(c.key));
                if (i > 1) cards.splice(1, 0, ...cards.splice(i, 1));
              }
              return cards.map((card) => offer({ ...card, rate: promoRate, action: "open-pdp" })).join("");
            })()}
            ${/* Un respiro al final: sin él la última card queda pegada
                 al borde y no se sabe si el carrusel terminó. */ ""}
            <span class="tactic-strip-end" aria-hidden="true"></span>
          </div>
        </div>
      </section>

      ${cashStrip(state)}

      <section class="promo-strip-organism oky-flow-deals">
        <div class="promo-strip-heading-wrap oky-flow-deals-head">
          <h3 class="token-h6 promo-strip-heading">
            ${APPLE_ROUTE ? `Tienda en línea` : `<i class="fa-solid fa-bolt" aria-hidden="true"></i>Geeky Deals`}
          </h3>
          <span class="btn btn-outlined btn-small">Ver más</span>
        </div>
        <div class="promo-strip-divider"></div>
        <div class="promo-strip-row oky-flow-deals-row">
          ${GEEKY_DEALS.map((deal) => brandCard(deal.key, deal.rate)).join("")}
        </div>
      </section>

      <section class="homecard-organism homecard-organism-photo oky-flow-apparel">
        <header class="homecard-header">
          <h3 class="token-h6 homecard-title">Deportes</h3>
          ${APPLE_ROUTE ? "" : `<div class="discount-ribbon discount-ribbon-wrap is-tier-base oky-flow-apparel-ribbon">
            <span class="discount-ribbon-text token-price-percent">Gana hasta ${Math.max(
              ...STYLE_CARDS.map((c) => BRANDS[c.key].rate),
            )}%</span>
          </div>`}
        </header>

        <div class="homecard-content homecard-content-photo">
          <div class="homecard-photo-track">
            ${STYLE_CARDS.map((card) => {
              const brand = BRANDS[card.key];
              /* Agotada en Home Card · Photo: foto y logo en gris con el
                 sello rojo «Agotado» sobre la foto, igual que en el tactic
                 strip, y sin abrir nada. */
              if (CAMPAIGN_DEMO.soldOut.has(card.key)) {
                return `
                <article class="homecard-photo-item is-sold-out" role="img" aria-label="${brand.label}, agotado">
                  <div class="homecard-photo-media-wrap">
                    <img class="homecard-photo-hero" src="${card.photo}" alt="" />
                    ${soldOutStamp()}
                  </div>
                  <div class="homecard-photo-logo-stack">
                    <div class="homecard-photo-logo-wrap" style="background:${brand.bg}">
                      <img class="homecard-photo-logo" src="${brand.art}" alt="" />
                    </div>
                    <p class="token-brand homecard-photo-name">${brand.label}</p>
                  </div>
                </article>
              `;
              }
              return `
                <article class="homecard-photo-item" data-action="open-pdp" data-product="${card.key}"
                  role="button" tabindex="0" aria-label="${brand.label}">
                  <div class="homecard-photo-media-wrap">
                    <img class="homecard-photo-hero" src="${card.photo}" alt="" />
                  </div>
                  <div class="homecard-photo-logo-stack">
                    <div class="homecard-photo-logo-wrap" style="background:${brand.bg}">
                      <img class="homecard-photo-logo" src="${brand.art}" alt="${brand.label}" />
                    </div>
                    <p class="token-brand homecard-photo-name">${brand.label}</p>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>

        <footer class="homecard-footer">
          <button class="btn btn-primary btn-small" type="button">Ver más</button>
        </footer>
      </section>

      <div class="oky-flow-tile-grid">
        ${HOME_CATEGORIES.map((cat) => {
          /* Solo las tejas que llevan a alguna parte se comportan como
             botón; las demás acompañan, como en el resto del prototipo. */
          const open = cat.category
            ? `data-action="open-category" data-category="${cat.category}" role="button" tabindex="0"`
            : "";
          return `
          <div class="service-tile is-label-top${cat.category ? " is-live" : ""}" ${open}>
            <div class="tile-label">${cat.label}</div>
            <div class="tile-icon"><img src="${cat.icon}" alt="" /></div>
          </div>
        `;
        }).join("")}
      </div>

      ${HOME_SECTIONS.map(
        (section) => `
        <section class="homecard-organism">
          <header class="homecard-header">
            <h3 class="token-h6 homecard-title">${section.title}</h3>
          </header>
          <div class="homecard-content oky-flow-brand-grid">
            ${section.keys.map((key) => brandCard(key)).join("")}
          </div>
          <footer class="homecard-footer">
            <span class="btn btn-primary btn-small">Ver más</span>
          </footer>
        </section>
      `,
      ).join("")}

      <p class="oky-flow-legal">
        The merchants represented are not sponsors${APPLE_ROUTE ? "" : " of the rewards"} or otherwise affiliated with
        Merkado Services LLC. The logos and other identifying marks attached are trademarks of and
        owned by each represented company and/or its affiliates. Please visit each company's
        website for additional terms and conditions.
      </p>
    </div>
    </div>

    <button class="oky-flow-scroll-hint" data-action="scroll-more" type="button"
      aria-label="Ver más contenido">
      <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
    </button>

    ${cashDock(state, { hidden: true, ahorro: true })}
    ${navbar("home", state)}
  `;
}

/* ── PDP (99105:32284 / 99105:37017 / 99140:13571) ──────── */
function screenPdp(state) {
  const product = PRODUCTS[state.params.product];
  const amount = state.amounts[product.key];
  const tier = getTier(amount, product, state.promoLive);
  const cashback = amount * tier.rate;
  const cartItem = state.cart.find((item) => item.productKey === product.key);
  /* Ya está en el carrito, pero con otro monto: hay algo que guardar. */
  const changed = cartItem && cartItem.amount !== amount;
  /* Estatus de campaña de muestra (solo /miscompras): ver CAMPAIGN_DEMO. */
  const limitReached = CAMPAIGN_DEMO.used.has(product.key);
  const fewLeft = CAMPAIGN_DEMO.fewLeft.has(product.key);

  return `
    ${statusBar()}
    ${productHeader(state, { backAction: "nav:country-home" })}

    <div class="oky-flow-stack-center">
      <div class="oky-flow-brand-slot">
        <section class="brand-item-atom is-with-label" aria-label="${product.label}">
          <p class="brand-item-label token-product-text">${product.label}</p>
          <div class="brand-item-frame">
            <div class="brand-item-base"><img src="${product.art}" alt="${product.label}" /></div>
          </div>
        </section>
      </div>
      <div><p class="oky-flow-brand-online">${brandChannels(product)}</p></div>

      <div>
        <section class="middle-card-shell is-pdp${limitReached ? " is-limit-reached" : ""}" aria-label="${product.cardTitle}">
          <article class="middle-card-molecule is-amount">
            <div class="middle-card-content">
              <div class="middle-card-main">
                <p class="middle-card-title">${product.cardTitle}</p>
                <div class="middle-card-center">
                  <div class="middle-card-value is-editable" ${limitReached ? "" : `data-action="focus-amount"`} role="button" tabindex="-1"
                    aria-label="Escribir el monto">
                    <span class="middle-card-currency">$</span>
                    <p class="middle-card-amount">${bigAmount(amount)}</p>
                  </div>
                </div>
              </div>
              <div class="middle-card-footer${isAppleCard(product.key) ? " is-single" : ""}">
                ${
                  isAppleCard(product.key)
                    ? `<span class="middle-card-footer-single"${legalAttrs("terms", product.key)}>Terms &amp; Conditions</span>`
                    : `<span class="middle-card-footer-start">Terms &amp; Conditions</span>
                <span class="middle-card-footer-end">Redemption instructions</span>`
                }
              </div>
            </div>
            ${APPLE_ROUTE ? "" : `<div class="oky-flow-ribbon-slot">
              <div class="discount-ribbon discount-ribbon-wrap ${limitReached ? "is-tier-base" : tier.ribbon}">
                <span class="discount-ribbon-text token-price-percent">${
                  limitReached ? "Ya usada" : `Gana ${Math.round(tier.rate * 100)}%`
                }</span>
              </div>
            </div>`}
          </article>
        </section>
      </div>

      <div>
        <div class="input-wrapper${limitReached ? " is-limit-reached" : ""}" style="width:100%">
          <label id="oky-amount-label" class="input-label input-label-dinamic" for="oky-amount">
            Desde ${product.min} hasta ${product.max.toLocaleString("en-US")}
          </label>
          <span class="input-dinamic-prefix" aria-hidden="true">$</span>
          <input id="oky-amount" class="input-field input-dinamic input-dinamic-hasvalue" type="text"
            inputmode="decimal" value="${bigAmount(amount)}" data-action="input-amount" data-product="${product.key}"
            aria-labelledby="oky-amount-label"${limitReached ? " disabled" : ""} />
        </div>
      </div>

      ${
        /* En /miscompras todas las gift cards de USA llevan el mismo
           disclaimer bilingüe (MARS › Pages 3.0, PDP-01…36). */
        isAppleCard(product.key)
          ? `<div><p class="oky-flow-legal" lang="en"><strong>Terms &amp; Conditions:</strong> ${APPLE_LEGAL.terms}</p></div>`
          : (MISCOMPRAS_ROUTE || APPLE_ROUTE) && product.country !== "gua"
          ? `<div><p class="oky-flow-legal"><strong>Disclaimer:</strong> Los gift cards no se expiran y no aceptan devoluciones. Gift cards do not expire and have no returns or exchanges.</p></div>`
          : product.legal
          ? `<div><p class="oky-flow-legal"><strong>Disponibilidad limitada</strong> Las Gift Cards con descuento especial estarán disponibles por tiempo limitado o hasta que se agote el inventario.</p></div>`
          : ""
      }
    </div>

    <div class="oky-flow-dock${APPLE_ROUTE ? " is-no-bar" : ""}">
      <div class="summary-box summary-box-compact">
        <div class="summary-card">
          <div class="summary-card-body">
            <div class="summary-row">
              <span class="summary-label-strong">Subtotal</span>
              <span class="summary-label-strong" data-role="pdp-subtotal">${money(amount)}</span>
            </div>
          </div>
          <div class="summary-cta-row">
            ${
              limitReached
                ? `<button class="btn btn-primary summary-btn is-limit-reached" type="button" disabled>Llegaste al límite</button>`
                : cartItem && !changed
                ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
                : `<button class="btn btn-primary summary-btn" data-action="add-to-cart" data-product="${product.key}"
                     type="button" ${amountOk(product, amount) ? "" : "disabled"}>
                     ${changed ? "" : `<i class="fa-solid fa-plus" aria-hidden="true"></i>`}${changed ? "Actualizar" : "Agregar"}
                   </button>`
            }
          </div>
        </div>
      </div>
    </div>

    ${
      APPLE_ROUTE
        ? ""
        : limitReached
        ? savingBar(0, { bar: "is-tier-promo" }, () =>
            `Ya enviaste <strong>${CAMPAIGN_USER_LIMIT} de ${CAMPAIGN_USER_LIMIT}</strong> en <strong>${CAMPAIGN_DEMO_NAME}</strong>`, { info: true })
        : fewLeft
        ? savingBar(0, { bar: "is-tier-promo" }, () =>
            `¡Quedan pocas! <strong>Gana ${Math.round(tier.rate * 100)}%</strong> en <strong>OKY Cash</strong>`, { info: true })
        : savingBar(cashback, tier, (v) => `Gana <strong>${v}</strong> de <strong>OKY Cash</strong>`, {
      /* El ribbon de arriba solo cambia de mostaza a aqua; el aviso de
         que la promo venció lo da la barra, que es donde el ojo está
         cuando se mira el monto. */
      ending: state.promoEnded,
      /* Vencida la promo, la primera vez que la barra vuelve al aqua lo
         hace saliendo del rojo, no apareciendo de golpe. */
      settled: !state.promoLive && !state.promoEnded && state.promoSettling,
      /* Solo donde el reloj significa algo: el 20% es el único tier que
         se cae cuando se acaba el tiempo. */
      timer:
        state.promoLive && tier.bar === "is-tier-promo"
          ? countdownLabel(state.promoEndsAt - Date.now())
          : null,
      /* Solo aquí: en Guatemala la barra de la PDP es la del ahorro del
         carrito, otra cosa, y en el checkout la (i) ya está donde tiene
         que estar, junto al subtotal. */
      info: true,
    })}
    ${navbar("", state)}
  `;
}

/* ── Carrito: drawer desde la derecha (99105:38191) ─────── */
function cartDrawer(state) {
  const total = cartTotal(state);
  const cashback = cartCashback(state);

  /* La barra de abajo puede venir de dos sitios: el cashback de USA
     —que la pinta la pantalla de debajo— o el ahorro de la orden en
     Guatemala. En los dos casos el carrito se acorta para dejarle
     sitio; sin ninguna, llena hasta la navbar. */
  const savings = orderSavings(state);
  const hasBar = cashback > 0 || savings > 0;

  /* Cada fila replica el list-item de Figma (275x140): arriba el
     brand item y el botón de borrar, abajo título, precio y ribbon. */
  const rows = state.cart.length
    ? state.cart
        .map((item) => {
          const product = PRODUCTS[item.productKey];
          const tier = getTier(item.amount, product, state.promoLive);
          /* Con chip de cantidad la fila se parte en dos columnas: a
             la izquierda todo lo que se lee y a la derecha el chip de
             pie, en la misma banda que ocupan el lápiz y el tacho de
             los vales de monto. */
          return `
            <div class="oky-flow-cart-row">
              <div class="oky-flow-cart-head">
                <span class="brand-item-atom is-no-label">
                  <span class="brand-item-frame">
                    <span class="brand-item-base">
                      ${
                        /* En el carrito manda la marca, no el producto:
                           es lo que se reconoce de un vistazo en una
                           lista de cosas distintas. */
                        product.food && FOOD_BRANDS[product.brand]
                          ? `<img src="${FOOD_BRANDS[product.brand].art}" alt="${FOOD_BRANDS[product.brand].label}" />`
                          : `<img src="${product.art}" alt="${product.label}" />`
                      }
                    </span>
                  </span>
                </span>
                ${
                  /* Donde USA enseña lo que gana, Guatemala enseña lo
                     que rebaja: el mismo sitio y el mismo cintillo. */
                  product.was
                    ? `<span class="discount-ribbon is-ahorro discount-ribbon-list is-tier-base">
                        <span class="discount-ribbon-text token-price-percent">${Math.round((1 - product.price / product.was) * 100)}% OFF</span>
                      </span>`
                    : tier.rate
                      ? `<span class="discount-ribbon discount-ribbon-list ${tier.ribbon}">
                          <span class="discount-ribbon-text token-price-percent">Gana ${Math.round(tier.rate * 100)}%</span>
                        </span>`
                      : ""
                }
                ${
                  /* La comida no se edita con lápiz: su precio lo pone
                     la marca y lo que se cambia es cuántas llevas. En su
                     sitio va la cantidad, del mismo tamaño. */
                  product.food
                    ? cartQty(product, item.qty || 1, state.qtyOpen === item.productKey)
                    : /* Un recibo no se edita: el monto lo pone la factura. */
                      item.corr
                      ? ""
                      : `<button class="oky-flow-cart-edit" data-action="edit-item" data-product="${item.productKey}"
                        type="button" aria-label="Cambiar el monto de ${product.label}">
                        <i class="fa-solid fa-pencil" aria-hidden="true"></i>
                      </button>`
                }
              </div>
              <div class="oky-flow-cart-body">
                <span class="oky-flow-cart-copy">
                  <p class="oky-flow-cart-title">${item.corr ? `${svcCheckoutTitle(state, item.corr)} · ${quetzalOf(item.quetzales)}` : product.cartTitle || product.cardTitle}</p>
                  <p class="oky-flow-cart-price${product.was ? " is-deal" : ""}">
                    ${money(item.amount * (item.qty || 1))}
                    ${
                      product.was
                        ? `<span class="oky-flow-cart-was">${money(product.was * (item.qty || 1))}</span>`
                        : ""
                    }
                  </p>
                </span>
                <button class="oky-flow-cart-trash" data-action="remove-item" data-product="${item.productKey}"${
                  item.corr ? ` data-corr="${item.corr}"` : ""
                }
                  type="button" aria-label="Quitar ${item.corr ? svcCheckoutTitle(state, item.corr) : product.label}">
                  <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          `;
        })
        .join("")
    : "";

  return `
    <button class="oky-flow-drawer-backdrop${hasBar ? "" : " is-no-bar"}" data-action="close-cart" type="button" aria-label="Cerrar carrito"></button>
    ${
      savings > 0
        ? `<div class="oky-flow-savingbar is-drawer-bar oky-flow-drawer-bar">
            <div class="oky-flow-savebar is-bar"><i class="fa-solid fa-tag" aria-hidden="true"></i>&nbsp;¡Ahorro total! ${money(savings)}</div>
          </div>`
        : ""
    }
    <aside class="oky-flow-drawer${hasBar ? "" : " is-no-bar"}" aria-label="Carrito">
      <div class="oky-flow-drawer-head">
        <button class="oky-flow-header-icon" data-action="close-cart" type="button" aria-label="Ir atrás">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
        <h2 class="oky-flow-drawer-title">Ir atrás</h2>
      </div>

      <div class="oky-flow-drawer-body">
        ${state.cart.length ? promoPill(state) : ""}
        ${
          state.cart.length
            ? `<div class="oky-flow-cart-card">${rows}</div>`
            : `<div class="oky-flow-cart-empty">
                <img class="oky-flow-cart-empty-art" src="Cart-3d-icon.png" alt="" />
                <h3 class="oky-flow-cart-empty-title">Tu carrito está vacío</h3>
                <p class="oky-flow-cart-empty-note">
                  ${/* Cada marketplace vende lo suyo y promete lo suyo: en
                       USA las gift cards devuelven OKY Cash, y en
                       Latinoamérica los vales no —todos van con
                       noCashback—, así que lo que se ofrece ahí es el
                       descuento, que es lo que de verdad dan. */ ""}
                  ${
                    state.country === "gua"
                      ? "Agrega un OKY Vale y empieza a ahorrar en tus marcas favoritas."
                      : APPLE_ROUTE
                        ? "Agrega una Gift Card para ti o para quien tú quieras."
                        : "Agrega una Gift Card y empieza a ganar OKY Cash en cada compra."
                  }
                </p>
                <button class="btn btn-primary btn-large" data-action="nav:country-home" type="button">
                  Explorar marcas
                </button>
              </div>`
        }
      </div>

      <div class="oky-flow-drawer-foot${state.cart.length ? "" : " is-hidden"}">
        ${/* Sin solapa del tipo de cambio: va solo en el checkout. */ ""}
        <div class="summary-box summary-box-compact">
                <div class="summary-card">
            <div class="summary-card-body">
              <div class="summary-row summary-row-total${dealRowClass(cartSubtotal(state), cartSubtotalList(state))}">
                <span class="summary-label-strong">(${cartCount(state)}) Subtotal</span>
                <span class="summary-label-strong">${dealAmount(cartSubtotal(state), cartSubtotalList(state))}</span>
              </div>
              ${
                cartServiceCount(state)
                  ? `<div class="summary-row oky-flow-feerow${isSvcCart(state) ? " is-plain" : ""}${dealRowClass(cartServiceFee(state), cartServiceFeeList(state))}">
                      <span>Costo por servicio</span>
                      <span>${dealAmount(cartServiceFee(state), cartServiceFeeList(state))}</span>
                    </div>`
                  : ""
              }
              ${promoRow(state)}
              ${cashRow(state)}
              ${
                /* El TOTAL aparece en cuanto hay algo que restar o que
                   sumar al subtotal; si no, repetiría la misma cifra. */
                cartServiceCount(state) || appliedPromo(state) > 0 || state.okyCashEnabled
                  ? `<div class="summary-row summary-row-total">
                      <span class="summary-label-strong">TOTAL</span>
                      <span class="summary-label-strong">${money(orderDue(state))}</span>
                    </div>`
                  : ""
              }
            </div>
            <div class="summary-cta-row double">
              <button class="btn btn-outlined btn-large" data-action="keep-shopping" type="button">Seguir comprando</button>
              <button class="btn btn-primary btn-large" data-action="go:decision" type="button"
                ${state.cart.length ? "" : "disabled"}>Ir a pagar</button>
            </div>
          </div>
        </div>
      </div>
    </aside>

    ${
      state.cart.length && cashback > 0
        ? `<div class="oky-flow-savingbar is-drawer-bar">
            <div class="saving-bar is-oky-cash">
              <div class="saving-bar-copy">
                ${/* Sin el "+": lo que se gana es esa cantidad y nada
                      más, y el signo prometía un extra que no existe. */ ""}
                <span>Compra y gana <strong>${money(cashback)}</strong> en <strong>OKY Cash</strong></span>
              </div>
            </div>
          </div>`
        : ""
    }
  `;
}

/* El título de un recibo en el checkout. */
/* A quién le llega un recibo de la orden: lo elegido en «¿Para quién
   es?» para su card, o el dueño de la cuenta. */
function svcItemRecipient(state, item) {
  const acc = state.svc.accounts[item.corr];
  const name = item.to || (acc ? acc.contact : "");
  return (name && contactByName(name)) || (acc && svcMine(acc) ? CONTACTS.find((c) => c.self) : null) || recipientOf(state);
}

function svcCheckoutTitle(state, corr) {
  const acc = state.svc.accounts[corr];
  if (acc) return escapeHtml(acc.alias);
  const item = state.cart.find((x) => x.corr === corr);
  const who = item ? svcItemRecipient(state, item) : recipientOf(state);
  const noun = SVC_NOUN[(item && item.productKey) || "eegsa"] || "Electricidad";
  return who.self || who.name === USA_RECIPIENT.name ? "Para mí" : escapeHtml(`${noun} de ${who.name}`);
}

/* ── Checkout (99105:31768) ─────────────────────────────── */
function screenCheckout(state) {
  const total = cartTotal(state);
  const cashback = cartCashback(state);
  const used = appliedOkyCash(state);
  const earned = earnedCashback(state);
  const tier = getTier(total);
  const active = clamp(state.checkoutIndex, 0, Math.max(state.cart.length - 1, 0));
  /* Con el saldo en cero la mitad de OKY Cash no pinta nada. */
  const hasCash = state.okyCashBalance > 0;
  /* En Guatemala el destinatario lo pone la orden y no se toca. En USA
     sale de la agenda, y el número es el del contacto elegido: lo que
     se lee aquí y lo que se lee en la agenda no pueden discrepar. */
  /* En un pago de servicio, «¿Para quién es?» sigue a la card que se
     ve: con varios recibos en la orden (el Double Dash) cada uno es de
     su cuenta, y al pasar el carrusel cambia. */
  const activeItem = state.cart[active] || {};
  const recipient = (activeItem.corr && svcItemRecipient(state, activeItem)) || recipientOf(state);
  /* El (i) pegado a «Subtotal» abre el carrito para revisar lo que se
     paga. Va en toda fila Subtotal del checkout, con OKY Cash marcado
     o no (MARS · Summary Box, Where?=Payment). Pago de servicios no
     tiene carrito, así que su resumen no lleva el (i). */
  const isServiceOrder = isSvcCart(state);
  const subtotalLabel = `<span class="summary-label-strong oky-flow-subtotal">(${cartCount(state)}) Subtotal${
    isServiceOrder
      ? ""
      : `<button class="oky-flow-info" data-action="open-cart" type="button" aria-label="Ver el carrito"><i
      class="fa-solid fa-circle-info" aria-hidden="true"></i></button>`
  }</span>`;
  /* Cada vale lleva su propio porcentaje en el wrap ribbon, igual que
     en el PDP: con el reloj en pausa aquí dentro, el 20% de Nike no se
     convierte en 5% mientras se ajusta el pago. */
  const giftCard = (item) => {
    const product = PRODUCTS[item.productKey];
    const itemTier = getTier(item.amount, product, state.promoLive);
    /* Lo que no es una gift card dice lo que es: un paquete de internet
       no se anuncia como gift card. */
    /* En el checkout un pago de servicio se titula solo con lo que se
       paga («Electricidad», «Agua»): el beneficiario ya está justo abajo,
       en «¿Para quién es?», que sigue a la card del carrusel. */
    const itemTitle = item.corr
      ? SVC_NOUN[item.productKey] || "Electricidad"
      : product.wallet
        ? product.cardTitle
        : APPLE_ROUTE
          ? product.cardTitle
          : "Gift Card";
    return `
    <section class="middle-card-shell is-checkout">
      <article class="middle-card-molecule is-egift">
        <div class="middle-card-content">
          <div class="middle-card-main">
            <p class="middle-card-title">${itemTitle}</p>
            <div class="middle-card-center">
              ${
                /* Un producto de comida no se resume con su precio: se
                   reconoce por la foto, que es como se eligió. Es la
                   variante "Vale de Producto" del sistema. */
                product.food
                  ? `<figure class="middle-card-product-figure"><img src="${product.art}" alt="${product.label}" /></figure>`
                  : product.quetzal
                    ? `<div class="middle-card-value">
                        <span class="middle-card-currency">Q</span>
                        <p class="middle-card-amount">${bigQuetzal(item.quetzales || 0)}</p>
                      </div>`
                    : `<div class="middle-card-value">
                        <span class="middle-card-currency">$</span>
                        <p class="middle-card-amount">${bigAmount(item.amount * (item.qty || 1))}</p>
                      </div>`
              }
            </div>
          </div>
          <div class="middle-card-footer">
            <span class="middle-card-footer-start"${legalAttrs("know", product.key)}>¿Qué debo saber?</span>
            <span class="middle-card-footer-end" aria-hidden="true"></span>
          </div>
        </div>
        ${
          product.was
            ? `<div class="middle-card-ribbon-slot">
                <div class="discount-ribbon is-ahorro discount-ribbon-wrap is-tier-base">
                  <span class="discount-ribbon-text token-price-percent">${Math.round((1 - product.price / product.was) * 100)}% OFF</span>
                </div>
              </div>`
            : itemTier.rate
              ? `<div class="middle-card-ribbon-slot">
                  <div class="discount-ribbon discount-ribbon-wrap ${itemTier.ribbon}">
                    <span class="discount-ribbon-text token-price-percent">Gana ${Math.round(itemTier.rate * 100)}%</span>
                  </div>
                </div>`
              : ""
        }
      </article>
    </section>
  `;
  };

  const first = PRODUCTS[state.cart[active].productKey];
  const applied = orderCash(state);
  const toCard = orderDue(state);
  /* En /timer puede no haber tarjeta guardada todavía. */
  const checkoutCard = selectedCardOf(state);

  return `
    <div class="oky-flow-page">
    ${statusBar()}
    ${/* Pagando un servicio no hay carrito que mirar: fuera el icono. */ productHeader(state, { cart: !isSvcCart(state) })}

    <div class="oky-flow-section">
      ${
        /* Arriba manda la marca: de un producto de comida se reconoce
           el logo, no la foto —que ya está en la card de abajo—. */
        (() => {
          const brand = first.food && FOOD_BRANDS[first.brand] ? FOOD_BRANDS[first.brand] : null;
          const label = brand ? brand.label : first.label;
          const art = brand ? brand.art : first.art;
          return `
            <section class="brand-item-atom is-with-label oky-flow-brand-slot">
              <p class="brand-item-label token-product-text">${label}</p>
              <div class="brand-item-frame">
                <div class="brand-item-base"><img src="${art}" alt="${label}" /></div>
              </div>
            </section>
          `;
        })()
      }

      ${APPLE_ROUTE ? `<div><p class="oky-flow-brand-online">${brandChannels(PRODUCTS[state.cart[active].productKey])}</p></div>` : ""}

      <div class="checkout-brand-carrousel-shell">
        <section class="brand-carrousel-organism checkout-brand-carrousel" aria-label="${APPLE_ROUTE ? "Gift cards" : "Vales"}">
          <div class="brand-carrousel-track">
            <div class="brand-carrousel-side brand-carrousel-side-left">
              ${state.cart.length > 1 ? giftCard(state.cart[wrap(active - 1, state.cart.length)]) : ""}
            </div>
            <div class="brand-carrousel-center">
              <div class="brand-carrousel-center-card">${giftCard(state.cart[active])}</div>
            </div>
            <div class="brand-carrousel-side brand-carrousel-side-right">
              ${state.cart.length > 1 ? giftCard(state.cart[wrap(active + 1, state.cart.length)]) : ""}
            </div>
          </div>
          ${
            state.cart.length > 1
              ? `
            <button class="oky-flow-carousel-nav is-prev" data-action="carousel-prev" type="button" aria-label="Anterior">
              <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
            </button>
            <button class="oky-flow-carousel-nav is-next" data-action="carousel-next" type="button" aria-label="Siguiente">
              <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </button>
          `
              : ""
          }
        </section>
      </div>

      <article class="dual-molecule is-default" style="width:100%">
        <span class="dual-floating-label">¿Para quién es?</span>
        ${/* Tocando el contacto se abre la agenda y se cambia. En
             Guatemala también, pero allá la agenda no ofrece "Para mí":
             la compra va a alguien, que es la misma regla por la que no
             se pregunta al entrar al pago. */ ""}
        <div class="dual-card is-live" data-action="open-contacts" role="button" tabindex="0">
          ${
            /* Yendo a otra persona, el avatar es el suyo: el mismo
               círculo rosado con sus iniciales que la agenda, para que
               se reconozca a quién va sin volver a leer el nombre.
               Para uno mismo se queda el muñeco. */
            recipient.initials
              ? `<span class="dual-avatar is-contact" aria-hidden="true">${recipient.initials}</span>`
              : `<span class="dual-avatar is-self" aria-hidden="true">${EMOJI_SELF}</span>`
          }
          <div class="dual-copy">
            <p class="dual-title">${recipient.name}${
              /* Sin alertas: la misma campana tachada que en la agenda. */
              recipient.key && (state.mutedContacts || []).includes(recipient.key)
                ? `<i class="fa-regular fa-bell-slash oky-flow-contact-muted" role="img" aria-label="Sin alertas"></i>`
                : ""
            }</p>
            <p class="dual-subtitle">${recipient.phone}</p>
          </div>
          ${
            /* Yendo a otra persona, la tarjeta de ocasión a la derecha, en
               el mismo hueco y la misma x que la moneda y la tarjeta 3D del
               método de pago. Para uno mismo no tiene sentido y no va. Por
               ahora no hace nada: solo se enseña. */
            V3_ROUTE && recipient.initials
              ? `<img class="oky-flow-pay-icon is-occasion" src="oky-tarjeta-ocasion.png" alt="" />`
              : ""
          }
          <span class="dual-action" aria-hidden="true"><i class="fa-solid fa-ellipsis-vertical"></i></span>
        </div>
      </article>

      <div class="payment-method-input oky-flow-paygroup" style="width:100%">
        <span class="payment-method-label">Método de pago</span>
        ${
          /* Con saldo, OKY Cash va primero: en pantallas bajas la tarjeta
             empujaba la casilla bajo el pliegue y nadie bajaba a verla.
             Sin saldo no hay nada que activar: la fila sobra y el método
             de pago se queda solo, con las cuatro esquinas redondeadas. */
          !hasCash
            ? ""
            : `
        <div class="oky-flow-payrow is-cash is-first${state.okyCashEnabled ? " is-checked" : ""}">
          <button class="oky-flow-check${state.okyCashEnabled ? " is-checked" : ""}"
            data-action="toggle-okycash" type="button"
            aria-pressed="${state.okyCashEnabled}" aria-label="Usar OKY Cash">
            <i class="fa-solid fa-check" aria-hidden="true"></i>
          </button>
          <p class="oky-flow-payrow-copy" data-action="toggle-okycash" role="button" tabindex="0">OKY Cash</p>
          ${/* Sin chip: el saldo en texto teal y la moneda a la derecha
               (MARS, checkout minimalista). Enseña siempre el saldo,
               marcado o no; lo que se usa lo dice el resumen. */ ""}
          <span class="oky-flow-pay-amount">${money(state.okyCashBalance)}</span>
          <img class="oky-flow-pay-icon is-coin" src="oky-cash-coin.png" alt="" />
          ${/* Los tres puntos vuelven: llevan a ver el disponible. En la
               variante 3 abren Mi billetera en la pestaña de OKY Cash, y en
               las demás, la pestaña de OKY Cash del wallet (nav:okycash ya
               decide cuál). Atrás regresa al checkout. Marcar o desmarcar
               sigue siendo aquí, con el check. */ ""}
          ${/* En la variante 3 abren la pestaña de OKY Cash de los métodos
               del checkout, no la de la navbar: esa no tiene el botón de
               pagar y dejaba la compra sin salida. */ ""}
          <button class="oky-flow-payrow-more" data-action="${V3_ROUTE ? "open-methods-cash" : "nav:okycash"}" type="button"
            aria-label="Ver tu OKY Cash disponible">
            <i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i>
          </button>
        </div>
        `
        }
        ${
          checkoutCard
            ? `<div class="oky-flow-payrow ${hasCash ? "is-last" : "is-only"}" data-action="open-methods" role="button" tabindex="0">
          ${/* En el checkout la fila dice qué tarjeta es: marca y últimos
               cuatro («Visa **** 2111») y la tarjeta 3D a la derecha. Sin
               monto: lo que paga la tarjeta lo dice el resumen. */ ""}
          <p class="oky-flow-payrow-copy is-card">${checkoutCard.brand} **** ${checkoutCard.last4}</p>
          <img class="oky-flow-pay-icon is-card" src="oky-card-3d.png" alt="" />
          <span class="oky-flow-payrow-more" aria-hidden="true">
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </span>
        </div>`
            : /* Sin tarjeta guardada la fila invita a agregar una y lleva a
                 los métodos de pago, donde está el vacío con su botón. */
              `<div class="oky-flow-payrow is-add ${hasCash ? "is-last" : "is-only"}" data-action="open-methods" role="button" tabindex="0">
          <span class="oky-flow-payrow-add" aria-hidden="true"><i class="fa-solid fa-plus"></i></span>
          <p class="oky-flow-payrow-copy">Agregar tarjeta</p>
          <span class="oky-flow-payrow-more" aria-hidden="true">
            <i class="fa-solid fa-chevron-right"></i>
          </span>
        </div>`
        }
      </div>

      ${
        /* La solapa del tipo de cambio, igual que en el carrito: solo con
           un vale de monto en quetzales en la orden. */
        orderCountry(state) === "gua" && state.cart.some((item) => (PRODUCTS[item.productKey] || {}).quetzal)
          ? `<div class="summary-box summary-box-compact with-overlap oky-flow-push" style="width:100%">
              <div class="summary-type-overlay">
                <span class="token-exchange">TIPO DE CAMBIO: Q ${GUA_RATE.toFixed(2)}</span>
              </div>`
          : `<div class="summary-box summary-box-compact oky-flow-push" style="width:100%">`
      }
        <div class="summary-card">
          <div class="summary-card-body">
            ${
              /* Con OKY Cash marcado se abre el desglose aunque el saldo
                 sea cero: si no, la casilla parece no hacer nada. Sin
                 marcar, Subtotal y TOTAL son el mismo número y basta el
                 TOTAL (Figma 99105:31768). */
              state.okyCashEnabled
                ? `<div class="summary-row${dealRowClass(cartSubtotal(state), cartSubtotalList(state))}">
                     ${subtotalLabel}
                     <span class="summary-label-strong">${dealAmount(cartSubtotal(state), cartSubtotalList(state))}</span>
                   </div>
                   ${
                     cartServiceCount(state)
                       ? `<div class="summary-row oky-flow-feerow${isSvcCart(state) ? " is-plain" : ""}${dealRowClass(cartServiceFee(state), cartServiceFeeList(state))}">
                           <span>Costo por servicio</span>
                           <span>${dealAmount(cartServiceFee(state), cartServiceFeeList(state))}</span>
                         </div>`
                       : ""
                   }
                   ${/* El código y OKY Cash conviven: los dos descuentos
                        se ven a la vez. */ ""}
                   ${promoRow(state)}
                   ${cashRow(state)}`
                : cartServiceCount(state) || appliedPromo(state) > 0
                  ? `<div class="summary-row${dealRowClass(cartSubtotal(state), cartSubtotalList(state))}">
                       ${subtotalLabel}
                       <span class="summary-label-strong">${dealAmount(cartSubtotal(state), cartSubtotalList(state))}</span>
                     </div>
                     ${
                       cartServiceCount(state)
                         ? `<div class="summary-row oky-flow-feerow${isSvcCart(state) ? " is-plain" : ""}${dealRowClass(cartServiceFee(state), cartServiceFeeList(state))}">
                             <span>Costo por servicio</span>
                             <span>${dealAmount(cartServiceFee(state), cartServiceFeeList(state))}</span>
                           </div>`
                         : ""
                     }
                     ${promoRow(state)}`
                  : ""
            }
            <div class="summary-row summary-row-total">
              <span class="summary-label-strong">TOTAL</span>
              <span class="summary-label-strong">${money(toCard)}</span>
            </div>
          </div>
          <div class="summary-cta-row">
            ${checkoutBuyButton(checkoutCard, toCard, isServicePayment(state.cart.map((item) => item.productKey)) ? "Pagar" : "Comprar")}
          </div>
        </div>
      </div>
    </div>
    </div>

    ${
      /* Con comida en el carrito lo que se anuncia abajo es el ahorro
         de la orden; el cashback de OKY Cash es otra barra y en
         Guatemala todavía no aplica. */
      /* Una sola barra a la vez: si la orden da cashback (USA), manda
         la de lo que se gana; las dos en el mismo sitio se tapaban. */
      orderSavings(state) > 0 && !(cashback > 0)
        ? `<div class="oky-flow-savingbar"><div class="oky-flow-savebar is-bar"><i class="fa-solid fa-tag" aria-hidden="true"></i>&nbsp;¡Ahorro total! ${money(orderSavings(state))}</div></div>`
        : ""
    }
    ${
      cashback > 0
        ? savingBar(earned, { bar: "" }, (v) => {
            /* Sin el "+", igual que en el carrito: la cifra es la que
               es y el signo prometía un extra que no existe. */
            if (used <= 0) return `Compra y gana <strong>${v}</strong> en <strong>OKY Cash</strong>`;
            if (earned <= 0) return `No acumulas <strong>OKY Cash</strong> en esta compra`;
            return `Ganas <strong>${v}</strong> por lo que pagas con tarjeta`;
          })
        : ""
    }
    ${/* El resumen entero se queda donde está y scrollea; lo que se
         ancla es este cintillo con el total y el botón. En pantallas
         donde el de verdad se ve, no se dibuja. */ ""}
    <div class="oky-flow-checkoutdock">
      <div class="oky-flow-checkoutdock-card">
        <div class="summary-row summary-row-total">
          <span class="summary-label-strong">TOTAL</span>
          <span class="summary-label-strong">${money(toCard)}</span>
        </div>
        ${checkoutBuyButton(checkoutCard, toCard, isServicePayment(state.cart.map((item) => item.productKey)) ? "Pagar" : "Comprar")}
      </div>
    </div>
    ${navbar("", state)}
  `;
}

/* El botón del checkout no se deshabilita sin tarjeta: dice «Proceder
   al pago» y lleva a los métodos de pago, donde se agrega la primera.
   Primer cobra esa primera tarjeta al guardarla, así que de ahí ya no
   se vuelve al checkout. */
/* Un pago de servicio se paga, no se compra: el botón, el sello y el
   toast lo dicen. Cuenta solo si la orden es nada más eso. */
function isServicePayment(keys) {
  return keys.length > 0 && keys.every((key) => isSvcKey(key));
}

function checkoutBuyButton(checkoutCard, toCard, label = "Comprar") {
  if (checkoutCard || toCard <= 0) {
    return `<button class="btn btn-primary summary-btn" data-action="pay" type="button">${label}</button>`;
  }
  return `<button class="btn btn-primary summary-btn" data-action="open-methods" type="button">Proceder al pago</button>`;
}

/* ── Métodos de pago (99105:41588) ──────────────────────── */
function screenMethods(state) {
  /* La misma pantalla que Métodos de pago de Mi billetera: la tarjeta de
     pago arriba y la lista para elegir, sin la card de OKY Cash ni su
     fila —OKY Cash se marca en el checkout—. Lo único que cambia
     viniendo de una compra es el botón de abajo, que vuelve a pagar. */
  const timer = V3_ROUTE;
  const due = orderDue(state);
  /* Sin tarjeta el pago solo sale si OKY Cash cubre todo. */
  const canPay = Boolean(selectedCardOf(state)) || (state.okyCashEnabled && due <= 0);
  /* En /miscompras lo que se le cobra al método elegido va en su fila
     (si OKY Cash paga una parte, solo lo que le toca a la tarjeta), así
     que el botón ya no lo repite: solo dice «Ir a pagar». En las otras
     rutas el botón sigue llevando el monto. */
  const split = orderCash(state) > 0 && due > 0;
  const ctaLabel = V3_ROUTE ? "Ir a pagar" : split ? `Pago con tarjeta - ${money(due)}` : `Ir a pagar - ${money(due)}`;
  return `
    ${statusBar()}
    ${titledHeader(timer ? "Mi billetera" : "Métodos de pago")}
    ${/* La pestaña de OKY Cash se mira aquí mismo, sin salir de la
         compra: así el botón de pagar no se pierde. */ ""}
    ${timer && !APPLE_ROUTE ? cashSoloSeg(state, state.methodsTab === "cash" ? "cash" : "methods") : ""}
    ${timer && state.methodsTab === "cash" ? okyCashActivity(state) : cashSoloMethods(state, { charge: timer ? due : 0 })}
    ${/* Sin tarjetas y con algo que cobrar, el botón del vacío ya agrega
         y paga: un «Ir a pagar» apagado abajo solo confundía. */ ""}
    ${
      !canPay && !selectedCardOf(state)
        ? ""
        : `<div class="oky-flow-cta-bar">
      <button class="btn btn-primary btn-large" data-action="confirm-methods" type="button"${canPay ? "" : " disabled"}>
        ${ctaLabel}
      </button>
    </div>`
    }
    ${navbar("", state)}
  `;
}

/* ── Double Dash · OA-561 (fase 1: GT y pago de servicios) ──
   Mientras «No cerrar app» procesa un pago de EEGSA, la orden queda
   abierta un rato para sumarle cosas en un toque. Con un pago de
   servicio: los otros recibos que los recordatorios ya saben que están
   por pagar (pagas la luz de Aracely y de una vez la de Daniel). Con
   vales o productos de GT: 2–3 productos para la misma persona. El tiempo vive dentro del botón, como el «Looks good»
   de Uber Eats: la barra se llena sola y «No, gracias» deja avanzar antes.
   Un solo cobro al cerrarse la ventana (opción A): lo agregado entra a
   la misma orden, al recibo y al Historial. Solo en /miscompras.
   ?dash=SEG cambia la ventana para demos; ?dash=0 la apaga. */
const DASH_WINDOW_MS = (() => {
  const raw = new URLSearchParams(typeof location === "undefined" ? "" : location.search).get("dash");
  /* 30 s: con 25 quedaba muy poco para leer la lista y decidir. */
  if (raw === null || raw === "" || Number.isNaN(Number(raw))) return 30000;
  return Math.max(0, Number(raw)) * 1000;
})();

/* Tras «Siguiente» en el mini, la segunda vuelta es más corta: 20 s. */
const DASH_RETRY_MS = Math.min(20000, DASH_WINDOW_MS);

/* La ventana de esta vuelta: 30 s la primera, 20 s tras «Siguiente». */
const dashWindow = (dash) => dash.windowMs || DASH_WINDOW_MS;

/* Cross-selling: vales de monto (logo + «Vale QX») y comida con foto.
   Mismos filtros que OA-554: de GT, con stock y que no estén ya en la
   orden. Este es el catálogo de lo que se puede recomendar; qué se
   enseña depende de la marca que se compró (DASH_RECS). */
const DASH_PICKS = [
  { key: "gua-pollocampero", q: 50 },
  /* Con precio anterior: así se ve cómo luce un producto en oferta. */
  { key: "mcd-cajita", was: 6.5 },
  { key: "gua-dominos", q: 75 },
  { key: "gua-burgerking", q: 50 },
  { key: "gua-pollogranjero", q: 50 },
  { key: "gua-ihop", q: 75 },
  { key: "mcd-mcnuggets" },
  { key: "mcd-combo" },
  { key: "mcd-cuarto" },
  { key: "mcd-pollo" },
  { key: "mcd-familiar" },
];

/* Recomendaciones por marca: unas con 1 solo item y otras con 2 (un
   producto y un vale, o dos de lo mismo). La clave es lo que se compró;
   los productos de McDonald's comparten la suya («mcd»).
   · Recarga de Claro (clave «tigo») → 1: la Cajita Feliz de McDonald's.
   · Vale de Pollo Campero → 2: un producto (McNuggets) y un vale (Domino's).
   · EEGSA → 2, con el Domino's que falla (demo de la orden mixta). */
const DASH_RECS = {
  tigo: ["mcd-cajita"],
  "gua-pollocampero": ["mcd-mcnuggets", "gua-dominos"],
  eegsa: ["mcd-cajita", "gua-dominos"],
  empagua: ["gua-pollocampero"],
  "gua-burgerking": ["gua-pollocampero"],
  "gua-pollogranjero": ["mcd-combo", "gua-ihop"],
  "gua-ihop": ["mcd-cuarto"],
  "gua-dominos": ["gua-burgerking", "mcd-pollo"],
  "gua-claro": ["gua-pollogranjero"],
  "gua-yayo": ["mcd-familiar", "gua-pollocampero"],
  mcd: ["gua-burgerking"],
};

const dashRecKey = (productKey) => (productKey.startsWith("mcd-") ? "mcd" : productKey);

/* Manda la primera marca de la orden que tenga recomendaciones. */
function dashRecsFor(cart) {
  for (const item of cart) {
    const recs = DASH_RECS[dashRecKey(item.productKey)];
    if (recs) return recs;
  }
  return [];
}

/* Dos casos, nunca juntos (la pantalla con los dos era mucho):
   · Pagas un servicio (EEGSA) → solo los otros recibos por pagar.
   · Compras vales o productos de GT, sin servicio → solo productos.
   Si en ese caso no hay nada que ofrecer, queda el «No cerrar app» de
   siempre. */
const DASH_MAX_BILLS = 3;

function dashModeOf(state) {
  if (!MISCOMPRAS_ROUTE || DASH_WINDOW_MS <= 0 || !state.cart.length) return "";
  if (!state.cart.every((item) => (PRODUCTS[item.productKey] || {}).country === "gua")) return "";
  const bills = state.cart.filter((item) => isSvcKey(item.productKey));
  if (bills.length) {
    /* En servicios el cross ofrece OKY Vales y comida (como en vales).
       El cross de otros recibos queda solo para el demo de Byron (el
       pago que falla): pagando su luz se suman otros recibos y sale la
       orden mixta, Exitosas / Fallidas. */
    const byron = bills.some((item) => item.corr === SVC_FAIL_CORR);
    if (byron) return dashBillCorrs(state).length ? "svc" : "";
    return dashPicksFor(state.cart).length ? "shop" : "";
  }
  return dashPicksFor(state.cart).length ? "shop" : "";
}

/* Los recibos por pagar que no van ya en esta orden. */
function dashBillCorrs(state) {
  const inOrder = state.cart.map((item) => item.corr).filter(Boolean);
  return svcDueCorrs(state).filter((corr) => !inOrder.includes(corr)).slice(0, DASH_MAX_BILLS);
}

function dashPicksFor(cart) {
  const inOrder = cart.map((item) => item.productKey);
  return dashRecsFor(cart)
    .map((key) => DASH_PICKS.find((p) => p.key === key))
    .filter((p) => p && PRODUCTS[p.key] && !inOrder.includes(p.key))
    .slice(0, 2);
}

const dashPicks = (state) => dashPicksFor(state.cart.slice(0, state.dash.base));

/* Lo que cuesta un pick: el vale en dólares o el precio del producto. */
const dashPickUsd = (pick) => (pick.q ? toUsd(pick.q) : PRODUCTS[pick.key].price);

const dashHas = (state, test) => state.cart.some((item, i) => i >= state.dash.base && test(item));

/* Lo que ya corrió de la ventana; en pausa se queda donde se pausó. */
function dashElapsed(dash) {
  return Math.min((dash.pausedAt || Date.now()) - dash.start, dashWindow(dash));
}

/* «0:14»: la cuenta del botón. */
function dashClock(msLeft) {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function dashBillRow(state, acc) {
  const accIn = dashHas(state, (item) => item.corr === acc.corr);
  return `
      <div class="oky-dash-bill${accIn ? " is-added" : ""}">
        <div class="oky-dash-bill-logo"><img src="${PRODUCTS.eegsa.art}" alt="" /></div>
        <div class="oky-dash-bill-text">
          <p class="oky-dash-bill-title">${escapeHtml(acc.alias)}</p>
          <p class="oky-dash-bill-sub">${accIn ? "Se suma" : "Por pagar"} · <span class="oky-dash-bill-amount">${quetzalOf(acc.nextBill)}</span></p>
        </div>
        <button class="btn ${accIn ? "btn-outlined" : "btn-primary"} btn-medium oky-dash-bill-cta" data-action="dash-bill"
          data-corr="${acc.corr}" type="button" aria-pressed="${accIn ? "true" : "false"}"
          aria-label="${accIn ? `Quitar ${escapeHtml(acc.alias)}` : `Pagar ${escapeHtml(acc.alias)}, ${quetzalOf(acc.nextBill)}`}">
          ${accIn ? `<i class="fa-solid fa-check" aria-hidden="true"></i> Agregado` : "Pagar"}
        </button>
      </div>`;
}

function dashOffers(state) {
  const dash = state.dash;
  if (dash.mode === "svc") {
    const accounts = dash.corrs.map((corr) => state.svc.accounts[corr]).filter(Boolean);
    return `
    <div class="oky-dash-body">
      <p class="oky-dash-overline">También tienes por pagar</p>
      ${accounts.map((acc) => dashBillRow(state, acc)).join("")}
    </div>
  `;
  }
  /* El encabezado dice para quién es lo que se agrega: va a la misma
     persona que se eligió en «¿Para quién es?» del checkout (la del pago
     de servicio, o la de la orden de vales), o a ti si fue «Para mí». */
  const picks = dashPicks(state);
  const bill = state.cart.slice(0, dash.base).find((item) => item.corr);
  const who = bill ? svcItemRecipient(state, bill) : recipientOf(state);
  /* El beneficiario se resalta con el emoji de Para mí / Para otros,
     el mismo de la agenda y de Mis compras. */
  const forWho = `<span class="oky-dash-for">${who.self ? EMOJI_SELF : EMOJI_OTHERS}<span>${
    who.self ? "ti" : escapeHtml(who.name.split(" ")[0])
  }</span></span>`;
  return `
    <div class="oky-dash-body">
      <p class="oky-dash-overline">Algo más para ${forWho}</p>
      <div class="oky-dash-picks${picks.length === 1 ? " is-one" : ""}">
        ${picks
          .map((pick) => {
            const product = PRODUCTS[pick.key];
            const on = dashHas(state, (item) => item.productKey === pick.key);
            const title = product.label;
            /* Un producto (comida) no dice de qué marca es: la foto de 6
               hamburguesas no cuenta que son de McDonald's. Va el logo de
               la marca en la esquina superior izquierda de la foto, chico
               y en su proporción de tarjeta, como en Ofertas. Los vales ya
               son el logo, así que no lo llevan. */
            const brand = product.food && product.brand ? BRANDS[product.brand] : null;
            const brandLabel = brand ? ` de ${brand.label}` : "";
            return `
          ${/* Toda la card agrega (o quita), no solo el botón. El botón
               sigue siendo el control para teclado y lector de pantalla. */ ""}
          <article class="oky-dash-pick${on ? " is-added" : ""}${product.food ? " is-photo" : ""}"
            data-action="dash-pick" data-product="${pick.key}">
            <div class="oky-dash-pick-media"><span class="oky-dash-pick-frame"><img src="${product.art}" alt="" />${
              brand ? `<span class="oky-dash-pick-brand"><img src="${brand.art}" alt="${escapeHtml(brand.label)}" /></span>` : ""
            }</span></div>
            ${pick.q ? `<span class="oky-dash-pick-chip">Vale Q${bigQuetzal(pick.q)}</span>` : ""}
            <p class="oky-dash-pick-title">${escapeHtml(title)}</p>
            <p class="oky-dash-pick-price">${money(dashPickUsd(pick))}${
              pick.was ? `<span class="oky-dash-pick-was"><span class="sr-only">antes </span>${money(pick.was)}</span>` : ""
            }</p>
            <button class="btn ${on ? "btn-primary" : "btn-outlined"} btn-small oky-dash-pick-cta" data-action="dash-pick"
              data-product="${pick.key}" type="button" aria-pressed="${on ? "true" : "false"}"
              aria-label="${on ? "Quitar" : "Agregar"} ${escapeHtml(title)}${escapeHtml(brandLabel)}${pick.q ? ` de Q${bigQuetzal(pick.q)}` : ""}">
              ${on ? `<i class="fa-solid fa-check" aria-hidden="true"></i> Agregado` : "Agregar"}
            </button>
          </article>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

/* Lo que dice el cierre de la ventana sigue al botón que estaba en
   pantalla, para que se lea como su continuación:
   · Sin agregados (tocó «No, gracias» o se acabó el tiempo): «Listo,
     vamos a tu compra…». Da igual cómo cerró: el resultado es el mismo y
     lo original ya estaba pagado.
   · Con agregados y tocó «Pagar lo agregado»: «Pagando lo agregado…».
   · Con agregados y se acabó el tiempo: «Se acabó el tiempo» y, abajo,
     «Pagando lo agregado…». Ahí no tocó nada y se le cobra igual: el aviso va
     primero para que el cobro no lo agarre por sorpresa. */
function dashClosingText(state) {
  const dash = state.dash;
  if (!dashHas(state, () => true)) return "Listo, vamos a tu compra…";
  /* En dos líneas: en una sola se partía en «Pagando lo / agregado…». */
  return dash.closedBy === "timeout" ? "Se acabó el tiempo<br />Pagando lo agregado…" : "Pagando lo agregado…";
}

/* El pie de la ventana: cuánto se suma y el botón con el tiempo. La
   barra se dibuja con una animación CSS que arranca atrasada lo que ya
   pasó, así que repintar al agregar algo no la reinicia. */
function dashFooter(state) {
  const dash = state.dash;
  const elapsed = dashElapsed(dash);
  const paused = Boolean(dash.pausedAt);
  const added = state.cart.length - dash.base;
  const capped = dash.mode === "shop" && added > 0 && cartServiceCount(state) >= SERVICE_FEE_STEPS.length;
  return `
    <div class="oky-dash-footer">
      ${/* El total que se va a cobrar (la línea TOTAL del Summary Box del
           checkout), no lo que se suma: así no hay que hacer cuentas. Ya
           descuenta lo pagado con OKY Cash. */ ""}
      <div class="summary-row summary-row-total oky-dash-total" id="oky-dash-sum">
        <span class="summary-label-strong">TOTAL</span>
        <span class="summary-label-strong">${money(orderDue(state))}</span>
      </div>
      ${
        /* Con productos, si lo agregado lleva la orden al tope del costo
           por servicio, sale la barra de ahorro del checkout con el mismo
           copy y el mismo cálculo: «¡Ahorro total! $X». */
        capped
          ? `<div class="oky-flow-savebar is-bar oky-dash-savebar" id="oky-dash-cap"><i class="fa-solid fa-tag" aria-hidden="true"></i>&nbsp;¡Ahorro total! ${money(orderSavings(state))}</div>`
          : ""
      }
      ${/* Sin pausa: el tiempo corre hasta «No, gracias» o hasta acabarse. */ ""}
      <div class="oky-dash-cta-wrap${paused ? " is-paused" : ""}">
        <button class="btn btn-primary btn-large oky-dash-cta" data-action="dash-done" type="button"
          aria-describedby="oky-dash-sum${capped ? " oky-dash-cap" : ""}"
          style="--dash-ms:${dashWindow(dash)}ms;--dash-at:-${elapsed}ms;--dash-p:${elapsed / dashWindow(dash)}">
          <span class="oky-dash-cta-fill" aria-hidden="true"></span>
          ${/* Lo de la orden ya se pagó (su check en el timeline): el
               botón cobra solo lo que se sumó aquí. «Pagar todo» se leía
               como volver a pagar la electricidad. */ ""}
          <span class="oky-dash-cta-label">${added ? "Pagar lo agregado" : "No, gracias"}</span>
          <span class="oky-dash-cta-time" aria-hidden="true">${dashClock(dashWindow(dash) - elapsed)}</span>
        </button>
      </div>
    </div>
  `;
}

/* ── Processing (99140:56017) ───────────────────────────── */
function screenProcessing(state) {
  const dash = state.dash;
  /* El timeline es todo lo que se va a pagar: en el Double Dash, lo que
     se agrega abajo entra aquí como un check más y sale si se quita. */
  const rows = state.cart.map((item, i) => ({
    key: item.corr || item.productKey,
    /* Un pago de servicio se nombra como su cuenta («Electricidad de Marisol»),
       haya o no Double Dash: es lo que la persona reconoce. */
    /* Un número nuevo, todavía sin cuenta, se nombra como en el
       checkout: «Agua de Erick», no «EMPAGUA». */
    name: item.corr ? svcCheckoutTitle(state, item.corr) : PRODUCTS[item.productKey].label,
    time: `7:${String(18 + i).padStart(2, "0")} PM`,
    /* El check verde es solo para lo que se confirmó en el checkout con
       «Comprar» o «Pagar». Lo que se suma en el Double Dash todavía se
       está agregando: spinner morado con su ghost gris detrás. */
    pending: Boolean(dash) && i >= dash.base,
  }));

  return `
    ${
      /* El Double Dash (completo o mini, servicios o vales) se ve siempre
         encima del checkout, no de una pantalla en blanco: detrás queda
         el checkout real, con lo agregado ya en su carrusel y su total. */
      dash ? `<div class="oky-dash-behind" aria-hidden="true" inert>${dashBehind(state)}</div>` : `${statusBar()}${titledHeader("")}`
    }
    ${/* En el Double Dash tocar fuera no hace nada: salir es muy fácil y
         rompe la conversión. La única salida es deslizar al mini y
         «Ir atrás». */ ""}
    <div class="modal-molecule-backdrop${dash ? " is-dash-backdrop" : ""}" style="position:absolute;inset:0;z-index:15"></div>

    ${dash && dash.mini && !dash.closing ? dashMiniSheet(state) : `
    <section class="oky-flow-wait${dash ? " is-dash" : ""}">
      ${/* Sin barrita gris ni gesto de deslizar: el modal del cross-selling
           no se minimiza ni se pausa. Se sale con «No, gracias» o al acabarse
           el tiempo. */ ""}
      ${
        /* En el Double Dash el título vende (bien chapín), solo. */
        dash
          ? `<h2 class="oky-flow-wait-title">${
              /* Con servicios no se vende nada: son recibos que ya tiene
                 pendientes, así que se pregunta por pagarlos. */
              dash.mode === "svc" ? "¿Pagas todo de una vez?" : "¿Le mandás algo más?"
            }</h2>`
          :`<h2 class="oky-flow-wait-title">No cerrar app</h2>`
      }
      <div class="oky-flow-timeline">
        ${rows
          .map(
            (row) => `
          <div class="oky-flow-timeline-row${row.pending ? " is-pending" : ""}${dash && dash.justAdded === row.key ? " is-new" : ""}">
            ${
              row.pending
                ? `<span class="oky-flow-timeline-icon oky-flow-timeline-loader" role="img" aria-label="Agregando"></span>`
                : `<img class="oky-flow-timeline-icon" src="oky-check-3d.png" alt="" />`
            }
            <p class="oky-flow-timeline-name">${row.name}</p>
            <p class="oky-flow-timeline-time">${row.time}</p>
          </div>
        `,
          )
          .join("")}
      </div>
      ${dash ? dashOffers(state) : ""}
      ${
        dash && !dash.closing
          ? dashFooter(state)
          : `<div class="oky-flow-wait-footer" role="status">
        <img class="oky-flow-spinner" src="oky-spinner.svg" alt="" />
        <span>${dash ? dashClosingText(state) : "Redireccionando…"}</span>
      </div>`
      }
    </section>`}
  `;
}

/* El checkout que se ve detrás del Double Dash. En pausa (mini, o
   completo con pausa) se ve como era antes del cross: solo la card
   original, sin el carrusel de lo agregado y con sus totales. */
function dashBehind(state) {
  const dash = state.dash;
  if (!dash.pausedAt) return screenCheckout(state);
  const cart = state.cart.slice(0, dash.base);
  return screenCheckout({ ...state, cart, checkoutIndex: Math.min(state.checkoutIndex || 0, Math.max(cart.length - 1, 0)) });
}

/* El mini del Double Dash: lo que queda al deslizar hacia abajo. Una
   estado («Tu pago está en pausa»), qué se pierde al ir atrás y dos
   salidas lado a lado (50/50): «Ir atrás» y «Siguiente». El tiempo va en pausa. «Ir atrás» es la única salida
   al checkout (tocar fuera o deslizar abajo no hacen nada); arriba → el
   modal completo, con el tiempo desde cero. Igual en servicios y vales. */
function dashMiniSheet(state) {
  const dash = state.dash;
  return `
    <section class="oky-flow-wait is-dash is-mini" role="dialog" aria-modal="true" aria-labelledby="oky-dash-mini-title">
      <button class="oky-dash-grabber" data-action="dash-full" type="button" aria-label="Ver más"><span aria-hidden="true"></span></button>
      <h2 class="oky-dash-mini-title" id="oky-dash-mini-title">Tu pago está en pausa</h2>
      <p class="oky-dash-mini-note">Si vas atrás, se quita lo que agregaste</p>
      <div class="oky-dash-mini-actions">
        ${/* Izquierda, secundaria: ir atrás (al checkout, sin lo agregado).
             Derecha, primaria: «Siguiente», al modal completo sin lo
             agregado y con 20 s. Igual en servicios y vales. */ ""}
        <button class="btn btn-outlined btn-large" data-action="dash-back" type="button">Ir atrás</button>
        <button class="btn btn-primary btn-large" data-action="dash-pay-one" type="button">Siguiente</button>
      </div>
    </section>
  `;
}

/* El pie del acuse: volver al wallet y, si la compra dejó algo, la
   píldora con el saldo nuevo. Va fijo abajo en las dos versiones de la
   pantalla —la pila y la card suelta—. */
/* Ya no hay pie en el acuse: lo que llevaba —el wallet y la píldora—
   se subió a la cabecera, que es donde no le quita sitio al código ni
   a su botón de canje. Se deja la función devolviendo nada para no
   tocar las dos pantallas que la llaman. */
/* El pie de la poscompra (vale suelto o pila, USA, Guatemala y
   servicios): en la exitosa «Ver detalle» + «Mis compras»; en la fallida
   «¿Qué pasó?». */
function orderMarketOf(state) {
  const first = (state.lastOrder || [])[0];
  return first ? countryOfSection(sectionOfVoucher(first.productKey)) : "US";
}

/* Una sola marca en la orden: el acuse enseña el vale y no la pila. */
function orderIsSingle(state) {
  return new Set((state.lastOrder || []).map((p) => brandKeyOf(p.productKey))).size === 1;
}


/* Solo en /miscompras y solo en la pestaña Para otros: el vale
   abierto desde ahí lleva abajo "Mandale foto", el mismo aviso por WhatsApp de la poscompra, pensado
   para mandarle el vale a quien lo va a usar. Lo de Para mí (las gift
   cards de USA) se queda solo con "Marcar como usado", y en /usa y
   /latam (Mi wallet) no va. */
function sendPhotoBar(brand, id = "") {
  return `
    <div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="send-photo" data-label="${brand}" data-id="${id}" type="button">
        <i class="fa-solid fa-camera" aria-hidden="true"></i> Mandale foto
      </button>
    </div>
  `;
}

/* Pie del vale de Apple en el post checkout: «Mandale foto», que aquí
   sale solo por WhatsApp (AGC-08), sin la hoja genérica de compartir. */
function appleNotifyFoot(id = "") {
  return `
    <div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="gift-sheet" data-id="${id}" type="button">
        <i class="fa-solid fa-camera" aria-hidden="true"></i> Mandale foto
      </button>
    </div>
  `;
}

/* Exitosa: «Ver detalle» (secundario, abre el detalle de la compra) +
   «Mis compras» (primario, la pantalla de las bolsas de arriba). 50/50.
   Igual con un solo vale o con pila: es la única entrada al detalle. */
function purchaseFoot() {
  return `
    <div class="oky-flow-cta-bar is-order-voucher oky-flow-paydetail-bar">
      <button class="btn btn-outlined btn-large" data-action="svc-pay-detail" type="button">Ver detalle</button>
      <button class="btn is-lead btn-large" data-action="nav:wallet" type="button">${WALLET_NAME}</button>
    </div>
  `;
}

/* Fallida: no hay recibo ni detalle, solo «¿Qué pasó?». */
function purchaseFailedFoot() {
  return `
    <div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="svc-what" type="button">¿Qué pasó?</button>
    </div>
  `;
}

/* ── Cabecera del acuse ──────────────────────────────────
   Recién pagado no hay a dónde volver atrás —la compra ya está hecha—,
   así que la flecha deja su sitio a lo que sí se hace desde aquí: ir al
   wallet a ver lo comprado, mirar lo que dejó la compra, o salir a la
   tienda. Las tres cosas caben en la cabecera y liberan el pie, que es
   donde estorbaban: lo que hay que ver es el código y su botón.

   En medio va lo que esta compra dejó: ganando OKY Cash, la píldora
   aqua con la cifra, que lleva a su pestaña. Sin nada que celebrar
   —Guatemala, o una compra sin cashback— el medio queda vacío. Ni
   recibo ni casa: la casa ya está en la navbar. A la derecha queda un
   hueco del ancho del icono para que la píldora siga centrada, que es
   donde la espera la animación de "Ganaste". */
/* La poscompra de un pago de servicio que falló (la demo de Byron). */
const svcFailed = (state) => state.lastOrder.length > 0 && state.lastOrder.every((p) => p.failed);
/* Orden mixta: varios pagos y alguno falló (Byron + los que se sumaron
   en el Double Dash). La poscompra se parte en Exitosas / Fallidas. */
const orderMixed = (state) => state.lastOrder.some((p) => p.failed) && state.lastOrder.some((p) => !p.failed);

/* Toast de vale en proceso (MARS HIS-33): amarillo, con el reloj y
   «Compra en proceso». */
function processingToast(extra = "") {
  return `<div class="oky-flow-toast is-warning${extra}" role="status">
    <i class="fa-regular fa-clock" aria-hidden="true"></i>
    <span>Compra en proceso</span>
  </div>`;
}

/* Pie del vale en proceso (HIS-33): todavía no hay código que mandar,
   así que va solo «Ayuda» por WhatsApp. */
function processingFoot() {
  return `
    <div class="oky-flow-cta-bar is-order-voucher oky-flow-paydetail-bar is-processing-foot">
      <button class="btn btn-primary btn-large oky-flow-paydetail-help" type="button">
        <img src="oky-whatsapp-ayuda.png" alt="" /> Ayuda
      </button>
    </div>
  `;
}

function purchaseHeader(state, { stack = false } = {}) {
  const earned = state.lastEarned > 0;
  /* En la pila (dos o más vales) sin OKY Cash ganado el centro lleva el
     título «Tus compras», como en PGT-06; la pastilla, si se ganó, sigue
     mandando. */
  const stackTitle = V3_ROUTE && stack && !earned && !svcFailed(state);
  /* Todo lo comprado sigue en proceso (Tigo solo): el toast amarillo de
     «Compra en proceso» en vez del de compra exitosa. */
  const allProcessing = state.lastOrder.length > 0 && state.lastOrder.every(isProcessing);
  return `
    <header class="oky-flow-header is-purchase${stackTitle ? " is-mixed" : ""}">
      <button class="oky-flow-header-icon oky-flow-purchase-wallet" data-action="nav:wallet"
        type="button" aria-label="${WALLET_NAME}">
        <img src="${WALLET_ICON}" alt="" />
        ${
          hasNewVouchers(state)
            ? `<span class="header-icon-indicator-dot${beaconOf(state) === "wallet" ? " is-pulsing" : ""}"></span>`
            : ""
        }
      </button>

      ${
        earned
          ? `<button class="oky-flow-purchase-badge is-cash${state.pillArrive ? " is-arriving" : ""}" data-action="nav:okycash" type="button"
              aria-label="${money(state.okyCashBalance)} disponible en OKY Cash">
              <img src="oky-cash-coin.png" alt="" />
              ${/* El saldo, no lo ganado: la animación ya contó cuánto se
                   ganó; lo que queda arriba es con cuánto se cuenta. */ ""}
              <span>${money(state.okyCashBalance)} <span class="oky-flow-purchase-badge-note">disponible</span></span>
            </button>`
          : svcFailed(state)
            ? /* Pago fallido (F08-44): el toast en rojo con «¿Qué pasó?»,
                 que abre el mismo modal que el botón de abajo. */
              `<div class="oky-flow-toast is-error is-header" role="alert">
              <i class="fa-regular fa-circle-xmark" aria-hidden="true"></i>
              <span>Pago fallido</span>
              <button class="oky-flow-toast-link" data-action="svc-what" type="button">¿Qué pasó?</button>
            </div>`
            : stackTitle
            ? `<h1 class="oky-flow-mixed-title">Tus compras</h1>`
            : /* Sin OKY Cash ganado (Guatemala, o una compra que no da
               cashback), en el mismo sitio va el toast de compra
               exitosa. Los dos nunca conviven. */
            allProcessing
            ? processingToast(" is-header")
            : `<div class="oky-flow-toast is-success is-header" role="status">
              <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
              <span>${isServicePayment(state.lastOrder.map((p) => p.productKey)) ? "Pago exitoso" : "Compra exitosa"}</span>
            </div>`
      }

      ${
        /* El recibo va en la poscompra exitosa, mixta o en proceso y
           abre el recibo en el webview (para verlo o descargarlo). Si
           todo falló no hay recibo: en su lugar va el ícono del detalle
           de la compra (rectangle-list light), que abre esa pantalla; abajo,
           solo «¿Qué pasó?». Todo en proceso (Tigo solo) sigue el mismo
           patrón: el ícono del detalle arriba y abajo solo «Ayuda». */
        state.lastOrder.length && (svcFailed(state) || allProcessing)
          ? `<button class="oky-flow-header-icon oky-flow-purchase-detail" data-action="svc-pay-detail" type="button" aria-label="Ver detalle de la compra">${DETAIL_SVG}</button>`
          : state.lastReceipt && state.lastOrder.length
          ? `<button class="oky-flow-header-icon oky-flow-purchase-invoice" data-action="open-invoice" type="button" aria-label="Ver recibo">${RECEIPT_SVG}</button>`
          : `<span class="oky-flow-header-icon oky-flow-header-spacer" aria-hidden="true"></span>`
      }
    </header>
  `;
}

/* La animación de "Ganaste" se cuadra con la pastilla de la cabecera,
   que hace de ranura de alcancía: las monedas nacen justo debajo de
   ella —ocultas por encima de la línea de la ranura— y caen desde ahí.
   El dotLottie trae las caídas desde y=245 de un lienzo de 360x800, y
   la pastilla cae más arriba o más abajo según el alto de la pantalla,
   así que se mide y se reescribe el punto de partida. En pantallas
   bajas, además, la pila de abajo sube lo que haga falta para no
   cortarse. */
const WIN_COMP = { w: 360, h: 800, spawn: 245, coinHalf: 72, floor: 16 };

function fitWinAnimation(stage) {
  const data = OKY_CASH_WIN_ANIMATION;
  const frame = stage.closest(".oky-flow-frame");
  /* La pastilla de debajo, no la de la animación: la de encima entra
     escalándose y su caja todavía no está en su tamaño final. */
  const pill = frame && frame.querySelector(".oky-flow-scroll .oky-flow-header.is-purchase .oky-flow-purchase-badge.is-cash");
  if (!pill) return data;
  const box = stage.getBoundingClientRect();
  const slot = pill.getBoundingClientRect();
  if (!box.width || !box.height) return data;

  /* Lo mismo que hace "xMidYMid slice": escala para cubrir y centra. */
  const s = Math.max(box.width / WIN_COMP.w, box.height / WIN_COMP.h);
  const offX = (box.width - WIN_COMP.w * s) / 2;
  const offY = (box.height - WIN_COMP.h * s) / 2;
  const toCompX = (x) => (x - box.left - offX) / s;
  const toCompY = (y) => (y - box.top - offY) / s;

  const slotX = toCompX(slot.left + slot.width / 2);
  /* La boca de la ranura es su línea media: por encima la moneda está
     dentro y no se ve; por debajo sale, pasando por delante de la mitad
     baja de la ranura (las monedas van en una capa más alta). */
  const mouth = slot.top + slot.height / 2;
  const lineY = toCompY(mouth);
  const spawnY = lineY - WIN_COMP.coinHalf;
  /* Y la pila no pasa del borde de abajo. */
  const lowest = toCompY(box.bottom - WIN_COMP.floor) - WIN_COMP.coinHalf;

  const fit = JSON.parse(JSON.stringify(data));
  let deepest = 0;
  fit.layers.forEach((layer) => {
    const p = layer.ks && layer.ks.p;
    if (!p) return;
    const points = p.a ? p.k.map((k) => k.s) : [p.k];
    points.forEach((pt) => {
      if (pt && pt[1] > WIN_COMP.spawn) deepest = Math.max(deepest, pt[1]);
    });
  });
  const lift = Math.max(0, deepest - lowest);
  fit.layers.forEach((layer) => {
    const p = layer.ks && layer.ks.p;
    if (!p) return;
    const points = p.a ? p.k.map((k) => k.s) : [p.k];
    points.forEach((pt) => {
      if (!pt) return;
      pt[0] = slotX;
      pt[1] = pt[1] === WIN_COMP.spawn ? spawnY : pt[1] - lift;
    });
  });

  /* Lo que está por encima de la ranura no se ve: así la moneda sale
     de la pastilla en vez de aparecer encima de ella. */
  const cut = ((mouth - box.top) / box.height) * stage.offsetHeight;
  stage.style.clipPath = `inset(${Math.max(0, cut)}px 0 0 0)`;
  return fit;
}

/* El sello de compra exitosa y la animación del cashback, que se pintan
   encima de lo que haya debajo. */
function purchaseOverlays(state, { celebrate = false, cashWin = false } = {}) {
  return `
    ${
      celebrate
        ? `<div class="oky-flow-celebration" data-action="dismiss-celebration" role="button" tabindex="0">
            <div class="oky-flow-celebration-confetti" data-role="celebration-confetti"></div>
            <div class="oky-flow-stamp-group">
              <img class="oky-flow-stamp" src="oky-stamp-exitosa.png" alt="" />
              <p class="oky-flow-stamp-label">${isServicePayment(state.lastOrder.map((p) => p.productKey)) ? "Pago exitoso" : "Compra exitosa"}</p>
              ${/* El sello solo confirma el pago: lo ganado lo cuenta la
                   animación de "Ganaste", que trae la pastilla a su sitio
                   de la cabecera casi al final. */ ""}
            </div>
          </div>`
        : ""
    }

    ${
      cashWin
        ? `<div class="oky-flow-cashwin" data-action="dismiss-cashwin" role="button" tabindex="0">
            ${/* La pastilla de la cabecera se ve también encima de la
                 animación, en su sitio exacto: se pinta la misma
                 cabecera y solo se deja visible la pastilla. Cuando el
                 overlay se va —solo o al tocar— la de debajo está en el
                 mismo lugar, así que parece que se queda. */ ""}
            <div class="oky-flow-cashwin-top" aria-hidden="true">${statusBar()}${purchaseHeader(state)}</div>
            <div class="oky-flow-cashwin-stage" data-role="cashwin-lottie"></div>
            <div class="oky-flow-cashwin-copy">
              <p class="oky-flow-cashwin-kicker">Ganaste</p>
              <p class="oky-flow-cashwin-amount"><span>$</span>${state.lastEarned.toFixed(2)}</p>
              <p class="oky-flow-cashwin-label">en OKY Cash</p>
              <span class="oky-flow-cashwin-hint">Toca para continuar</span>
            </div>
          </div>`
        : ""
    }
  `;
}

/* ── Tus compras (99140:56031) + Success (99140:56018) ─── */
function screenPurchases(state, { celebrate = false, cashWin = false } = {}) {
  /* Comprando uno solo no hay pila que abrir: se enseña el vale ya
     abierto, que es a lo que se venía. La pila es para elegir entre
     varios, y con una sola era un paso de más. */
  /* Esta pantalla es el acuse de la compra que se acaba de hacer, no
     un histórico: sale de state.lastOrder. Lo que acumula todas las
     gift cards es Mi wallet, que lee state.purchases. */
  const byBrand = [];
  state.lastOrder
    .slice()
    .reverse()
    .forEach((p) => {
      const brand = brandKeyOf(p.productKey);
      const found = byBrand.find((b) => b.brandKey === brand);
      if (found) found.count += 1;
      else byBrand.push({ key: p.productKey, id: p.id, count: 1, ...PRODUCTS[p.productKey], brandKey: brand });
    });

  /* La pila es para elegir entre varias, así que empieza en dos. Con
     una sola card se enseña el vale, lleve las unidades que lleve: tres
     hamburguesas de la misma marca son una card en la pila, y tocarla
     abría lo único que había. Desde el vale se pasan las tres con el
     carrusel. */
  /* Orden mixta (7600 · 102454:16653): primero se entregan y se
     celebran las exitosas; las fallidas quedan en su pestaña. */
  if (orderMixed(state)) return screenPurchasesMixed(state, { celebrate, cashWin });

  if (byBrand.length === 1) {
    /* Cuál de los de la orden se está mirando lo lleva el estado y no
       este render: la pantalla sigue siendo "Tus compras", así que los
       params están vacíos y las flechas no tenían de dónde saber en
       cuál están. Con un índice, el carrusel las recorre sin salirse
       del acuse. */
    const order = state.lastOrder;
    const at = clamp(state.orderIndex || 0, 0, Math.max(order.length - 1, 0));
    return screenVoucher(
      { ...state, params: { id: (order[at] || byBrand[0]).id } },
      { asPurchase: true, celebrate, cashWin },
    );
  }

  const list = byBrand;
  const earnedHere = state.lastEarned > 0;

  return `
    ${statusBar()}
    ${purchaseHeader(state, { stack: true })}

    <div class="oky-flow-section">
      ${
        list.length
          ? `<div class="oky-flow-stack">
              ${list
                .map(
                  (v) => {
                  const mark = stackMark(v);
                  if (isProcessingKey(v.key)) {
                    return `
                <button class="oky-flow-voucher is-processing${v.count > 1 ? " has-pile" : ""}"
                  data-action="open-purchase" data-id="${v.id}" type="button" aria-label="${v.label}, en proceso">
                  ${voucherPile(v.count)}
                  ${processingStackInner(v, state.lastOrder.find((p) => p.id === v.id))}
                </button>
              `;
                  }
                  return `
                <button class="oky-flow-voucher${v.count > 1 ? " has-pile" : ""}" style="background:${mark.bg};border-color:${mark.bg}"
                  data-action="open-purchase" data-id="${v.id}" type="button">
                  ${voucherPile(v.count)}
                  <img src="${mark.art}" alt="${v.label}" />
                  <span class="oky-flow-voucher-badge">${v.count}<i class="fa-solid fa-circle-check" aria-hidden="true"></i></span>
                </button>
              `;
                })
                .join("")}
            </div>`
          : `<p class="oky-flow-empty">Todavía no tienes compras.</p>`
      }
    </div>

    ${/* La pila lleva el mismo pie que el vale suelto. */ ""}
    ${svcFailed(state) ? purchaseFailedFoot() : purchaseFoot(state)}
    ${navbar("", state)}
    ${purchaseOverlays(state, { celebrate, cashWin })}
  `;
}

/* ── Poscompra mixta: plateau Exitosas / Fallidas ─────────
   Solo cuando la orden lleva más de un pago y alguno falló (en la
   demo, la luz de Byron). Arriba el título y el recibo; el plateau
   parte la orden; abajo «Ayuda» y «Ver detalle». */
function screenPurchasesMixed(state, { celebrate = false, cashWin = false } = {}) {
  const tab = state.orderTab === "fallidas" ? "fallidas" : "exitosas";
  const items = state.lastOrder.filter((p) => (tab === "fallidas" ? p.failed : !p.failed));
  const piles = [];
  items.forEach((p) => {
    const brand = brandKeyOf(p.productKey);
    const found = piles.find((b) => b.brandKey === brand);
    if (found) found.count += 1;
    else piles.push({ key: p.productKey, id: p.id, count: 1, ...PRODUCTS[p.productKey], brandKey: brand });
  });
  const tabs = [
    { key: "exitosas", label: "Exitosas", icon: "oky-plateu-exitosas.png" },
    { key: "fallidas", label: "Fallidas", icon: "oky-plateu-fallidas.png" },
  ];
  return `
    ${statusBar()}
    <header class="oky-flow-header is-purchase is-mixed">
      <button class="oky-flow-header-icon oky-flow-purchase-wallet" data-action="nav:wallet" type="button" aria-label="${WALLET_NAME}">
        <img src="${WALLET_ICON}" alt="" />
        ${hasNewVouchers(state) ? `<span class="header-icon-indicator-dot"></span>` : ""}
      </button>
      <h1 class="oky-flow-mixed-title">Tus compras</h1>
      <button class="oky-flow-header-icon oky-flow-purchase-invoice" data-action="open-invoice" type="button" aria-label="Ver recibo">${RECEIPT_SVG}</button>
    </header>
    <div class="oky-flow-section">
      <section class="plateu-molecule is-static is-default oky-flow-order-plateu" role="tablist" aria-label="Estado de los pagos">
        <div class="plateu-track is-static">
          ${tabs
            .map(
              (t) => `
          <button class="plateu-item${t.key === tab ? " is-on" : ""}" type="button" role="tab"
            data-action="order-tab" data-tab="${t.key}" aria-selected="${t.key === tab}">
            <div class="plateu-icon-wrap"><img class="plateu-icon" src="${t.icon}" alt="" /></div>
            ${t.key === tab ? `<span class="plateu-chip is-outlined">${t.label}</span>` : `<span class="plateu-label">${t.label}</span>`}
          </button>`,
            )
            .join("")}
        </div>
      </section>
      <div class="oky-flow-stack">
        ${piles
          .map((v) => {
            const mark = stackMark(v);
            if (tab !== "fallidas" && isProcessingKey(v.key)) {
              return `
        <button class="oky-flow-voucher is-processing${v.count > 1 ? " has-pile" : ""}"
          data-action="open-purchase" data-id="${v.id}" type="button" aria-label="${v.label}, en proceso">
          ${voucherPile(v.count)}
          ${processingStackInner(v, state.lastOrder.find((p) => p.id === v.id))}
        </button>`;
            }
            return `
        <button class="oky-flow-voucher${v.count > 1 ? " has-pile" : ""}${tab === "fallidas" ? " is-failed" : ""}" style="background:${mark.bg};border-color:${mark.bg}"
          data-action="open-purchase" data-id="${v.id}" type="button">
          ${voucherPile(v.count)}
          <img src="${mark.art}" alt="${v.label}" />
          <span class="oky-flow-voucher-badge">${v.count}${
            tab === "fallidas" ? `<i class="fa-solid fa-circle-xmark is-failed" aria-hidden="true"></i>` : `<i class="fa-solid fa-circle-check" aria-hidden="true"></i>`
          }</span>
        </button>`;
          })
          .join("")}
      </div>
    </div>
    <div class="oky-flow-cta-bar is-order-voucher oky-flow-paydetail-bar">
      <button class="btn btn-primary btn-large oky-flow-paydetail-help" type="button">
        <img src="oky-whatsapp-ayuda.png" alt="" /> Ayuda
      </button>
      <button class="btn btn-outlined btn-large" data-action="svc-pay-detail" type="button">Ver detalle</button>
    </div>
    ${navbar("", state)}
    ${purchaseOverlays(state, { celebrate, cashWin })}
  `;
}

/* La tarjeta de OKY Cash, con el saldo al día y el diseño elegido.
   Las tres pantallas que la pintan pasan por aquí. */
/* cta: acción del botón. null lo quita; false lo deja sin enlace, solo
   como rótulo. label pisa el texto por defecto. */
function okyCashCard(state, { balance, cta, label, edit = true } = {}) {
  const card = { ...findPaymentCard("Molecule/Payment Card/OKY Cash Black") };
  card.balance = { ...card.balance, value: (balance ?? state.okyCashBalance).toFixed(2) };

  /* Con el saldo en cero la tarjeta va sin botón: no hay actividad que
     ver y el "Conoce más" llevaba a una explicación que nadie pedía. */
  const amount = balance ?? state.okyCashBalance;
  const ctaLabel = label || (amount > 0 ? card.cta.label : "Conoce más");
  /* "Conoce más" ya no sale en ninguna variante, con o sin saldo:
     confundía —parecía llevar a la actividad y no llevaba a nada—. Los
     demás botones de la tarjeta (Ver actividad) se quedan. */
  card.cta =
    cta === null || amount <= 0 || /^Conoce m/i.test(ctaLabel)
      ? null
      : {
          ...card.cta,
          label: ctaLabel,
          action: cta === false ? "" : cta || "nav:okycash",
        };
  /* El lápiz abre el selector de diseño, y solo vive en la pestaña de
     OKY Cash del wallet. En métodos de pago se está eligiendo con qué
     pagar, no cambiando el aspecto de la tarjeta; el lápiz ahí era una
     salida a otra cosa en mitad de la compra. */
  if (edit) {
    card.editAction = "nav:carddesign";
    /* El lápiz va a la derecha: la izquierda es del vencimiento. */
    card.editSide = "right";
  } else {
    card.editIcon = null;
    card.editAction = null;
  }
  /* Abajo a la izquierda, cuándo vence el saldo; sin saldo, vacío. */
  const vence = cashExpiryLabel(state);
  card.expiry = vence ? { label: "Vencimiento", value: vence } : null;
  const design = findCardDesign(state.cardDesign);
  return { ...card, ...design.style, art: design.art, artClass: design.artClass };
}

/* Categorías del wallet. Cada marca cae en una y el filtro se arma
   solo con las que tienen algo dentro: ofrecer una categoría vacía es
   ofrecer un callejón. */
const WALLET_CATEGORIES = [
  { key: "comida", label: "Comida y restaurantes" },
  { key: "moda", label: "Moda" },
  { key: "tecnologia", label: "Tecnología y entretenimiento" },
  { key: "hogar", label: "Hogar" },
  { key: "transporte", label: "Transporte" },
  { key: "servicios", label: "Servicios y recargas" },
];

const CATEGORY_OF = {
  starbucks: "comida",
  seveneleven: "comida",
  burgerking: "comida",
  burgerkingsv: "comida",
  ihop: "comida",
  mcdonalds: "comida",
  dominos: "comida",
  applebees: "comida",
  krispy: "comida",
  pollocampero: "comida",
  pollogranjero: "comida",
  dominosgt: "comida",
  nike: "moda",
  adidas: "moda",
  gap: "moda",
  oldnavy: "moda",
  underarmour: "moda",
  macys: "moda",
  ulta: "moda",
  apple: "tecnologia",
  xbox: "tecnologia",
  googleplay: "tecnologia",
  amazon: "tecnologia",
  ebay: "tecnologia",
  homedepot: "hogar",
  target: "hogar",
  cemaco: "hogar",
  lyft: "transporte",
  eegsa: "servicios",
  tigohogar: "servicios",
  tigo: "servicios",
};

/* La categoría de un vale. Los de Guatemala no siempre usan la clave de
   la marca: la comida de McDonald's va por plato ("mcd-pollo") y el resto
   lleva prefijo ("gua-ihop"). Sin esto caían fuera de toda categoría y
   el filtro no los ofrecía. */
function categoryOf(key) {
  if (CATEGORY_OF[key]) return CATEGORY_OF[key];
  const brand = (PRODUCTS[key] || {}).brand;
  if (brand && CATEGORY_OF[brand]) return CATEGORY_OF[brand];
  return CATEGORY_OF[String(key).replace(/^gua-/, "")] || "";
}

/* El wallet se navega por tipo y se ordena por estado. El plateu de
   arriba elige el tipo —OKY Cash, gift cards, vales, servicios— y
   dentro, las secciones plegables separan los tres estados en que
   puede estar un vale. Un vale cae en uno solo, nunca en dos. */
/* Los cuatro iconos van en lienzos iguales (192x192) y a la misma
   altura, recortados a su dibujo: así la moneda, la tarjeta, el vale y
   el foco se leen del mismo tamaño aunque sus formas no se parezcan.
   Servicios es el foco del home ("Pagar Servicios"), no la casita;
   gift cards y OKY Vales son los de Figma (101931:26279 y 26295). */
const WALLET_TABS = [
  { key: "cash", label: "OKY Cash", title: "OKY Cash", icon: "wallet-tab-cash.png" },
  { key: "gift", label: "Gift Cards", title: "Gift Cards", icon: "wallet-tab-giftcards.png" },
  { key: "vales", label: "OKY Vales", title: "OKY Vales", icon: "wallet-tab-vales.png" },
  { key: "servicios", label: "Servicios", title: "Servicios", icon: "wallet-tab-servicios.png" },
];

/* La cabecera dice en qué pestaña estás. El wallet es un solo sitio,
   pero se entra a él desde cuatro puertas distintas —la moneda de la
   barra, las píldoras de saldo, el icono del home, el final de una
   compra— y cada una apunta a una pestaña: el título confirma al
   aterrizar que llegaste a donde ibas. */
/* ── Mi wallet, versión 2 (101473:25532) ─────────────────
   La misma pantalla ordenada de otra forma: en vez de separar por tipo
   —gift cards, vales, servicios— separa por para quién es. Norteamérica
   es lo que uno se queda y Latinoamérica lo que se manda, servicios
   incluidos. OKY Cash no se mueve: es saldo, no vales.

   Convive con la de siempre y se enciende con el interruptor de la
   cabecera; apagado, nada de esto existe. Por eso cada pestaña nueva
   dice de qué secciones de las viejas se compone: todo lo que hay
   debajo —contadores, estados, filtros, pilas— sigue leyendo lo mismo
   que antes. */
const WALLET_TABS_V2 = [
  { key: "cash", label: "OKY Cash", title: "OKY Cash", icon: "oky-cash-coin.png" },
  { key: "parami", label: "Para mí", title: "Para mí", icon: "plateu-parami.png" },
  { key: "paracompartir", label: "Para compartir", title: "Para compartir", icon: "plateu-paracompartir.png" },
];

/* De qué secciones de siempre se compone cada pestaña nueva. Las dos
   propuestas reparten lo mismo: lo que uno se queda —gift cards— y lo
   que manda —vales y servicios—; cambia cómo se llama y cómo se
   navega. Todo lo que cuenta, agrupa o filtra debajo sigue leyendo las
   secciones de siempre. */
const WALLET_PARTS = {
  parami: ["gift"],
  paracompartir: ["vales", "servicios"],
  /* La 3 no reparte por tipo: sus dos pestañas ven los tres —gift
     cards, vales y servicios— y lo que las separa es el estado del
     vale, no de dónde salió. */
  v3mio: ["gift", "vales", "servicios"],
  v3comp: ["gift", "vales", "servicios"],
};
const WALLET_SECTIONS_V2 = ["parami", "paracompartir"];

/* ── Y una tercera, la de los dos botones (101557:27312) ──
   El mismo reparto que la 2 —lo mío y lo que mando— pero sin plateu:
   dos botones de ancho completo, que es lo que se usa cuando solo hay
   dos caminos y no hay que enseñar iconos para distinguirlos.

   Y una diferencia de fondo: OKY Cash deja de ser una pestaña y pasa a
   ser la tarjeta que abre "Para mí". El saldo se ve al entrar, sin
   tener que ir a buscarlo a una pestaña, y su botón lleva a la
   actividad. */
/* Con emoji delante: son dos palabras en gris sobre gris y el emoji es
   lo primero que se ve. La mano levantada dice "yo" —el gesto de pedir
   para uno mismo— y las dos personas dicen a quién va lo otro; los dos
   se reconocen antes de leer, que es lo que un toggle necesita.

   El de familia (U+1F46A) era el candidato obvio, pero sale como
   siluetas grises planas: al lado de la mano amarilla uno pesaba y el
   otro desaparecía. Las dos personas de la mano son del mismo palo
   amarillo y dicen lo mismo. */
const WALLET_TABS_V3 = [
  { key: "v3mio", label: "Para mí", emoji: EMOJI_SELF, title: WALLET_NAME },
  { key: "v3comp", label: "Para otros", emoji: EMOJI_OTHERS, title: WALLET_NAME },
];
const WALLET_SECTIONS_V3 = ["v3mio", "v3comp"];

/* Y aquí está el fondo de la propuesta: la pestaña ES el estado. Separar
   dentro en "Comprados" y "Compartidos" era decir dos veces lo mismo
   —en "Para compartir" todo está compartido, por definición—, así que
   cada pestaña enseña una sola lista con los tres tipos mezclados. Lo
   archivado no cabe en ninguna de las dos: se guardó, ni se tiene a
   mano ni se mandó, y por eso se queda en su cajón al fondo. */
const V3_GROUP = { v3mio: "activos", v3comp: "compartidos" };

const walletTabsOf = (state) =>
  state.walletVer === 3 ? WALLET_TABS_V3 : state.walletVer === 2 ? WALLET_TABS_V2 : WALLET_TABS;

const walletSectionsOf = (state) =>
  state.walletVer === 3
    ? WALLET_SECTIONS_V3
    : state.walletVer === 2
      ? WALLET_SECTIONS_V2
      : WALLET_SECTIONS;

/* De una sección de siempre —gift, vales, servicios— a la pestaña que
   la contiene en la versión abierta. Cada propuesta reparte esas tres
   de otra forma, así que guardar un vale y aterrizar "en su pestaña"
   quiere decir algo distinto en cada una. Sin esto, archivar mandaba a
   una pestaña que en la 2 no estaba seleccionada y que en la 3 no
   existe: ahí el mazo salía indefinido y la pantalla se caía entera. */
function walletTabOfSection(state, section) {
  const quiere =
    state.walletVer === 3
      ? /* En la 3 lo guardado sale igual en las dos pestañas, así que
           no hay a dónde saltar: se queda en la que estabas. */
        state.walletTab
      : state.walletVer === 2
        ? section === "gift"
          ? "parami"
          : "paracompartir"
        : section;
  return walletTabsOf(state).some((t) => t.key === quiere)
    ? quiere
    : walletSectionsOf(state)[0] || "gift";
}

function walletTitle(state) {
  const tab = walletTabsOf(state).find((t) => t.key === state.walletTab);
  return tab ? tab.title : WALLET_NAME;
}

const WALLET_GROUPS = [
  { key: "activos", label: "Comprados", icon: "fa-ticket", empty: "Nada comprado por aquí." },
  { key: "compartidos", label: "Compartidos", icon: "fa-paper-plane", empty: "Todavía no has compartido nada." },
  /* "Archivado" era palabra de oficina y sonaba a trámite. Esto es
     simplemente donde pones lo que no quieres tener delante, sin
     perderlo, y así lo diría cualquiera. La clave interna no se toca:
     es la misma sección de siempre. */
  /* En la variante 3 (Mis compras) la sección es la de lo ya usado:
     el vale se aparta porque se canjeó, no para guardarlo. Vuelve a
     «Usados» (24/11): «Archivados» no decía por qué se apartaba. */
  V3_ROUTE
    ? { key: "archivados", label: "Usados", icon: "fa-box-archive", empty: "Aquí no has marcado nada como usado." }
    : { key: "archivados", label: "Guardados", icon: "fa-box-archive", empty: "Aquí no has guardado nada." },
];

/* Todo lo de una sección, pasado por el filtro de la pestaña. Archivar
   no borra —el vale sigue existiendo— solo lo manda a su sección. */
function walletDeck(state, section, { filtered = true } = {}) {
  /* Una pestaña de las propuestas nuevas no tiene vales propios: junta
     los de las secciones de siempre. */
  if (WALLET_PARTS[section]) {
    const juntos = WALLET_PARTS[section].flatMap((part) => walletDeck(state, part, { filtered }));
    /* Y lo recién comprado va delante. Juntando varias secciones el
       orden lo daba la lista de secciones —primero todas las gift
       cards, después los vales—, así que un vale de Guatemala recién
       comprado aparecía al final de la pila: en USA la compra nueva
       salía arriba y en Guatemala había que ir a buscarla. Lo que no se
       ha comprado —las marcas de muestra— se queda al fondo, en el
       orden que traía. */
    return juntos
      .map((v, orden) => ({ v, orden, compra: ultimaCompraDe(state, v.key) }))
      .sort((a, b) => b.compra - a.compra || a.orden - b.orden)
      .map((x) => x.v);
  }
  const all =
    section === "gift"
      ? walletVouchers(state)
      : mergeWalletSection(walletVouchers(state, section), WALLET_EXTRAS[section]);
  const mode = filtered ? state.walletFilter : "";
  if (!mode) return all;
  return all.filter((v) => categoryOf(v.key) === mode);
}

/* Los vales sueltos de un estado concreto. Compartido y sin compartir
   solo hablan de lo que sigue en uso: archivado gana a los dos, porque
   es la decisión más reciente que tomó la persona. */
function walletGroupUnits(state, section, group, opts) {
  return expandUnits(walletDeck(state, section, opts))
    .filter((v) => unitGroup(state, v.key, v.unit) === group)
    /* En la 3 el cajón de usados es compartido: no se filtra por pestaña. */
    .map((v) => ({
      /* Lo archivado no puede estrenarse: se guardó a propósito, y un
         punto de "nuevo" ahí pediría atención para algo que la persona
         acaba de quitar de en medio. */
      ...v,
      isNew: group === "archivados" ? false : unitIsNew(state, v.key, v.unit),
    }));
}

/* Y cómo se ven en la lista: los de una misma marca se acumulan en una
   card con su contador. Son pilas distintas por estado —dos Nike
   activas y una archivada son dos cards, no una— porque lo que las
   junta es la marca *y* dónde están. */
function walletGroupDeck(state, section, group, opts) {
  const cards = [];
  walletGroupUnits(state, section, group, opts).forEach((v) => {
    const brand = brandKeyOf(v.key);
    const found = cards.find((c) => c.brandKey === brand);
    if (found) {
      found.count += 1;
      found.units.push(v.unit);
      found.amounts.push(v.amount);
      /* La pila se estrena si cualquiera de los suyos está sin ver:
         el punto habla de la card, y la card son todos. */
      if (v.isNew && group !== "archivados") {
        found.isNew = true;
        /* La unidad no basta: en una pila de comida cada vale es un
           producto distinto —tres de McDonald's son tres claves—, y
           guardando solo el número se abría un par clave+unidad que no
           existe. Sin ese par el carrusel no se reconocía dentro de su
           propio mazo y la pantalla abría un vale suelto, sin flechas
           para recorrer el resto. */
        if (found.openUnit == null) {
          found.openUnit = v.unit;
          found.openKey = v.key;
        }
      }
      return;
    }
    cards.push({
      ...v,
      brandKey: brand,
      isNew: v.isNew,
      /* Tocar la pila abre el primero sin abrir, no el de más abajo:
         el punto dice que ahí dentro hay algo nuevo, y llevarte a un
         vale ya visto dejaría el punto encendido sin explicación. */
      openUnit: v.isNew ? v.unit : null,
      openKey: v.isNew ? v.key : null,
      count: 1,
      units: [v.unit],
      amounts: [v.amount],
    });
  });
  return cards;
}

/* Solo las categorías con marcas en la pestaña abierta, y cuántas hay
   en cada una: el contador evita abrir para descubrir que no hay nada,
   y ofrecer categorías de otra pestaña sería ofrecer un callejón. */
function walletCategories(state, section = state.walletTab) {
  /* Cuenta vales y no marcas, que es como cuenta la cabecera de cada
     sección: el filtro prometía "Transporte 1" y al aplicarlo la
     sección decía "(3)" —tres Lyft son una card pero tres vales— y
     parecía que no había filtrado nada. */
  /* En la variante 3 la pestaña no es un tipo de vale sino para quién
     fue: cuenta solo lo de esa pestaña —su pila y sus usados—. Antes
     contaba todo lo comprado y en Para otros ofrecía el Target usado
     de Para mí. */
  const items =
    TEST_FEATURES.walletV3 && section in V3_SELF_TAB
      ? [
          ...walletGroupUnits(state, section, V3_GROUP[section], { filtered: false }),
          ...walletGroupUnits(state, section, "archivados", { filtered: false }),
        ]
      : expandUnits(walletDeck(state, section, { filtered: false }));
  return WALLET_CATEGORIES.map((cat) => ({
    ...cat,
    count: items.filter((v) => categoryOf(v.key) === cat.key).length,
  })).filter((cat) => cat.count > 0);
}

/* El mazo del carrusel del vale: lo que está en uso de esa sección, en
   cualquiera de ellas. Lo archivado sale del carrusel y se abre solo
   —desde el filtro—; para volver al mazo hay que desarchivarlo. */
function voucherCarousel(state, section, key, unit = 0) {
  /* Mismo mazo que la lista de la que se entró: el carrusel recorre el
     estado del vale abierto y nada más, así que deslizando no aparece
     una compartida entre las activas ni una archivada entre las vivas. */
  const group = unitGroup(state, key, unit);
  const units = walletGroupUnits(state, section, group);
  if (units.some((v) => v.key === key && v.unit === unit)) return units;
  const all = expandUnits(
    section === "gift"
      ? walletVouchers(state)
      : mergeWalletSection(walletVouchers(state, section), WALLET_EXTRAS[section]),
  );
  return all.filter((v) => v.key === key && v.unit === unit);
}

/* En qué lugar de la lista de compras está la más reciente de esta
   marca. -1 si no se ha comprado nunca —una marca de muestra—. */
function ultimaCompraDe(state, key) {
  for (let i = state.purchases.length - 1; i >= 0; i -= 1) {
    if (state.purchases[i].productKey === key) return i;
  }
  return -1;
}

/* Lo que en Mis compras se marca como usado a mano: las gift cards de
   USA y los vales sin tiempo real (Cemaco). Se ven igual en Para mí y en
   Para otros: compartir arriba y «Marcar como usada/o» abajo, sin
   «Mándale foto». */
function marksUsedByHand(key) {
  return sectionOfVoucher(key) === "gift" || !!(PRODUCTS[key] || {}).untracked;
}

function sectionOfVoucher(key) {
  if (PRODUCTS[key] && PRODUCTS[key].wallet) return PRODUCTS[key].wallet;
  if (WALLET_EXTRAS.vales.some((v) => v.key === key)) return "vales";
  if (WALLET_EXTRAS.servicios.some((v) => v.key === key)) return "servicios";
  return "gift";
}

/* Cuántas cards se apilan de una vez en cada sección del wallet. Más
   allá de eso la pila deja de leerse y hay que dibujar de más, así que
   el resto entra por tandas con "Ver más". */
const WALLET_PAGE = 5;

/* La bandera dice de qué marketplace salió la tarjeta. Por defecto, el
   de su sección: las gift cards vienen del catálogo de Norteamérica y
   los vales y servicios del de Centroamérica. */
function countryOfSection(section) {
  return section === "gift" || section === "parami" ? "US" : "GT";
}

/* Pero cada marca es de donde es: el folder ofrece la región entera y
   el wallet lo enseña —un vale de Pollo Granjero salvadoreño, uno de
   Domino's hondureño, una gift card canadiense—. Lo que no está aquí
   se queda con el país de su sección. */
const VOUCHER_COUNTRY = {
  /* Pollo Granjero y Pollo Campero son de Guatemala y de ahí no salen,
     así que las otras banderas van a marcas que sí operan en esos
     países. */
  burgerkingsv: "SV",
  dominosgt: "HN",
  underarmour: "CA",
};

function countryOfVoucher(key, section) {
  /* Las pestañas de la 3 mezclan los tres tipos, así que la pestaña ya
     no dice de dónde es nada: una gift card de Krispy Kreme salía con
     bandera de Guatemala por estar en la misma lista que los vales. Si
     la sección que llega no es una de las de verdad, se pregunta por la
     del propio vale. */
  const real = WALLET_SECTIONS.includes(section) ? section : sectionOfVoucher(key);
  return VOUCHER_COUNTRY[brandKeyOf(key)] || countryOfSection(real);
}

/* Cuando de una marca hay más de una unidad (dos vales de McDonald's,
   dos gift cards de Walgreens), asoman dos cantos grises por encima de
   la card, como un mazo de la misma marca. Con una sola no sale nada.
   Matriz Unhappy path de MARS (Group 1076), 20px más angosto. */
function voucherPile(count) {
  return count > 1 ? `<span class="oky-flow-voucher-pile" aria-hidden="true"></span>` : "";
}

function walletVoucherButton(v, deck, group = "activos", state = null) {
  const country = countryOfVoucher(v.key, deck);
  const mark = stackMark(v);
  if (isProcessingKey(v.key) && group !== "archivados") {
    /* El último de Tigo de esa pestaña dice para quién se prepara. */
    const p = state
      ? state.purchases
          .filter((x) => x.productKey === v.key && (deck === "v3mio" ? x.forSelf : deck === "v3comp" ? !x.forSelf : true))
          .slice(-1)[0]
      : null;
    return `
    <button class="oky-flow-voucher is-processing${v.count > 1 ? " has-pile" : ""}"
      data-action="open-voucher" data-key="${v.openKey ?? v.key}" data-unit="${v.openUnit ?? (v.units || [0])[0]}"
      data-deck="${deck}" data-group="${group}" type="button" aria-label="${v.label}, en proceso">
      ${voucherPile(v.count)}
      ${/* Sin punto de nuevo: todavía no hay código que estrenar. */ ""}
      ${processingStackInner(v, p)}
    </button>
  `;
  }
  return `
    <button class="oky-flow-voucher${group === "archivados" ? " is-archived" : ""}${v.count > 1 ? " has-pile" : ""}"
      style="background:${mark.bg};border-color:${mark.bg}"
      data-action="open-voucher" data-key="${v.openKey ?? v.key}" data-unit="${v.openUnit ?? (v.units || [0])[0]}"
      data-deck="${state && V3_ROUTE && group === "archivados" && deck in V3_SELF_TAB ? v3DeckOf(state, v.openKey ?? v.key, v.openUnit ?? (v.units || [0])[0]) : deck}" data-group="${group}"
      type="button" aria-label="${v.label}">
      ${voucherPile(v.count)}
      <img src="${mark.art}" alt="${v.label}" />
      ${v.isNew ? `<span class="oky-flow-voucher-dot" aria-label="Nuevo"></span>` : ""}
      <span class="oky-flow-voucher-badge">
        ${v.count}
        <span class="oky-flow-voucher-badge-flag">${renderFlag({ code: country, size: "Small" })}</span>
      </span>
    </button>
  `;
}

/* El sello de comprado, que es el estado en uso: medallón festoneado,
   icono dentro y banda con la palabra, la misma familia que el de
   archivado y el de compartido. Va donde iba el barcode, que solo
   traían algunas variantes y dejaba a las demás sin nada que marcara el
   estado. Este se dibuja aquí porque no hay asset suyo; el de archivado
   sí lo tiene (101530:25667) y entra como imagen. */
function boughtSeal() {
  return `
    <svg class="oky-flow-seal-bought" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g fill="#7fe3db">
        <circle cx="100.00" cy="18.00" r="12.50"/>
        <circle cx="125.31" cy="22.46" r="12.50"/>
        <circle cx="147.57" cy="35.31" r="12.50"/>
        <circle cx="164.09" cy="55.00" r="12.50"/>
        <circle cx="172.88" cy="79.15" r="12.50"/>
        <circle cx="172.88" cy="104.85" r="12.50"/>
        <circle cx="164.09" cy="129.00" r="12.50"/>
        <circle cx="147.57" cy="148.69" r="12.50"/>
        <circle cx="125.31" cy="161.54" r="12.50"/>
        <circle cx="100.00" cy="166.00" r="12.50"/>
        <circle cx="74.69" cy="161.54" r="12.50"/>
        <circle cx="52.43" cy="148.69" r="12.50"/>
        <circle cx="35.91" cy="129.00" r="12.50"/>
        <circle cx="27.12" cy="104.85" r="12.50"/>
        <circle cx="27.12" cy="79.15" r="12.50"/>
        <circle cx="35.91" cy="55.00" r="12.50"/>
        <circle cx="52.43" cy="35.31" r="12.50"/>
        <circle cx="74.69" cy="22.46" r="12.50"/>
        <circle cx="100" cy="92" r="74"/>
      </g>
      <circle cx="100" cy="92" r="62" fill="#5bd3c9"/>
      <circle cx="100" cy="92" r="55" fill="#FFFFFF"/>
      <path d="M74 92 L92 110 L127 74" fill="none" stroke="#5bd3c9" stroke-width="15"
        stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="26" y="150" width="148" height="40" rx="8" fill="#5bd3c9"/>
      <text x="100" y="179" text-anchor="middle" fill="#FFFFFF"
        font-family="Nunito Sans, sans-serif" font-size="25" font-weight="700">Comprado</text>
    </svg>
  `;
}


/* ¿Este vale suelto está sin abrir? Lo está si se compró y todavía no
   se ha abierto. Se pregunta por las compras y no por el índice porque
   cada sección coloca sus muestras distinto —las gift cards las ponen
   delante y los vales las quitan cuando ya compraste esa marca—, y lo
   que se estrena es lo comprado, nunca una muestra. */
function unitIsNew(state, key, unit = 0) {
  const id = unitId(key, unit);
  if (state.seenVouchers.includes(id)) return false;
  return state.purchases.some(
    (p) => p.productKey === key && unitId(p.productKey, unitOfPurchase(state, p)) === id,
  );
}

/* ¿Queda alguna gift card comprada que todavía no se haya abierto? */
function hasNewVouchers(state) {
  /* Lo archivado ya no estrena nada: si se compró, se compartió y se
     archivó desde el final de la compra, el icono del home no tiene
     de qué avisar. Con varios comprados y alguno todavía sin archivar,
     el punto se queda por esos. */
  return state.purchases.some((p) => {
    const id = unitId(p.productKey, unitOfPurchase(state, p));
    if (state.archivedVouchers.includes(id)) return false;
    return !state.seenVouchers.includes(id);
  });
}

const WALLET_SECTIONS = ["gift", "vales", "servicios"];

/* Con qué pestaña abre el wallet: la del tipo que trae algo recién
   comprado y sin abrir —lo mismo que enciende el punto del icono— y,
   si no hay novedades, las gift cards, que es lo que más se guarda. */
function walletEntryTab(state) {
  /* En la 3 las dos pestañas juntan todas las secciones: la que manda
     es la que tiene lo nuevo de su lado (para mí o para otros). */
  if (state.walletVer === 3) {
    /* Saliendo de una compra, manda lo que se acaba de comprar: si fue
       para otro, "Para otros", aunque quede algo sin abrir en la otra. */
    const last = (state.lastOrder || [])[0];
    if (last && ["success", "cashwin", "purchases"].includes(state.screen)) return last.forSelf === false ? "v3comp" : "v3mio";
    return (
      WALLET_SECTIONS_V3.find((t) => walletGroupUnits(state, t, V3_GROUP[t], { filtered: false }).some((v) => v.isNew)) ||
      (APPLE_ROUTE ? "v3comp" : "v3mio")
    );
  }
  return (
    walletSectionsOf(state).find((section) =>
      walletDeck(state, section, { filtered: false }).some((v) => v.isNew),
    ) || walletSectionsOf(state)[0] || "gift"
  );
}

/* Y con qué secciones abiertas: la que trae novedades si la hay y, si
   no, Activos, que es lo que queda por hacer. Archivados nunca se abre
   solo: ahí va lo que la persona decidió quitar de en medio. */
function walletOpenGroups(state, section = state.walletTab) {
  const withNews = WALLET_GROUPS.find(
    (g) => g.key !== "archivados" && walletGroupDeck(state, section, g.key, { filtered: false }).some((v) => v.isNew),
  );
  return [withNews ? withNews.key : "activos"];
}

/* Los vales del wallet: primero lo que la persona compró de verdad,
   agrupado por marca y con su cantidad, y detrás las marcas de muestra
   que todavía no ha comprado. Aquí sí se acumula — este es el
   repositorio de gift cards. */
/* Lo comprado manda sobre la muestra: si Tigo ya se compró, el vale de
   ejemplo de esa misma marca no se repite debajo. */
function mergeWalletSection(owned, demo = []) {
  return [...owned, ...demo.filter((v) => !owned.some((o) => o.key === v.key))];
}

/* section: "gift" o "vales" — dónde guarda cada producto lo comprado. */
function walletVouchers(state, section = "gift") {
  const owned = [];
  state.purchases
    .slice()
    .reverse()
    .forEach((purchase) => {
      const found = owned.find((v) => v.key === purchase.productKey);
      if (found) {
        found.count += 1;
        found.amounts.push(purchase.amount);
        found.units.push(unitOfPurchase(state, purchase));
        return;
      }

      const product = PRODUCTS[purchase.productKey];
      if ((product.wallet || "gift") !== section) return;
      owned.push({
        key: product.key,
        label: product.label,
        art: product.art,
        bg: product.bg,
        count: 1,
        amounts: [purchase.amount],
        /* La pila se dibuja con la compra más reciente delante, pero el
           índice de cada unidad es el suyo de siempre: sin esta lista
           el índice salía de la posición en la pila y se movía cada vez
           que se compraba otro igual. */
        units: [unitOfPurchase(state, purchase)],
        live: true,
      });
    });

  /* Las gift cards traen además las marcas de muestra; los vales no,
     que esos vienen de WALLET_EXTRAS. Si de una marca hay muestra y
     compra, los montos de la muestra van delante: así el vale que ya
     estaba conserva su índice —y con él su estado— cuando se compra
     otro de la misma marca. */
  const demo = section === "gift" ? WALLET_VOUCHERS : [];
  const extra = [];
  demo.forEach((v) => {
    const amounts = (v.amounts || [v.amount]).filter((a) => a != null);
    const found = owned.find((o) => o.key === v.key);
    if (found) {
      found.amounts = [...amounts, ...found.amounts];
      found.units = [...amounts.map((_, i) => i), ...found.units];
      found.count = found.amounts.length;
      return;
    }
    extra.push({ ...v, amounts, units: amounts.map((_, i) => i), count: amounts.length });
  });

  /* La pila se estrena si cualquiera de los suyos está sin abrir: el
     punto habla de la card, y la card son todos. */
  return [...owned, ...extra].map((v) => ({
    ...v,
    isNew: (v.units || []).some((u) => unitIsNew(state, v.key, u)),
  }));
}

/* Estado vacío de cada pestaña del wallet. Es la misma pieza que el de
   OKY Cash —ilustración, título, nota y botón— con lo que toca a cada
   tipo de vale; abajo, la misma tarjeta de enlace, que aquí lleva al
   OKY Cash porque comprar es como se gana. */
const WALLET_EMPTY = {
  gift: {
    art: "wallet-tab-giftcards.png",
    title: "Aún no tienes gift cards",
    note: "Las gift cards que compres en USA se guardan aquí, listas para usar o compartir.",
    cta: "Explorar gift cards de USA",
    action: "nav:home",
    cash: "Gana saldo con cada gift card",
  },
  vales: {
    art: "wallet-tab-vales.png",
    title: "Aún no tienes OKY Vales",
    note: "Los vales que compres para comer o recargar en Latinoamérica se guardan aquí.",
    cta: "Explorar OKY Vales",
    action: "nav:homegua",
    cash: "Úsalo para pagar tus vales",
  },
  v3mio: {
    art: "wallet-tab-giftcards.png",
    title: "Aún no tienes compras para ti",
    note: APPLE_ROUTE
      ? "Las gift cards que compres para ti se guardan aquí, listas para usar."
      : "Las gift cards y los OKY Vales que compres para ti se guardan aquí, listos para usar.",
    cta: "Explorar gift cards de USA",
    action: "nav:home",
    cash: "Gana saldo con cada gift card",
  },
  v3comp: {
    /* El OKY Vale en 3D de la pestaña de vales de Mi wallet: lo que se
       compra para otros son, sobre todo, vales. */
    art: APPLE_ROUTE ? "wallet-tab-giftcards.png" : "wallet-tab-vales.png",
    title: "Aún no has comprado para otros",
    note: APPLE_ROUTE
      ? "Las gift cards que compres para alguien de tu agenda se guardan aquí."
      : "Lo que compres para alguien de tu agenda —gift cards, OKY Vales o servicios— se guarda aquí.",
    cta: APPLE_ROUTE ? "Explorar gift cards de USA" : "Explorar OKY Vales",
    action: APPLE_ROUTE ? "nav:home" : "nav:homegua",
    cash: "Úsalo para pagar tus vales",
  },
  servicios: {
    art: "wallet-tab-servicios.png",
    title: "Aún no tienes servicios",
    note: "Los comprobantes de lo que pagues —electricidad, agua o internet— se guardan aquí.",
    cta: "Pagar un servicio",
    action: "nav:homegua",
    cash: "Úsalo para pagar tus servicios",
  },
};

function walletEmptyState(state, tab) {
  const copy = WALLET_EMPTY[tab] || WALLET_EMPTY.gift;
  return `
    <div class="oky-flow-section" style="gap:16px">
      <div class="oky-flow-cash-empty is-wallet">
        <span class="oky-flow-cash-empty-art"><img src="${copy.art}" alt="" /></span>
        <h2 class="oky-flow-cash-empty-title">${copy.title}</h2>
        <p class="oky-flow-cash-empty-note">${copy.note}</p>
        <button class="btn btn-primary btn-large oky-flow-cash-empty-cta" data-action="${copy.action}" type="button">
          ${copy.cta}
        </button>
      </div>

${
        /* En Para mí / Para otros (v3) no va: abultaba sin aportar. */
        state.walletVer === 3
          ? ""
          : `      <button class="oky-flow-cash-empty-link" data-action="nav:wallet" data-tab="cash" type="button">
        <span class="oky-flow-cash-empty-wallet">
          <img src="oky-cash-coin.png" alt="" />
        </span>
        <span class="oky-flow-cash-empty-copy">
          <strong>Tu OKY Cash</strong>
          <span>${copy.cash}</span>
        </span>
        <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </button>`
      }
    </div>
  `;
}

/* ── Mi wallet (99105:43773) ────────────────────────────── */
function screenWallet(state) {
  /* La pestaña abierta, comprobada contra la versión que se está
     mirando. Cada propuesta tiene sus propias pestañas, y una que no
     existe en la de ahora dejaba el mazo indefinido y tiraba la
     pantalla entera. Aquí se cae a la primera que sí, que siempre hay
     algo que enseñar. */
  const tab = walletTabsOf(state).some((t) => t.key === state.walletTab)
    ? state.walletTab
    : walletSectionsOf(state)[0] || "gift";
  const isCash = tab === "cash";

  /* Cuántas hay en cada estado de la pestaña abierta, y cuántas de
     ellas están sin abrir. La lista dibuja una card por marca, pero la
     cabecera cuenta vales: dos Krispy y tres Lyft son cinco cosas
     guardadas, no dos. De ahí que el total salga de las unidades y no
     del mazo ya agrupado.

     El aviso de novedades cuenta igual: "visto" se guarda por vale
     —seenVouchers lleva claves de unidad—, así que tres Lyft comprados
     y sin abrir avisan tres, y abrir uno deja dos. */
  const decks = Object.fromEntries(
    WALLET_GROUPS.map((g) => [g.key, isCash ? [] : walletGroupDeck(state, tab, g.key)]),
  );
  const units = Object.fromEntries(
    WALLET_GROUPS.map((g) => [g.key, isCash ? [] : walletGroupUnits(state, tab, g.key)]),
  );
  const newsIn = (group) => units[group].filter((v) => v.isNew).length;
  const totalIn = (group) => units[group].length;
  /* Una pestaña sin nada —ni comprado, ni compartido, ni guardado— no
     enseña tres secciones vacías y un filtro sin nada que filtrar: dice
     qué va ahí y cómo se consigue, como el estado vacío de OKY Cash.
     Solo en el wallet de siempre; la 3 tiene sus propios vacíos. */
  const isEmpty =
    !isCash &&
    !state.walletFilter &&
    (state.walletVer === 3
      ? totalIn(V3_GROUP[tab]) === 0 && totalIn("archivados") === 0
      : WALLET_GROUPS.every((g) => totalIn(g.key) === 0));

  /* Cabecera de sección: pliega, dice cuántas guarda —a la derecha,
     junto al chevron— y, si trae novedades, las avisa con un punto en
     la esquina. Archivados no avisa: ahí no hay nada que estrenar. */
  const sectionHead = (group, count, news) => {
    const open = state.openGroups.includes(group.key);
    return `
      <button class="oky-flow-section-head is-tappable" data-action="toggle-section" data-section="${group.key}"
        type="button" aria-expanded="${open}">
        ${
          news && group.key !== "archivados"
            ? `<span class="oky-flow-section-news" aria-label="${news} sin abrir">${news}</span>`
            : ""
        }
        <span class="oky-flow-section-head-label">
          <i class="fa-solid ${group.icon}" aria-hidden="true"></i>${group.label}
        </span>
        <span class="oky-flow-section-head-meta">
          <span class="oky-flow-section-count">(${count})</span>
          <i class="fa-solid fa-chevron-down oky-flow-section-caret" aria-hidden="true"></i>
        </span>
      </button>
    `;
  };

  const body = (key, content) => `
    <div class="oky-flow-section-body ${state.openGroups.includes(key) ? "" : "is-collapsed"}">
      <div>${content}</div>
    </div>
  `;

  /* De la pila solo se dibujan las primeras; el resto llega por tandas
     del mismo tamaño cuando se pide. */
  const stack = (items, group, empty) => {
    if (!items.length) return `<p class="oky-flow-empty">${empty}</p>`;
    const slot = `${tab}:${group}`;
    /* La 3 las suelta todas de una. Las tandas de cinco tenían sentido
       cuando cada pestaña era un tipo de vale y la pila crecía sin
       fondo; aquí las dos listas son cortas —lo que tienes y lo que
       mandaste— y un "Ver más" a los cinco pide un toque para enseñar
       lo que ya cabía. */
    const shown = state.walletVer === 3 ? items.length : state.walletShown[slot] || WALLET_PAGE;
    const visible = items.slice(0, shown);
    return `
      <div class="oky-flow-stack" data-stack="${slot}">
        ${visible.map((v) => walletVoucherButton(v, tab, group, state)).join("")}
      </div>
      ${
        items.length > visible.length
          ? `<div class="oky-flow-stack-more">
              <button class="btn btn-primary btn-small" data-action="wallet-more" data-section="${slot}" type="button">
                Ver más
              </button>
            </div>`
          : ""
      }
    `;
  };

  return `
    ${statusBar()}
    ${titledHeader(walletTitle(state), {
      /* Los interruptores de las dos propuestas. Apagados, el wallet
         es el de siempre —por tipo de vale—; el 2 pasa las pestañas a
         "para quién es" y el 3 a países. */
      trailingHtml: !TEST_FEATURES.walletVersions ? HIST_HEADER_BTN : `
        <span class="oky-flow-walletvers">
          ${[2, 3]
            .map(
              (v) => `
            <button class="oky-flow-walletver${state.walletVer === v ? " is-on" : ""}"
              data-action="wallet-version" data-ver="${v}"
              type="button" role="switch" aria-checked="${state.walletVer === v}"
              aria-label="Wallet versión ${v}">
              <span class="oky-flow-walletver-track"><span class="oky-flow-walletver-knob"></span></span>
              <span class="oky-flow-walletver-tag">${v}</span>
            </button>
          `,
            )
            .join("")}
        </span>
      `,
    })}

    ${
      /* La 3 no navega con plateu: son dos caminos y ninguno necesita
         icono para distinguirse, así que van como dos botones de ancho
         completo sobre una pista gris (101557:27312). */
      state.walletVer === 3
        ? `
      <section class="oky-flow-wallet-seg" role="tablist" aria-label="Para quién es">
        ${walletTabsOf(state).map(
          (t) => `
          <button class="oky-flow-wallet-seg-item${t.key === tab ? " is-on" : ""}" type="button" role="tab"
            data-action="wallet-tab" data-section="${t.key}" aria-selected="${t.key === tab}">
            ${/* Emoji arriba y rótulo debajo, los dos centrados en su
                 mitad: apilados, el largo de la palabra ya no mueve el
                 emoji y las dos pestañas quedan cuadradas. */ ""}
            <span class="oky-flow-wallet-seg-emoji" aria-hidden="true">${t.emoji}</span>${t.label}
          </button>
        `,
        ).join("")}
      </section>
    `
        : `
    <section class="plateu-molecule is-static is-default oky-flow-wallet-nav${state.walletVer > 1 ? " is-v2" : ""}" role="tablist" aria-label="Tipo de vale">
      <div class="plateu-track is-static">
        ${walletTabsOf(state).map(
          (t) => `
          <button class="plateu-item${t.key === tab ? " is-on" : ""}" type="button" role="tab"
            data-action="wallet-tab" data-section="${t.key}" aria-selected="${t.key === tab}">
            <div class="plateu-icon-wrap"><img class="plateu-icon" src="${t.icon}" alt="" /></div>
            ${
              t.key === tab
                ? `<span class="plateu-chip is-outlined">${t.label}</span>`
                : `<span class="plateu-label">${t.label}</span>`
            }
          </button>
        `,
        ).join("")}
      </div>
    </section>
    `
    }


    ${
      /* OKY Cash no es un repositorio de vales: su pestaña enseña la
         tarjeta y nada más, haya saldo o no. Sin estados que separar,
         tampoco hay filtro que ofrecer. */
      isCash
        ? okyCashActivity(state)
        : isEmpty
          ? walletEmptyState(state, tab)
          : `
      <div class="oky-flow-wallet-filter">
        ${
          /* Con un filtro puesto el botón pasa a ser "Quitar filtro" y
             la única salida era quitarlo para volver a elegir. La
             categoría escrita hace de botón: se toca y vuelve a abrir
             la hoja, así cambiar de categoría es un paso y no tres. */
          state.walletFilter
            ? `<button class="oky-flow-wallet-filter-label is-tappable" data-action="open-filter" type="button">${walletFilterLabel(state)}</button>`
            : `<span class="oky-flow-wallet-filter-label">${walletFilterLabel(state)}</span>`
        }
        ${
          state.walletFilter
            ? `<button class="btn btn-primary btn-small oky-flow-filter-btn is-on" data-action="clear-filter" type="button">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>&nbsp;Quitar filtro
              </button>`
            : `<button class="btn btn-outlined btn-small oky-flow-filter-btn" data-action="open-filter" type="button">
                <i class="fa-solid fa-sliders" aria-hidden="true"></i>&nbsp;${tab === "servicios" ? "Ordenar" : "Filtrar"}
              </button>`
        }
      </div>

      <div class="oky-flow-section${state.walletVer === 3 ? " has-cashdock" : ""}" style="gap:12px">
        ${
          /* La 3 no plega la lista principal: la pestaña ya dijo qué es
             —lo mío o lo compartido— y una cabecera encima repitiéndolo
             solo añade un clic. Al fondo sí queda el cajón de lo
             guardado, que es lo único que se elige no ver. */
          state.walletVer === 3
            ? `
          ${stack(decks[V3_GROUP[tab]], V3_GROUP[tab], tab === "v3comp" ? "Todavía no has comprado para otros." : "Nada por aquí todavía.")}
          ${/* El cajón de la 3 es la misma sección de guardados del
               resto del wallet. */ ""}
          ${/* El cajón de usados es el mismo en Para mí y Para otros. */ ""}
          ${sectionHead(WALLET_GROUPS[2], totalIn("archivados"), 0)}
          ${body("archivados", stack(decks.archivados, "archivados", WALLET_GROUPS[2].empty))}
        `
            : WALLET_GROUPS.map(
                (g) => `
          ${sectionHead(g, totalIn(g.key), newsIn(g.key))}
          ${body(g.key, stack(decks[g.key], g.key, g.empty))}
        `,
              ).join("")
        }
      </div>
    `
    }

    ${
      /* El saldo flota justo encima de la moneda de la navbar y se
         queda ahí al scrollear: debajo del título competía con el
         nombre de la pantalla y se iba con el primer desliz, que es
         cuando más falta hace saberlo. Y al caer sobre su propio icono
         se explica sola: la pastilla y la moneda son lo mismo. */
      state.walletVer === 3
        ? `
      ${/* La misma pieza que las homes, con el texto de OKY Cash: en el
           wallet no hay carrito del que hablar. Sin moneda, que la de la
           navbar está justo debajo. */ ""}
      ${cashDock(state)}
    `
        : ""
    }

    ${navbar(isCash ? "okycash" : "", state)}
  `;
}

/* ── OKY Cash: la pestaña de saldo de Mi wallet (99135:103474) ─
   Era una pantalla aparte y enseñaba la misma tarjeta que la pestaña
   de OKY Cash del wallet, con la actividad debajo. Dos sitios para lo
   mismo, y el bueno escondido: ahora es el cuerpo de esa pestaña. */
/* El OKY Cash vence a los 6 meses de ganarlo. Debajo de la tarjeta se
   avisa cuándo vence lo próximo que va a vencer: el abono más antiguo
   que sigue vigente. Sin saldo no se muestra. */
const CASH_EXPIRY_MONTHS = 6;

/* La fecha en que vence el saldo más próximo, o "" sin saldo: sin saldo
   no hay nada que venza. Va dentro de la tarjeta, abajo a la izquierda,
   como el vencimiento de las tarjetas de pago. */
function cashExpiryLabel(state) {
  if (!(state.okyCashBalance > 0)) return "";
  const parse = (s) => {
    const m = String(s || "").match(/(\d{1,2}) \/ ([A-Z]{3}) \/ (\d{4})/);
    return m ? new Date(Number(m[3]), MONTHS_SHORT.indexOf(m[2]), Number(m[1])) : null;
  };
  const plus = (d) => {
    const x = new Date(d);
    x.setMonth(x.getMonth() + CASH_EXPIRY_MONTHS);
    return x;
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next =
    state.activity
      .filter((e) => e.kind === "credit")
      .map((e) => parse(e.date))
      .filter(Boolean)
      .map(plus)
      .filter((d) => d >= today)
      .sort((a, b) => a - b)[0] || plus(today);
  return `${String(next.getDate()).padStart(2, "0")} / ${MONTHS_SHORT[next.getMonth()]} / ${next.getFullYear()}`;
}

/* El vencimiento de un OKY Vale de Guatemala: a un año de hoy. */
function valeExpiryLabel() {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return `Vence ${String(d.getDate()).padStart(2, "0")} / ${MONTHS_SHORT[d.getMonth()]} / ${d.getFullYear()}`;
}

function okyCashActivity(state, { historial = false } = {}) {
  /* Aquí ya estás en la actividad, así que el CTA no lleva a ninguna
     parte: se queda como rótulo, invitando a conocer el programa.
     Si en el checkout está marcado OKY Cash, la tarjeta enseña lo que
     queda disponible después de esa compra, no el saldo entero: es lo
     que la persona vino a mirar desde los tres puntos. */
  const reserved = appliedOkyCash(state);
  const cash = okyCashCard(state, {
    cta: false,
    label: "Conoce más",
    ...(reserved > 0 ? { balance: Math.max(state.okyCashBalance - reserved, 0) } : {}),
  });

  /* Los movimientos se agrupan por mes conservando el orden. */
  const groups = [];
  state.activity.forEach((entry) => {
    const label = entry.group || monthGroup(0);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(entry);
    else groups.push({ label, items: [entry] });
  });

  /* El arte de la actividad viene del sistema de diseño, con su propio
     círculo lavanda: la pila de monedas para lo que entra (101537:38885)
     y la moneda suelta para lo que sale (101540:26587). La cantidad de
     monedas ya dice de qué lado está el movimiento antes de leer nada. */
  const COIN_ART = { earned: "oky-activity-earned.png", used: "oky-activity-used.png" };

  /* La flecha de entrar y salir se mudó del chip al avatar
     (101537:38626 y 101537:38667): el chip se queda con la palabra y la
     moneda lleva encima la insignia que dice en qué dirección se movió
     el saldo. Antes la misma flecha salía dos veces en la misma fila. */
  const chipFor = (positive, label) =>
    positive ? { label: label || "Ganado", tone: "success" } : { label: "Usado", tone: "neutral" };

  /* Y la insignia, que viene del sistema de diseño con su círculo
     puesto: la verde hacia arriba (101556:3106) para lo que entra y la
     gris hacia abajo (101556:3107) para lo que sale. Antes era una
     flecha de Font Awesome dentro de un círculo pintado en CSS, que se
     parecía pero no era la pieza. */
  const badgeFor = (positive) =>
    positive
      ? { src: "oky-activity-up-aqua-oscuro.png", tone: "up" }
      : { src: "oky-activity-down.png", tone: "down" };

  const historyRow = ({ date, amount, order, positive, chip }) =>
    renderHistoryCard({
      key: "oky-cash",
      id: "99135:104411",
      layout: "row",
      icon: { src: positive ? COIN_ART.earned : COIN_ART.used, badge: badgeFor(positive) },
      date,
      amount,
      /* El signo manda el color: verde oscuro lo que entra, rojo lo que
         sale. La molécula ya acepta el tono por argumento. */
      amountTone: positive ? "credit" : "debit",
      meta: { type: "order", note: order },
      chip: chipFor(positive, chip),
    });

  /* En el Historial, OKY Cash usa la misma card que Gift Cards, OKY
     Vales y Servicios (avatar, fecha, «#orden · …», monto y chevron), así
     que saltar de una pestaña a otra no cambia de tamaño ni de forma. El
     avatar es la moneda con su insignia y, al abrirla, cada línea lleva
     el logo de la marca como los vales del stack. Las cards grandes se
     quedan en la actividad de Mi billetera. */
  const brandOf = (label) => {
    const pr = Object.values(PRODUCTS).find((x) => x.label === label);
    const food = pr && pr.food && FOOD_BRANDS[pr.brand];
    if (food) return { brand: food.label, what: pr.label, art: food.art, bg: "#ffffff" };
    if (pr) return { brand: pr.label, art: pr.art, bg: pr.bg || "#ffffff" };
    return null;
  };
  /* La línea copia la de los vales: logo, marca y, donde va el
     producto, la moneda con lo que pasó en el verde de OKY Cash y en
     bold. El monto, a la derecha. */
  const miniLine = (kind, { label, amount }) => {
    const b = brandOf(label);
    const tone = kind === "debit" ? "debit" : "credit";
    const what = kind === "debit" ? "Pagado con OKY Cash" : kind === "refund" ? "Reembolso en OKY Cash" : "OKY Cash ganado";
    const logo = b
      ? `<span class="oky-hist-logo" style="background:${b.bg}"><img src="${b.art}" alt="" /></span>`
      : `<span class="oky-hist-logo is-icon"><i class="fa-solid fa-${label === "Costo por servicio" ? "receipt" : "coins"}" aria-hidden="true"></i></span>`;
    return `
      <div class="oky-hist-item">
        <span class="oky-hist-item-main">
          ${logo}
          <span class="oky-hist-text">
            <span class="oky-hist-brand">${escapeHtml(b ? b.brand : label)}</span>
            <span class="oky-hist-cash-what"><img src="oky-cash-coin.png" alt="" />${what}</span>
          </span>
        </span>
        <span class="oky-hist-cash-amt is-${tone}">${amount}</span>
      </div>`;
  };
  const miniCard = ({ id, kind, order, total, lines }) => {
    const positive = kind !== "debit";
    const open = state.hist.open.includes(id);
    const word = kind === "debit" ? "Usado" : kind === "refund" ? "Reembolso" : "Ganado";
    const badge = badgeFor(positive);
    const num = String(order.id).replace(/^Orden\s*#?/, "");
    return `
      <article class="oky-hist-card is-cash${open ? " is-open" : ""}" data-card="${id}">
        <button class="oky-hist-head" data-action="hist-toggle" data-id="${id}" type="button" aria-expanded="${open}">
          <span class="oky-hist-avatar is-cash">
            <img src="${positive ? COIN_ART.earned : COIN_ART.used}" alt="" />
            <span class="oky-hist-badge is-${badge.tone}"><img src="${badge.src}" alt="" /></span>
          </span>
          <span class="oky-hist-titles">
            <span class="oky-hist-date">${order.date}</span>
            <span class="oky-hist-note">#${num} · ${word}</span>
          </span>
          <span class="oky-hist-amount is-${positive ? "credit" : "debit"}">${positive ? "+" : "-"} ${money(Math.abs(total))}</span>
          <i class="fa-solid fa-chevron-${open ? "down" : "right"} oky-hist-go" aria-hidden="true"></i>
        </button>
        ${
          open
            ? `<hr class="oky-hist-divider" />
        <div class="oky-hist-items">${lines.map((l) => miniLine(kind, l)).join("")}</div>`
            : ""
        }
      </article>`;
  };
  const miniCards = (order) => {
    const credits = order.items.filter((i) => i.kind !== "debit" && i.kind !== "refund");
    const debits = order.items.filter((i) => i.kind === "debit");
    const refunds = order.items.filter((i) => i.kind === "refund");
    const sum = (list) => list.reduce((t, i) => t + (i.value || 0), 0);
    const usedLines = debits.flatMap((i) => i.detail || []);
    return [
      credits.length
        ? miniCard({ id: `cash:${order.id}`, kind: "credit", order, total: sum(credits),
            lines: credits.map((i) => ({ label: i.label || i.order, amount: i.amount })) })
        : "",
      debits.length
        ? miniCard({ id: `cash:${order.id}#usado`, kind: "debit", order, total: sum(debits),
            lines: usedLines.length ? usedLines : debits.map((i) => ({ label: i.label, amount: i.amount })) })
        : "",
      refunds.length
        ? miniCard({ id: `cash:${order.id}#reembolso`, kind: "refund", order, total: sum(refunds),
            lines: refunds.flatMap((i) => i.detail || []) })
        : "",
    ].join("");
  };

  /* La lista arranca por orden, no por vale: una fila por compra con lo
     que movió en total. El desglose por marca —que es lo bueno— queda
     detrás de un toque, así que la primera pantalla no abruma. */
  const orderRow = (order) => {
    if (historial) return miniCards(order);
    /* Lo que salió y lo que entró son dos hechos distintos y cada uno
       lleva su card. Arriba lo acreditado y debajo lo debitado: leer
       primero lo que ganaste deja mejor sabor que abrir la compra con un
       número en rojo. La línea del pago ya no está en el desglose, vive
       en su propia card. */
    const debits = order.items.filter((i) => i.kind === "debit");
    const credits = order.items.filter((i) => i.kind !== "debit" && i.kind !== "refund");
    /* Lo que volvió de una compra que falló (HIS-46): entra al saldo,
       así que es un movimiento con su card, su chip «Reembolso» y el
       desglose de qué falló detrás de «Por qué volvió». */
    const refunds = order.items.filter((i) => i.kind === "refund");
    const refundId = `${order.id}#reembolso`;
    const refundOpen = state.openOrders.includes(refundId);
    const refundCard = refunds.length
      ? `
        <div class="oky-flow-order has-panel ${refundOpen ? "is-open" : ""}" data-action="toggle-order"
          data-order="${refundId}" role="button" tabindex="0" aria-expanded="${refundOpen}">
          ${historyRow({
            date: order.date,
            amount: `+ ${money(refunds.reduce((sum, i) => sum + (i.value || 0), 0))}`,
            order: order.id,
            positive: true,
            chip: "Reembolso",
          })}
          <div class="oky-flow-order-panel">
            <span class="oky-flow-order-toggle">
              Por qué volvió
              <i class="fa-solid fa-chevron-${refundOpen ? "up" : "down"}" aria-hidden="true"></i>
            </span>
            ${
              refundOpen
                ? `<ul class="oky-flow-order-detail">
                    ${refunds
                      .flatMap((i) => i.detail || [])
                      .map(
                        (i) => `
                      <li class="oky-flow-order-line">
                        <span>${i.label}</span>
                        <span class="is-credit">${i.amount}</span>
                      </li>
                    `,
                      )
                      .join("")}
                  </ul>`
                : ""
            }
          </div>
        </div>
      `
      : "";

    const spent = debits.reduce((sum, i) => sum + (i.value || 0), 0);
    const earned = credits.reduce((sum, i) => sum + (i.value || 0), 0);

    /* Lo usado también se abre: saber cuánto bajó el saldo sirve de
       poco si no se ve en qué marcas se fue. Mismo panel que el de lo
       ganado, con su propia clave para que los dos no se abran a la
       vez. */
    const usedDetail = debits.flatMap((i) => i.detail || []);
    const debitId = `${order.id}#usado`;
    const debitOpen = state.openOrders.includes(debitId);
    const debitRow = debits.length
      ? historyRow({
          date: order.date,
          amount: `- ${money(Math.abs(spent))}`,
          order: order.id,
          positive: false,
        })
      : "";
    const debitCard =
      debits.length && usedDetail.length
        ? `
        <div class="oky-flow-order has-panel ${debitOpen ? "is-open" : ""}" data-action="toggle-order"
          data-order="${debitId}" role="button" tabindex="0" aria-expanded="${debitOpen}">
          ${debitRow}
          <div class="oky-flow-order-panel">
            <span class="oky-flow-order-toggle">
              ${/* "2 marcas" solo contaba; esto dice qué se va a ver. */ ""}
              En qué lo usaste
              <i class="fa-solid fa-chevron-${debitOpen ? "up" : "down"}" aria-hidden="true"></i>
            </span>
            ${
              debitOpen
                ? `<ul class="oky-flow-order-detail">
                    ${usedDetail
                      .map(
                        (i) => `
                      <li class="oky-flow-order-line">
                        <span>${i.label}</span>
                        <span class="is-debit">${i.amount}</span>
                      </li>
                    `,
                      )
                      .join("")}
                  </ul>`
                : ""
            }
          </div>
        </div>
      `
        : debitRow;

    /* Como en HIS-01: lo ganado, lo usado y, al final, lo que volvió. */
    if (!credits.length) return `${debitCard}${refundCard}`;

    /* También con un solo movimiento se despliega: que unas órdenes
       abran y otras no obliga a adivinar cuáles esconden algo. Abrir y
       encontrar la marca con el mismo monto confirma de dónde salió. */
    const open = state.openOrders.includes(order.id);

    return `
      <div class="oky-flow-order has-panel ${open ? "is-open" : ""}" data-action="toggle-order"
        data-order="${order.id}" role="button" tabindex="0" aria-expanded="${open}">
        ${historyRow({
          date: order.date,
          amount: `+ ${money(earned)}`,
          order: order.id,
          positive: true,
        })}
        <div class="oky-flow-order-panel">
          <span class="oky-flow-order-toggle">
            ${/* Espejo de "En qué lo usaste": la misma pregunta del otro
                 lado. "2 movimientos" contaba cuántas líneas hay; esto
                 dice qué se va a ver, que son las marcas que lo
                 generaron. */ ""}
            Con qué lo ganaste
            <i class="fa-solid fa-chevron-${open ? "up" : "down"}" aria-hidden="true"></i>
          </span>
          ${
            open
              ? `<ul class="oky-flow-order-detail">
                  ${credits
                    .map(
                      (i) => `
                    <li class="oky-flow-order-line">
                      <span>${i.label || i.order}</span>
                      <span class="is-credit">${i.amount}</span>
                    </li>
                  `,
                    )
                    .join("")}
                </ul>`
              : ""
          }
        </div>
      </div>
      ${debitCard}
      ${refundCard}
    `;
  };

  const rows = groups.length
    ? groups
        .map((group) => {
          /* Dentro del mes, los movimientos se juntan por orden. */
          const orders = [];
          group.items.forEach((entry) => {
            const found = orders.find((o) => o.id === entry.order);
            if (found) found.items.push(entry);
            else orders.push({ id: entry.order, date: entry.date, items: [entry] });
          });

          return `
          <div class="oky-flow-history-group">
            <h2 class="oky-flow-history-label">${historial ? histMonthOf(orders[0].date) : group.label}</h2>
            ${orders.map(orderRow).join("")}
          </div>
        `;
        })
        .join("")
    : "";

  /* Sin movimientos no hay nada que filtrar ni buscar, y tampoco
     tarjeta: una tarjeta en $0.00 no dice nada. Va solo el estado vacío
     (F00-FT-43, Wallet / Estado vacío de MARS), armado igual que el de
     Métodos de pago para que los dos caigan a la misma altura al cambiar
     de pestaña. Explica cómo se empieza a ganar y manda a las gift cards
     de USA. */
  /* En el Historial no va la tarjeta de saldo: arriba están las
     pestañas, y el vacío es el de HIS-42 («Aún no tienes movimientos»). */
  if (historial) {
    return groups.length
      ? histActivityFrame(`<div class="oky-flow-history">${rows}</div>`)
      : histEmptyState("cash");
  }

  if (!groups.length) {
    return `
    <div class="oky-flow-section is-cash-empty" style="gap:8px">
      <div class="oky-flow-cash-empty is-wallet is-cash">
        <span class="oky-flow-cash-empty-art"><img src="oky-cash-coin.png" alt="" /></span>
        <h2 class="oky-flow-cash-empty-title">Aún no has ganado OKY Cash</h2>
        <p class="oky-flow-cash-empty-note">Compra una gift card en USA y usa el saldo que ganes en tus próximas compras.</p>
        <button class="btn btn-primary btn-large oky-flow-cash-empty-cta" data-action="nav:home" type="button">
          Explorar gift cards de USA
        </button>
      </div>
    </div>
  `;
  }

  return `
    <div class="oky-flow-section" style="gap:16px">
      ${/* Tocar la tarjeta baja al último movimiento, como un ancla: el
           saldo dice cuánto hay y lo de abajo dice de dónde salió. El
           lápiz tiene su propia acción y la gana por estar más adentro. */ ""}
      <div class="oky-flow-cash-jump" data-action="cash-jump" role="button" tabindex="0"
        aria-label="Ver el último movimiento">${renderPaymentCard(cash)}</div>

      <div class="oky-flow-home-head">
        <span class="oky-flow-section-head" style="padding:0">ACTIVIDAD</span>
        <button class="btn btn-outlined btn-small" type="button">
          <i class="fa-solid fa-sliders" aria-hidden="true"></i>&nbsp;Filtrar
        </button>
      </div>

      <div class="input-wrapper" style="width:100%">
        <i class="fa-solid fa-magnifying-glass search-icon" aria-hidden="true"></i>
        <input class="input-field search-input search-input-empty" value="" placeholder="Buscar" readonly />
      </div>

      <div class="oky-flow-history">${rows}</div>
    </div>
  `;
}

/* ── Historial (Menú › Historial · MARS 9082:102253) ──────
   Cada orden pagada en el prototipo queda aquí, en la pestaña de lo que
   compró: OKY Cash (los movimientos del saldo), Gift Cards (USA), OKY
   Vales (Guatemala) y Servicios. Una orden que junta vales y un pago de
   servicio sale en las dos pestañas, cada una con lo suyo.

   La card es «History Card / Orden» de MARS (9121:101468): avatar de
   para quién fue, fecha, número de orden y destinatario, el monto y el
   chevron. Abierta, cada ítem es «History Card / Ítem» con su pastilla
   de «History Card / Estado» (sin ícono, color semántico) y su ⋮, que
   abre la hoja «Sheet / Opciones del vale» que le toca a ese estado
   (tabla 9124:101141). Al pie, el reembolso, el OKY Cash ganado o el
   código promocional. */

/* /apple solo vende gift cards de USA: una sola lista, sin pestañas. */
const HIST_TABS = APPLE_ROUTE ? WALLET_TABS.filter((t) => t.key === "gift") : WALLET_TABS;

/* El vacío de cada pestaña (HIS-42…45): mismo «Wallet / Estado vacío»
   de Mis compras, con su copy y su botón. */
const HIST_EMPTY = {
  cash: {
    art: "oky-cash-coin.png",
    title: "Aún no tienes movimientos",
    note: "Cuando ganes o uses OKY Cash, cada movimiento aparece aquí con su orden.",
    cta: "Explorar gift cards de USA",
    action: "nav:home",
  },
  gift: {
    art: "wallet-tab-giftcards.png",
    title: "Aún no compras gift cards",
    note: "Aquí verás cada compra de gift cards de USA, con su detalle y su recibo.",
    cta: "Explorar gift cards de USA",
    action: "nav:home",
  },
  vales: {
    art: "wallet-tab-vales.png",
    title: "Aún no compras OKY Vales",
    note: "Aquí verás los vales para comer o recargar que compres, con su estado.",
    cta: "Explorar OKY Vales",
    action: "nav:homegua",
  },
  servicios: {
    art: "wallet-tab-servicios.png",
    title: "Aún no pagas servicios",
    note: "Aquí verás tus pagos de luz, agua o internet, con su comprobante.",
    cta: "Pagar un servicio",
    action: "nav:homegua",
  },
};

function histEmptyState(tab) {
  const copy = HIST_EMPTY[tab] || HIST_EMPTY.gift;
  return `
    <div class="oky-flow-section oky-hist-empty">
      <div class="oky-flow-cash-empty is-wallet${tab === "cash" ? " is-cash" : ""}">
        <span class="oky-flow-cash-empty-art"><img src="${copy.art}" alt="" /></span>
        <h2 class="oky-flow-cash-empty-title">${copy.title}</h2>
        <p class="oky-flow-cash-empty-note">${copy.note}</p>
        <button class="btn btn-primary btn-large oky-flow-cash-empty-cta" data-action="${copy.action}" type="button">
          ${copy.cta}
        </button>
      </div>
    </div>
  `;
}

/* «ACTIVIDAD» con Filtrar y el buscador, como en HIS-01 / HIS-08. */
function histActivityFrame(inner) {
  return `
    <div class="oky-flow-section oky-hist-list">
      <div class="oky-flow-home-head">
        <span class="oky-flow-section-head" style="padding:0">ACTIVIDAD</span>
        <button class="btn btn-outlined btn-small" type="button">
          <i class="fa-solid fa-sliders" aria-hidden="true"></i>&nbsp;Filtrar
        </button>
      </div>
      <div class="input-wrapper" style="width:100%">
        <i class="fa-solid fa-magnifying-glass search-icon" aria-hidden="true"></i>
        <input class="input-field search-input search-input-empty" value="" placeholder="Buscar" readonly />
      </div>
      ${inner}
    </div>
  `;
}

/* «03 / DIC / 2026» → «DICIEMBRE 2026»: el Historial nombra el mes
   siempre, también el que corre. */
function histMonthOf(date) {
  const [, mon, year] = String(date || "").split(" / ");
  const at = MONTHS_SHORT.indexOf(mon);
  return at >= 0 ? `${MONTHS_LONG[at]} ${year}` : String(date || "");
}

/* A qué pestaña va cada ítem de la orden. */
function histSectionOf(p) {
  if (p.corr) return "servicios";
  return sectionOfVoucher(p.productKey);
}

/* Si el vale ya se marcó como usado (el mismo interruptor de Mis
   compras: lo marcado aquí se ve allá y al revés). */
function histIsUsed(state, p) {
  if (!state.purchases.some((x) => x.id === p.id)) return false;
  return state.archivedVouchers.includes(unitId(p.productKey, unitOfPurchase(state, p)));
}

/* El estado de cada ítem, con lo decidido en la tabla de MARS:
   · Fallido: la compra o el pago no se hizo.
   · Pagado: pago de servicio.
   · Gift card de USA y vale de GT cuyo canje no podemos trackear
     (Cemaco): «Sin usar» hasta que se marca, y entonces «Usada».
   · Recarga telco (Tigo, yayo): «Exitoso», ya se acreditó.
   · El resto de vales de GT tienen estado en tiempo real (cashi):
     «Sin canjear». */
function histStatus(state, p) {
  if (p.failed) return "Fallido";
  /* Tigo se queda en proceso (ver PROCESSING_KEYS). */
  if (isProcessing(p)) return "En proceso";
  if (p.corr || sectionOfVoucher(p.productKey) === "servicios") return "Pagado";
  const product = PRODUCTS[p.productKey] || {};
  if (sectionOfVoucher(p.productKey) === "gift" || product.untracked) {
    return histIsUsed(state, p) ? "Usada" : "Sin usar";
  }
  if (p.productKey === "tigo" || product.telco) return "Exitoso";
  return "Sin canjear";
}

const HIST_TONE = {
  Exitoso: "success",
  Reembolsado: "success",
  Pagado: "success",
  "Sin canjear": "info",
  "Sin usar": "info",
  "En proceso": "info",
  Canjeado: "neutral",
  Usada: "neutral",
  Expirado: "warning",
  Agotado: "warning",
  Fallido: "error",
};

/* Qué hoja abre el ⋮ de cada estado (columna «Opciones ⋮» de la tabla).
   «Marcar como usada» es de lo que se compró para uno mismo (lo
   comprado para otros lo usa otra persona), salvo los vales sin tiempo
   real (Cemaco), que se marcan también en Para otros. */
function histSheetOf(state, p) {
  const status = histStatus(state, p);
  if (status === "Fallido") return "fallido";
  if (status === "En proceso") return "proceso";
  if (status === "Pagado") return "servicios";
  if ((status === "Sin usar" || status === "Usada") && (p.forSelf || (PRODUCTS[p.productKey] || {}).untracked)) return "giftcard";
  return "default";
}

/* Marca, producto, logo y fondo de un ítem, en el formato de MARS:
   «Krispy Kreme · eGift Card $50», «Cemaco · Vale de Q300»,
   «Tigo · Recarga de Q70», «EEGSA · Pago a servicios por Q144». */
function histItemText(p) {
  const product = PRODUCTS[p.productKey] || {};
  const brand = payDetailBrandOf(p);
  const q = (v) => `Q${bigQuetzal(Number(v) || 0)}`;
  let what;
  if (p.corr) what = `Pago a servicios por ${q(p.quetzales)}`;
  else if (product.food) what = product.label;
  else if (p.productKey === "tigo") what = p.quetzales != null ? `Recarga de ${q(p.quetzales)}` : `Recarga de ${money(p.amount)}`;
  else if (product.quetzal) what = `${product.telco ? "Recarga" : "Vale"} de ${q(p.quetzales)}`;
  else what = `eGift Card $${bigAmount(Number(p.amount) || 0)}`;
  const bg = product.food ? "#ffffff" : product.bg || "#ffffff";
  return { brand: brand.label, what, art: brand.art, bg };
}

/* Las cards de una pestaña: una por orden, solo con lo de esa sección. */
function histCards(state, tab) {
  return state.orders
    .map((order) => {
      const items = order.items.map((p, idx) => ({ p, idx })).filter(({ p }) => histSectionOf(p) === tab);
      if (!items.length) return null;
      const sections = [...new Set(order.items.map(histSectionOf))];
      return { id: `${order.num}:${tab}`, order, tab, items, solo: sections.length === 1, first: sections[0] === tab };
    })
    .filter(Boolean);
}

/* Las cuentas de servicio se nombran por proveedor: «EEGSA», «EMPAGUA». */
function histWhoOf(state, card) {
  const { order, items } = card;
  if (card.tab === "servicios") {
    return [...new Set(items.map(({ p }) => (PRODUCTS[p.productKey] || {}).label).filter(Boolean))].join(", ");
  }
  const other = items.find(({ p }) => !p.forSelf);
  if (!other) return "Mi número";
  return other.p.to || (order.recipient && order.recipient !== "Para mí" ? order.recipient : "Mi número");
}

/* Avatar de la card: el emoji de para quién fue o, en servicios, el
   ícono 3D del servicio (Ícono servicio 3D de MARS). */
function histAvatarOf(card) {
  if (card.tab === "servicios") {
    const key = (card.items[0] || {}).p.productKey;
    const src = key === "empagua" ? "servicio-3d-agua.png" : key === "eegsa" ? "servicio-3d-electrica.png" : "pagos-ic-servicios.png";
    return `<span class="oky-hist-avatar is-service"><img src="${src}" alt="" /></span>`;
  }
  const self = card.items.every(({ p }) => p.forSelf);
  return `<span class="oky-hist-avatar"><img src="${self ? "oky-emoji-para-mi.png" : "oky-emoji-para-otros.png"}" alt="" /></span>`;
}

function histItemRow(state, card, { p, idx, units }) {
  const t = histItemText(p);
  const status = histStatus(state, p);
  const ref = `${card.order.num}:${idx}`;
  return `
    <div class="oky-hist-item${p.failed ? " is-failed" : ""}">
      <button class="oky-hist-item-main" data-action="hist-item" data-ref="${ref}" type="button"
        aria-label="Ver ${escapeHtml(t.brand)}, ${escapeHtml(t.what)}">
        <span class="oky-hist-logo" style="background:${t.bg}">
          <img src="${t.art}" alt="" />
          ${p.failed ? `<span class="oky-hist-x" aria-hidden="true"><i class="fa-solid fa-circle-xmark"></i></span>` : ""}
        </span>
        <span class="oky-hist-text">
          <span class="oky-hist-brand">${escapeHtml(t.brand)}</span>
          <span class="oky-hist-product">${units > 1 ? `${units} × ` : ""}${escapeHtml(t.what)}</span>
        </span>
      </button>
      <span class="oky-hist-pill is-${HIST_TONE[status] || "success"}">${status}</span>
      <button class="oky-hist-more" data-action="hist-menu" data-ref="${ref}" type="button" aria-label="Opciones de ${escapeHtml(t.brand)}">
        <i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i>
      </button>
    </div>
  `;
}

/* Al pie de la card, lo que movió el dinero además de lo comprado. Un
   pago mixto se reembolsa por método: una fila por tarjeta y otra por
   OKY Cash, nunca juntas. */
function histFooters(card) {
  const { order } = card;
  const failed = card.items.some(({ p }) => p.failed);
  const coin = `<img class="oky-hist-foot-coin" src="oky-cash-coin.png" alt="" />`;
  const rows = [];
  if (failed && order.cardRefund > 0) {
    rows.push(`<div class="oky-hist-foot is-card"><i class="fa-solid fa-building-columns" aria-hidden="true"></i><span>Reembolso a tu tarjeta</span><strong>${money(order.cardRefund)}</strong></div>`);
  }
  if (failed && order.cashRefund > 0) {
    rows.push(`<div class="oky-hist-foot is-cash">${coin}<span>Reembolso en OKY Cash</span><strong>${money(order.cashRefund)}</strong></div>`);
  }
  if (order.earned > 0 && card.tab === "gift") {
    rows.push(`<div class="oky-hist-foot is-cash">${coin}<span>OKY Cash ganado</span><strong>+${money(order.earned)}</strong></div>`);
  }
  if (order.promoOff > 0 && card.first) {
    rows.push(`<div class="oky-hist-foot is-promo"><i class="fa-solid fa-tag" aria-hidden="true"></i><span>Código promocional</span><strong>−${money(order.promoOff)}</strong></div>`);
  }
  return rows.join("");
}

function histOrderCard(state, card) {
  const open = state.hist.open.includes(card.id);
  const amount = card.solo ? card.order.total : card.items.reduce((sum, { p }) => sum + (p.amount || 0), 0);
  /* Las unidades iguales de una misma línea (tres hamburguesas) van en
     una fila; las gift cards no, que cada una se marca por su cuenta. */
  const rows = [];
  card.items.forEach(({ p, idx }) => {
    const status = histStatus(state, p);
    const k = `${p.productKey}|${p.amount}|${p.quetzales}|${status}`;
    const same = sectionOfVoucher(p.productKey) !== "gift" && !p.corr && rows.find((r) => r.k === k);
    if (same) same.units += 1;
    else rows.push({ k, p, idx, units: 1 });
  });
  /* Como en el stack: lo vigente arriba y, al final, lo usado y lo
     fallido (lo fallido de último). El orden de compra se respeta
     dentro de cada grupo. */
  const rank = (r) => {
    const st = histStatus(state, r.p);
    return st === "Fallido" ? 2 : /^Usad|^Canjead/.test(st) ? 1 : 0;
  };
  rows.sort((a, b) => rank(a) - rank(b));
  return `
    <article class="oky-hist-card${open ? " is-open" : ""}${state.hist.flash === card.id ? " is-flash" : ""}" data-card="${card.id}">
      <button class="oky-hist-head" data-action="hist-toggle" data-id="${card.id}" type="button" aria-expanded="${open}">
        ${histAvatarOf(card)}
        <span class="oky-hist-titles">
          <span class="oky-hist-date">${card.order.date}</span>
          <span class="oky-hist-note">#${card.order.num} · ${escapeHtml(histWhoOf(state, card))}</span>
        </span>
        <span class="oky-hist-amount">${money(amount)}</span>
        <i class="fa-solid fa-chevron-${open ? "down" : "right"} oky-hist-go" aria-hidden="true"></i>
      </button>
      ${
        open
          ? `<hr class="oky-hist-divider" />
      <div class="oky-hist-items">${rows.map((r) => histItemRow(state, card, r)).join("")}</div>
      ${histFooters(card)}`
          : ""
      }
    </article>
  `;
}

function histOrders(state, tab) {
  const cards = histCards(state, tab);
  if (!cards.length) return histEmptyState(tab);
  const groups = [];
  cards.forEach((card) => {
    const label = histMonthOf(card.order.date);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.cards.push(card);
    else groups.push({ label, cards: [card] });
  });
  return histActivityFrame(`
    <div class="oky-flow-history">
      ${groups
        .map(
          (g) => `
        <div class="oky-flow-history-group">
          <h2 class="oky-flow-history-label">${g.label}</h2>
          ${g.cards.map((c) => histOrderCard(state, c)).join("")}
        </div>`,
        )
        .join("")}
    </div>
  `);
}

/* La pestaña con la que abre (la de la última orden, o OKY Cash) y la
   card de esa orden, para resaltarla. Las cards abren siempre cerradas. */
function histEntryOf(state) {
  const last = state.orders[0];
  if (!last) return { tab: HIST_TABS[0].key, card: null };
  const tab = histSectionOf(last.items[0]);
  return { tab, card: `${last.num}:${tab}` };
}

/* Un ítem del Historial a partir de su referencia «orden:índice». */
function histFind(state, ref) {
  const [num, idx] = String(ref || "").split(":").map(Number);
  const order = state.orders.find((o) => o.num === num);
  const p = order ? order.items[idx] : null;
  return order && p ? { order, p } : null;
}

function screenHistorial(state) {
  const tab = HIST_TABS.some((t) => t.key === state.hist.tab) ? state.hist.tab : HIST_TABS[0].key;
  return `
    ${statusBar()}
    ${titledHeader("Historial")}
    ${HIST_TABS.length < 2 ? "" : `<section class="plateu-molecule is-static is-default oky-flow-wallet-nav oky-hist-tabs" role="tablist" aria-label="Tipo de movimiento">
      <div class="plateu-track is-static">
        ${HIST_TABS.map(
          (t) => `
          <button class="plateu-item${t.key === tab ? " is-on" : ""}" type="button" role="tab"
            data-action="hist-tab" data-section="${t.key}" aria-selected="${t.key === tab}">
            <div class="plateu-icon-wrap"><img class="plateu-icon" src="${t.icon}" alt="" /></div>
            ${t.key === tab ? `<span class="plateu-chip is-outlined">${t.label}</span>` : `<span class="plateu-label">${t.label}</span>`}
          </button>
        `,
        ).join("")}
      </div>
    </section>`}
    ${tab === "cash" ? okyCashActivity(state, { historial: true }) : histOrders(state, tab)}
    ${navbar("", state)}
  `;
}

/* «Sheet / Opciones del vale» (9079:139720): las acciones que tocan
   según el estado del ítem. Los interruptores (marcar como usada, el
   recordatorio de pago) cambian ahí mismo. */
function histMenuSheet(state) {
  const found = histFind(state, state.sheet.ref);
  if (!found) return "";
  const { p } = found;
  const t = histItemText(p);
  const kind = histSheetOf(state, p);
  const ref = state.sheet.ref;
  const row = (act, icon, label, style = "solid") => `
    <button class="oky-flow-cardmenu-row oky-hist-sheet-row" data-action="hist-act" data-do="${act}" data-ref="${ref}" type="button">
      <i class="fa-${style} fa-${icon} oky-hist-sheet-icon" aria-hidden="true"></i>
      <span class="oky-flow-cardmenu-label">${label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
    </button>`;
  const toggle = (act, icon, label, on) => `
    <button class="oky-flow-cardmenu-row oky-hist-sheet-row oky-flow-switch${on ? " is-on" : ""}" data-action="hist-act" data-do="${act}" data-ref="${ref}"
      type="button" role="switch" aria-checked="${on}">
      <i class="fa-solid fa-${icon} oky-hist-sheet-icon" aria-hidden="true"></i>
      <span class="oky-flow-cardmenu-label">${label}</span>
      <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
    </button>`;
  const acc = p.corr ? state.svc.accounts[p.corr] : null;
  const vale = sectionOfVoucher(p.productKey) !== "gift";
  const rows =
    kind === "proceso"
      ? /* «Sheet / Opciones del vale · En proceso»: volver a comprar
           queda apagado, con la pastilla que dice por qué, y no hay foto
           que mandar porque el código todavía no llega. */
        [
          `<div class="oky-flow-cardmenu-row oky-hist-sheet-row is-disabled" aria-disabled="true">
            <i class="fa-solid fa-cart-shopping oky-hist-sheet-icon" aria-hidden="true"></i>
            <span class="oky-flow-cardmenu-label">Agregar al carrito</span>
            <span class="oky-hist-pill is-info">En proceso</span>
            <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
          </div>`,
          row("detail", "magnifying-glass", "Ver detalle del vale"),
          row("receipt", "file-invoice-dollar", "Enviar recibo"),
        ]
      : kind === "fallido"
      ? [
          row("rebuy", "cart-shopping", p.corr ? "Pagar de nuevo" : "Volver a comprar"),
          row("what", "circle-question", "¿Qué pasó?"),
          row("detail", "magnifying-glass", "Ver detalle del vale"),
          row("receipt", "file-invoice-dollar", "Enviar recibo"),
        ]
      : kind === "servicios"
        ? [
            row("payagain", "rotate-right", "Pagar de nuevo"),
            row("detail", "magnifying-glass", "Ver detalle"),
            acc ? toggle("reminder", "calendar-check", "Activar recordatorio", !!acc.reminder) : "",
            row("receipt", "file-invoice-dollar", "Enviar recibo"),
          ]
        : kind === "giftcard"
          ? [
              row("cart", "cart-shopping", "Agregar al carrito"),
              /* Cemaco comprado Para otros conserva «Mándale foto». */
              p.forSelf ? "" : row("photo", "camera", "Mándale foto"),
              toggle("used", "check-double", vale ? "Marcar como usado" : "Marcar como usada", histIsUsed(state, p)),
              row("detail", "magnifying-glass", "Ver detalle"),
              row("receipt", "file-invoice-dollar", "Enviar recibo"),
            ]
          : [
              row("cart", "cart-shopping", "Agregar al carrito"),
              row("photo", "camera", "Mándale foto"),
              row("detail", "magnifying-glass", "Ver detalle del vale"),
              row("receipt", "file-invoice-dollar", "Enviar recibo"),
            ];
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-cardmenu oky-hist-sheet" role="dialog" aria-modal="true" aria-label="Opciones de ${escapeHtml(t.brand)}">
      <span class="oky-hist-sheet-handle" aria-hidden="true"></span>
      ${rows.join("")}
    </section>
  `;
}

/* ── OKY Cash de la versión 3 ────────────────────────────
   La misma pantalla de siempre —la tarjeta arriba y la actividad
   debajo— sin el plateu, que en la 3 no existe. Se llega desde la
   pastilla de saldo del wallet, y su botón dice "Conoce más": aquí la
   actividad ya está debajo, así que mandar a verla no llevaría a
   ninguna parte. */
/* Arriba, el mismo selector de dos mitades de Mis compras, sin emojis:
   a la izquierda OKY Cash —la moneda— y a la derecha los métodos de
   pago —la tarjeta dorada de las filas de pago—. Así el saldo y con qué
   se paga viven juntos, en el mismo sitio que Para mí y Compartidas. */
const CASH_SOLO_TABS = [
  { key: "cash", label: "OKY Cash", icon: "oky-cash-coin.png" },
  { key: "methods", label: "Métodos de pago", icon: "oky-card-3d.png" },
];

function cashSoloSeg(state, active) {
  const on = active || (state.cashSoloTab === "methods" ? "methods" : "cash");
  return `
    <section class="oky-flow-wallet-seg is-cash-solo" role="tablist" aria-label="OKY Cash y métodos de pago">
      ${CASH_SOLO_TABS.map(
        (t) => `
        <button class="oky-flow-wallet-seg-item${t.key === on ? " is-on" : ""}" type="button" role="tab"
          data-action="cashsolo-tab" data-tab="${t.key}" aria-selected="${t.key === on}">
          <img class="oky-flow-wallet-seg-icon" src="${t.icon}" alt="" />${t.label}
        </button>
      `,
      ).join("")}
    </section>
  `;
}

/* "Agregar tarjeta", arriba de la tarjeta elegida, como siempre. */
function methodMore(card) {
  return `<button class="oky-flow-method-more" data-action="card-menu" data-card="${card.key}" type="button"
    aria-label="Opciones de la tarjeta ${card.label}"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button>`;
}

/* El menú de los tres puntos: una hoja corta sobre el atenuado, con las
   dos cosas que se hacen con una tarjeta guardada. */
function cardMenuSheet(state) {
  const card = CARDS.find((c) => c.key === state.sheet.card);
  if (!card) return "";
  const row = (action, icon, label) => `
    <button class="oky-flow-cardmenu-row" data-action="${action}" data-card="${card.key}" type="button">
      <img class="oky-flow-cardmenu-icon" src="${icon}" alt="" />
      <span class="oky-flow-cardmenu-label">${label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
    </button>
  `;
  /* Si ya es la de pago, marcarla no haría nada: la fila lo dice en vez
     de ofrecerlo, y la hoja deja solo lo que sí se puede hacer. */
  const isDefault = (defaultCardOf(state) || {}).key === card.key;
  const defaultRow = isDefault
    ? `<div class="oky-flow-cardmenu-row is-static" role="note">
        <img class="oky-flow-cardmenu-icon" src="icon-check-3d.png" alt="" />
        <span class="oky-flow-cardmenu-label">Es tu tarjeta para pago</span>
      </div>`
    : row("card-default", "icon-check-3d.png", "Marcar como tarjeta para pago");
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-cardmenu" role="dialog" aria-modal="true" aria-label="Opciones de la tarjeta ${card.label}">
      <p class="oky-flow-cardmenu-title">Tarjeta ${card.label}</p>
      ${defaultRow}
      ${row("card-delete", "icon-eliminar-3d.png", "Eliminar")}
    </section>
  `;
}

function addCardButton() {
  return `
    <button class="oky-flow-addcard" data-action="add-card" type="button">
      <i class="fa-solid fa-plus" aria-hidden="true"></i>Agregar tarjeta crédito/débito
    </button>
  `;
}

/* Sin tarjetas guardadas: la misma pieza que los vacíos del wallet y de
   OKY Cash, con la tarjeta dorada y un botón que agrega la primera. */
function methodsEmpty(charge = 0) {
  /* Viniendo de una compra, la primera tarjeta se cobra al guardarla
     (Primer), y el botón lo avisa con el monto. */
  return `
    <div class="oky-flow-cash-empty is-wallet is-methods">
      <span class="oky-flow-cash-empty-art"><img src="oky-card-3d.png" alt="" /></span>
      <h2 class="oky-flow-cash-empty-title">Aún no tienes tarjetas</h2>
      <p class="oky-flow-cash-empty-note">Agrega una tarjeta de crédito o débito para pagar tus compras.</p>
      <button class="btn btn-primary btn-large oky-flow-cash-empty-cta" data-action="add-card" type="button">
        ${charge > 0 ? `Agregar y pagar - ${money(charge)}` : "Agregar tarjeta crédito/débito"}
      </button>
    </div>
  `;
}

/* Los métodos de pago guardados: la tarjeta elegida arriba y la lista
   para cambiarla, sin la fila de OKY Cash. Es la misma desde Tu
   billetera y desde el checkout; desde el checkout se le suma abajo el
   botón de "Ir a pagar" (screenMethods). */
function cashSoloMethods(state, { charge = 0 } = {}) {
  const cards = savedCards(state);
  /* El radio elige qué tarjeta se mira; la de arriba dice si es la de
     pago o una secundaria. Solo una es para pago, y se cambia desde los
     tres puntos con "Marcar como tarjeta para pago". */
  const selected = selectedCardOf(state);
  if (!selected) return `<div class="oky-flow-section" style="gap:8px">${methodsEmpty(charge)}</div>`;
  const top = methodTopCard(state, selected);
  return `
    <div class="oky-flow-section" style="gap:8px">
      ${/* La tarjeta va primero, a la misma altura que la de OKY Cash:
           al cambiar de pestaña no salta. "Agregar tarjeta" baja a
           debajo de ella. */ ""}
      <div style="display:flex;justify-content:center;width:100%">${renderPaymentCard(top)}</div>

      ${addCardButton()}

      <div class="oky-flow-method-list" style="width:100%">
        ${cards.map((card) => {
          const isSelected = card.key === selected.key;
          return `
            <div class="oky-flow-method-group">
              <div class="oky-flow-method-row${isSelected ? " is-selected is-only" : ""}"
                ${isSelected ? "" : `data-action="select-card" data-card="${card.key}" role="button" tabindex="0"`}>
                <span class="oky-flow-radio${isSelected ? " is-on" : ""}" aria-hidden="true"></span>
                <img class="oky-flow-method-mark" src="oky-card-3d.png" alt="" />
                <p class="oky-flow-method-name${isSelected ? "" : " is-regular"}">${card.label}</p>
                ${/* Desde el checkout, la fila elegida dice cuánto se le cobra
                     (MARS CHK-14…17, 21). Si OKY Cash cubre todo, no hay
                     nada que cobrarle y no lleva monto. */ ""}
                ${isSelected && charge > 0 ? `<span class="oky-flow-method-amount">${money(charge)}</span>` : ""}
                ${isSelected ? methodMore(card) : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function screenCashSolo(state) {
  const methods = APPLE_ROUTE || state.cashSoloTab === "methods";
  return `
    ${statusBar()}
    ${/* Un solo título para las dos mitades: la pantalla es la
         billetera; el selector dice cuál de las dos se está mirando. */ ""}
    ${titledHeader("Mi billetera", { trailingHtml: HIST_HEADER_BTN })}
    ${APPLE_ROUTE ? "" : cashSoloSeg(state)}
    ${methods ? cashSoloMethods(state) : okyCashActivity(state)}
    ${navbar("okycash", state)}
  `;
}

/* ── Category Page (Pages/Category Page) ─────────────────
   El otro camino a la recarga. Desde el home de Guatemala, "Recargar el
   Móvil" abre el catálogo de la categoría en vez de saltar directo al
   producto: quien va a recargar no siempre sabe con qué operador, y
   elegir marca es parte de la compra. Misma anatomía que el mockup
   —cabecera, buscador y HomeCard con la parrilla de marcas— sin el
   plateu, porque recargas no tiene subcategorías que ofrecer. */
const CATEGORY_PAGES = {
  comida: {
    title: "Invitar a comer",
    section: "Comida rápida",
    brands: [
      { key: "mcdonalds", label: "McDonald's", art: "mcdonalds.webp", action: "open-plp", brand: "mcdonalds" },
      { key: "pollogranjero", label: "Pollo Granjero", art: "pollo-granjero.webp", action: "open-guapdp", product: "gua-pollogranjero" },
      { key: "burgerking", label: "Burger King", art: "burguerking.webp", action: "open-guapdp", product: "gua-burgerking" },
      { key: "pollocampero", label: "Pollo Campero", art: "pollo-campero.webp", action: "open-guapdp", product: "gua-pollocampero" },
      { key: "ihop", label: "IHOP", art: "ihop.webp", action: "open-guapdp", product: "gua-ihop" },
      { key: "dominos", label: "Domino's", art: "dominos.png", action: "open-guapdp", product: "gua-dominos" },
    ],
  },
  /* La misma página para USA. Ahí la marca de comida no vende platos
     sueltos —eso es de Guatemala— sino su gift card, así que cada teja
     va derecha a su PDP de monto. */
  comidausa: {
    /* Se llama como la teja que la abre. "Invitar a comer" es de
       Guatemala, donde lo que se compra es la comida misma; aquí se
       compra la gift card de la marca. */
    title: "Comida",
    section: "Comida rápida",
    brands: USA_FOOD_KEYS.map((key) => ({
      key,
      label: BRANDS[key].label,
      art: BRANDS[key].art,
      action: "open-pdp",
      product: key,
    })),
  },
  /* Pagos (home GT › Pagar Servicios): igual que la macro-categoría de
     staging (/app/macro-categories/5): arriba el plateu con las tres
     subcategorías y, debajo, una card por subcategoría con sus marcas.
     Tocar una subcategoría baja a su card. Íconos y logos son los de
     staging. EEGSA y EMPAGUA están activas; las demás acompañan. Los
     pagos de servicios van solos, así que aquí no hay carrito
     (MARS PSV-01B / PSV-01C). */
  servicios: {
    title: "Pagos",
    noCart: true,
    groups: [
      {
        key: "electrica",
        label: "Pago Energía Eléctrica",
        title: "Pago Energía Eléctrica",
        icon: "pagos-ic-electrica.png",
        brands: [
          { key: "deocsa", label: "Deocsa Energuate", art: "pagos-deocsa.png" },
          { key: "eegsa", label: "EEGSA", art: "pagos-eegsa.png", action: "open-eegsa" },
          { key: "deorsa", label: "Deorsa Energuate", art: "pagos-deorsa.png" },
        ],
      },
      {
        key: "telcos",
        label: "Pago Internet, Cable O Móvil",
        title: "Pago Internet, Cable o Móvil",
        icon: "pagos-ic-telcos.png",
        brands: [
          { key: "clarohogar", label: "Claro Hogar", art: "pagos-claro-hogar.png" },
          { key: "clarofactura", label: "Claro - Pagar Factura", art: "pagos-claro-hogar.png" },
          /* El logo de Tigo es un círculo azul: con su mismo azul de fondo
             el círculo se funde y la tile queda azul completa, como en
             staging y en MARS (PSV-01B). */
          { key: "tigopostpago", label: "Tigo - Postpago", art: "pagos-tigo.png", bg: "#00377B" },
          { key: "tigohogar", label: "Tigo Residencial", art: "pagos-tigo.png", bg: "#00377B" },
          { key: "sky", label: "sky", art: "pagos-sky.png" },
        ],
      },
      {
        key: "servicios",
        label: "Pago De Servicios",
        title: "Pago de Servicios",
        icon: "pagos-ic-servicios.png",
        brands: [
          { key: "cuscatlan", label: "Tarjetas Cuscatlan", art: "pagos-cuscatlan.png" },
          { key: "yayo", label: "Yayo", art: "yayo-card.webp", action: "open-guapdp", product: "gua-yayo" },
          { key: "empagua", label: "EMPAGUA", art: "pagos-empagua.png", action: "open-empagua" },
          { key: "genesis", label: "Fundación Génesis Empresarial", art: "pagos-genesis.png" },
          { key: "siman", label: "Siman", art: "pagos-siman.png" },
          { key: "leonisa", label: "Leonisa", art: "pagos-leonisa.png" },
          { key: "krediya", label: "KrediYa", art: "pagos-krediya.png" },
          { key: "esika", label: "Ésika", art: "pagos-esika.png" },
          { key: "crediopciones", label: "CrediOpciones", art: "pagos-crediopciones.png" },
          { key: "lecleire", label: "Le Cleire", art: "pagos-lecleire.png" },
        ],
      },
    ],
  },
  recargas: {
    title: "Recargar el Móvil",
    section: "Operadores",
    brands: [
      { key: "claro", label: "Claro", art: "claro.png", action: "open-tigo" },
      { key: "tigo", label: "Tigo", art: "tigo.webp", action: "open-guapdp", product: "gua-claro" },
    ],
  },
};

/* ── Buscar marcas ─────────────────────────────────────────
   El buscador del home es de mentira pero se comporta como el de
   verdad: tocarlo abre esta pantalla con la barra ya enfocada arriba;
   sin texto enseña las novedades del país y, escribiendo, filtra al
   momento. Cada marca lleva a su pantalla de siempre. La prueba pide
   encontrar Target en USA y McDonald's o Claro en Guatemala, así que
   esas están siempre entre las novedades. */
const SEARCH_CATALOG = {
  usa: [
    ...Object.keys(BRANDS).map((key) => ({ key, label: BRANDS[key].label, art: BRANDS[key].art, action: "open-pdp", product: key })),
    { key: "nike", label: "Nike", art: "oky-card-nike.png", action: "open-pdp", product: "nike" },
    { key: "lyft", label: "Lyft", art: "oky-card-lyft.png", action: "open-pdp", product: "lyft" },
  ].map((brand) => ({ ...brand, tags: "usa estados unidos gift card" })),
  gua: [
    { key: "claro", label: "Claro", art: "claro.png", action: "open-tigo", tags: "recarga recargas celular telefono saldo" },
    { key: "mcdonalds", label: "McDonald's", art: "mcdonalds.webp", action: "open-plp", brand: "mcdonalds", tags: "comida hamburguesa" },
    { key: "gua-pollocampero", label: "Pollo Campero", art: "pollo-campero.webp", action: "open-guapdp", product: "gua-pollocampero", tags: "comida pollo" },
    { key: "gua-pollogranjero", label: "Pollo Granjero", art: "pollo-granjero.webp", action: "open-guapdp", product: "gua-pollogranjero", tags: "comida pollo" },
    { key: "gua-burgerking", label: "Burger King", art: "burguerking.webp", action: "open-guapdp", product: "gua-burgerking", tags: "comida hamburguesa" },
    { key: "gua-claro", label: "Tigo", art: "tigo.webp", action: "open-guapdp", product: "gua-claro", tags: "recarga recargas internet celular" },
    { key: "gua-ihop", label: "IHOP", art: "ihop.webp", action: "open-guapdp", product: "gua-ihop", tags: "comida desayuno" },
    { key: "gua-dominos", label: "Domino's", art: "dominos.png", action: "open-guapdp", product: "gua-dominos", tags: "comida pizza" },
    { key: "gua-yayo", label: "yayo", art: "yayo-card.webp", action: "open-guapdp", product: "gua-yayo", tags: "vale recargable tienda tendero" },
    { key: "gua-cemaco", label: "Cemaco", art: "cemaco.png", action: "open-guapdp", product: "gua-cemaco", tags: "hogar ferreteria casa tienda" },
  ].map((brand) => ({ ...brand, tags: `${brand.tags} guatemala gt` })),
};

const SEARCH_NEWS = {
  usa: APPLE_ROUTE
    ? ["apple", "target", "gap", "amazon", "starbucks", "nike"]
    : ["target", "gap", "amazon", "starbucks", "nike", "apple"],
  gua: ["claro", "mcdonalds", "gua-pollocampero", "gua-pollogranjero", "gua-burgerking", "gua-claro", "gua-cemaco"],
};

const escapeHtml = (text) =>
  String(text || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* Sin tildes, sin mayúsculas y sin apóstrofos: "mcdonalds" encuentra
   McDonald's y "cinepolis" encontraría Cinépolis. */
const searchKey = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .trim();

function searchCountry(state) {
  return state.country === "gua" ? "gua" : "usa";
}

function searchMatches(state) {
  const catalog = SEARCH_CATALOG[searchCountry(state)];
  const query = searchKey(state.searchQuery);
  if (!query) return { title: "Novedades", brands: SEARCH_NEWS[searchCountry(state)].map((k) => catalog.find((b) => b.key === k)).filter(Boolean) };
  const words = query.split(/\s+/);
  const brands = catalog.filter((brand) => {
    const hay = searchKey(`${brand.label} ${brand.tags}`);
    return words.every((w) => hay.includes(w));
  });
  return { title: "Resultados", brands };
}

/* El cuerpo de la búsqueda va aparte porque se repinta a mano en cada
   tecla: un render completo recrearía el campo y se perdería el foco. */
function searchResults(state) {
  const { title, brands } = searchMatches(state);
  const tile = (brand) => `
    <article class="homecard-tile is-live" data-action="${brand.action}"${brand.product ? ` data-product="${brand.product}"` : ""}${
      brand.brand ? ` data-brand="${brand.brand}"` : ""
    } role="button" tabindex="0">
      <div class="homecard-tile-logo-wrap"><img class="homecard-tile-logo" src="${brand.art}" alt="${brand.label}" /></div>
      <p class="token-brand homecard-tile-name">${brand.label}</p>
    </article>
  `;
  return `
    <section class="homecard-organism">
      <header class="homecard-header">
        <h2 class="token-h6 homecard-title">${title}</h2>
      </header>
      <div class="homecard-content homecard-content-default">
        ${
          brands.length
            ? `<div class="homecard-grid">${brands.map(tile).join("")}</div>`
            : `<p class="oky-flow-search-none">No encontramos marcas con “${escapeHtml(state.searchQuery.trim())}”.</p>`
        }
      </div>
    </section>
  `;
}

function screenSearch(state) {
  const has = Boolean(state.searchQuery);
  return `
    ${statusBar()}
    ${productHeader(state, { title: "Buscar Marcas", backAction: "close-search" })}

    <div class="oky-flow-section oky-flow-search">
      <div class="input-wrapper oky-flow-search-bar" style="width:100%">
        <i class="fa-solid fa-magnifying-glass search-icon" aria-hidden="true"></i>
        <input id="oky-search" class="input-field search-input ${has ? "search-input-hasvalue" : "search-input-empty"}"
          type="search" name="search" placeholder="Buscar Marcas" aria-label="Buscar marcas" autocomplete="off"
          data-action="input-search" value="${escapeHtml(state.searchQuery)}" />
        <button class="icon-button clear-icon search-clear-icon oky-flow-search-clear" data-action="clear-search"
          type="button" aria-label="Borrar búsqueda"${has ? "" : " hidden"}>
          <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="oky-flow-search-results" data-role="search-results">${searchResults(state)}</div>
    </div>

    ${navbar("", state)}
  `;
}

function screenCategory(state) {
  const page = CATEGORY_PAGES[state.params.category] || CATEGORY_PAGES.recargas;

  const tile = (brand) => {
    /* Solo las marcas que llevan a alguna parte se comportan como
       botón; las demás están de acompañamiento, como en el resto del
       prototipo. */
    const live = brand.action
      ? ` is-live" data-action="${brand.action}"${
          brand.brand ? ` data-brand="${brand.brand}"` : ""
        }${brand.product ? ` data-product="${brand.product}"` : ""} role="button" tabindex="0`
      : "";
    return `
      <article class="homecard-tile${live}">
        <div class="homecard-tile-logo-wrap"${brand.bg ? ` style="background:${brand.bg}"` : ""}>
          <img class="homecard-tile-logo" src="${brand.art}" alt="${brand.label}" />
        </div>
        <p class="token-brand homecard-tile-name">${brand.label}</p>
      </article>
    `;
  };

  const card = (title, brands, key) => `
      <section class="homecard-organism"${key ? ` data-cat-sec="${key}"` : ""}>
        <header class="homecard-header">
          <h2 class="token-h6 homecard-title">${title}</h2>
        </header>
        <div class="homecard-content homecard-content-default">
          <div class="homecard-grid">${brands.map(tile).join("")}</div>
        </div>
      </section>`;

  /* Con subcategorías (Pagos), el plateu va arriba como en staging y la
     marcada es la de la card a la que se bajó. */
  const groups = page.groups || null;
  const sub = groups ? (groups.find((g) => g.key === state.params.sub) || groups[0]).key : "";
  const plateu = groups
    ? `
      <section class="plateu-molecule is-static is-default oky-flow-order-plateu oky-flow-cat-plateu" role="tablist" aria-label="Subcategorías">
        <div class="plateu-track is-static">
          ${groups
            .map(
              (g) => `
            <button class="plateu-item${g.key === sub ? " is-on" : ""}" type="button" role="tab"
              data-action="category-sub" data-sub="${g.key}" aria-selected="${g.key === sub}">
              <div class="plateu-icon-wrap"><img class="plateu-icon" src="${g.icon}" alt="" /></div>
              ${g.key === sub ? `<span class="plateu-chip is-outlined">${g.label}</span>` : `<span class="plateu-label">${g.label}</span>`}
            </button>`,
            )
            .join("")}
        </div>
      </section>`
    : "";

  return `
    ${statusBar()}
    ${productHeader(state, { title: page.title, cart: !page.noCart, bell: !!page.noCart })}

    <div class="oky-flow-section oky-flow-category${groups ? " is-pagos" : ""}">
      ${plateu}
      <div class="input-wrapper" style="width:100%" data-action="open-search" role="button">
        <i class="fa-solid fa-magnifying-glass search-icon" aria-hidden="true"></i>
        <input class="input-field search-input search-input-empty" value="" placeholder="Buscar ${groups ? "Marcas" : "marcas"}" readonly tabindex="-1" />
      </div>
      ${groups ? groups.map((g) => card(g.title, g.brands, g.key)).join("") : card(page.section, page.brands)}
    </div>

    ${/* Aquí la pastilla sale de entrada: la category page no tiene
         back-to-top ni Clarita que la tapen, y se entra ya buscando
         qué comprar. */ ""}
    ${cashDock(state, { ahorro: true })}
    ${navbar("", state)}
  `;
}

/* ── PLP de marca (94757:61696) ──────────────────────────
   La lista de lo que vende una marca de comida. Se arma con el List /
   PLP del sistema: foto, nombre, precio —tachado el de lista si hay
   descuento— y el chip de cantidad, que es el mismo Quantity Input
   que luego aparece en el carrito. */
const FOOD_BRANDS = {
  mcdonalds: { label: "McDonald's", art: "mcdonalds.webp", bg: "#c8102e" },
};

/* Lo que enseña una card dentro de un stack. Apiladas solo se ve la
   esquina de cada una, así que lo que tiene que reconocerse es la
   marca: los vales de comida guardan la foto del producto para su
   ficha, pero en el mazo van con el logo, como todos los demás. */
/* Lo que junta dos vales en una misma card del mazo es la marca. Dos
   productos distintos de McDonald's son dos vales pero una sola card
   con el contador en dos; al tocarla se ven los dos. Para lo que no es
   comida la marca ya es la clave del producto. */
function brandKeyOf(key) {
  const product = PRODUCTS[key] || {};
  return product.food && product.brand ? `marca:${product.brand}` : key;
}

/* Dos de cada tres gift cards de USA se canjean con un código corto;
   la otra llega con barcode y PIN, que es como las mandan algunas
   marcas. Cuál le toca a cada vale no se sortea en cada pintado: sale
   de su propia identidad, para que abrir y cerrar la ficha no le
   cambie las credenciales. */
function hashOf(text) {
  let h = 0;
  for (let i = 0; i < String(text).length; i += 1) h = (h * 31 + String(text).charCodeAt(i)) | 0;
  return Math.abs(h);
}

/* Un código de 23 caracteres en grupos de cinco: así se lee y se
   teclea sin perder la cuenta. */
const GIFT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
/* Identificador solo de dígitos, para los servicios: el ID de pago que
   pide la boleta de la luz o del internet no es un código de canje, es
   un número largo que se teclea. */
function digitsOf(seed, length = 15) {
  let out = "";
  let h = hashOf(seed) || 7;
  for (let i = 0; i < length; i += 1) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    out += String(h % 10);
  }
  return out;
}

function giftCode(seed, length = 23) {
  let out = "";
  let h = hashOf(seed) || 7;
  for (let i = 0; i < length; i += 1) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    out += GIFT_CODE_ALPHABET[h % GIFT_CODE_ALPHABET.length];
    if ((i + 1) % 5 === 0 && i + 1 < length) out += " ";
  }
  return out;
}

function stackMark(v) {
  const product = PRODUCTS[v.key] || v;
  const brand = product.food && FOOD_BRANDS[product.brand];
  return brand ? { art: brand.art, bg: brand.bg } : { art: v.art || product.art, bg: v.bg || product.bg };
}

/* La cantidad en el carrito, en la misma banda donde los vales de monto
   ponen el lápiz: un botón redondo de 40 igual que aquéllos. Con uno
   dice "+"; a partir de dos dice el número, y tocar el número abre la
   caja hacia la izquierda con los dos pasos, quitar y poner. Se cierra
   sola a los pocos segundos: la caja abierta es un estado de paso, no
   algo que haya que recoger. */
function cartQty(product, qty, open) {
  /* Abierta es el paso de siempre: menos, cuántos y más, con el número
     en medio. Cerrada es un botón y ya. Bajando a uno no hay nada que
     pasar, así que vuelve al "+". */
  if (open && qty > 1) {
    return `
      <span class="oky-flow-cart-qty is-open" data-role="cart-qty">
        <button class="oky-flow-cart-qty-btn is-less" data-action="food-less" data-product="${product.key}"
          type="button" aria-label="Quitar uno de ${product.label}">
          <i class="fa-solid fa-minus" aria-hidden="true"></i>
        </button>
        <span class="oky-flow-cart-qty-btn is-count is-plain">${qty}</span>
        <button class="oky-flow-cart-qty-btn is-more" data-action="food-more" data-product="${product.key}"
          type="button" aria-label="Agregar otro ${product.label}">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </span>`;
  }

  const label = qty > 1 ? String(qty) : `<i class="fa-solid fa-plus" aria-hidden="true"></i>`;
  return `
    <span class="oky-flow-cart-qty" data-role="cart-qty">
      ${/* El primer "+" deja la caja abierta: la segunda unidad casi
            nunca es la última, y así el paso queda a mano sin tener que
            tocar el número para pedirlo. */ ""}
      <button class="oky-flow-cart-qty-btn is-count" data-action="${qty > 1 ? "open-qty" : "food-more"}"
        data-product="${product.key}" type="button" ${qty > 1 ? "" : 'data-open="1"'}
        aria-label="${qty > 1 ? `Cambiar la cantidad de ${product.label}` : `Agregar ${product.label}`}">
        ${label}
      </button>
    </span>`;
}

function foodQtyChip(product, qty) {
  /* Add0 mientras no hay nada; en cuanto entra uno, el chip crece y
     deja quitar: menos en cuanto hay dos, papelera cuando queda uno. */
  if (!qty) {
    return `
      <button class="chip-ds chip-ds-add0 chip-ds-shadow list-plp-action" type="button"
        data-action="food-more" data-product="${product.key}" aria-label="Agregar ${product.label}">
        <i class="fa-solid fa-plus" aria-hidden="true"></i>
      </button>`;
  }
  const less = `
    <button class="chip-ds-step" type="button" data-action="food-less" data-product="${product.key}"
      aria-label="Quitar uno de ${product.label}">
      <i class="fa-solid ${qty > 1 ? "fa-minus" : "fa-trash-can"} chip-ds-pill-icon${qty > 1 ? "" : " chip-ds-trash"}" aria-hidden="true"></i>
    </button>`;
  const more = `
    <button class="chip-ds-step" type="button" data-action="food-more" data-product="${product.key}"
      aria-label="Agregar otro ${product.label}">
      <i class="fa-solid fa-plus chip-ds-pill-icon" aria-hidden="true"></i>
    </button>`;
  return `
    <span class="chip-ds ${qty > 1 ? "chip-ds-add2" : "chip-ds-add1"} chip-ds-shadow list-plp-action">
      ${less}
      <span class="chip-ds-number">${qty}</span>
      ${more}
    </span>`;
}

function foodBrandHeader(state, brand, { active = "productos" } = {}) {
  const tabs = [
    { key: "productos", label: "Productos", icon: "plateu5.png" },
    { key: "vales", label: "Vales", icon: "plateu-vales.png" },
    { key: "ofertas", label: "Ofertas", icon: "plateu-ofertas.png" },
  ];
  return `
    ${productHeader(state, { title: brand.label, small: true })}
    <div class="oky-flow-foodbrand">
      <div class="oky-flow-foodbrand-logo">
        <img src="${brand.art}" alt="${brand.label}" />
      </div>
      <section class="plateu-molecule is-static is-default oky-flow-foodbrand-plateu" aria-label="Secciones de la marca">
        <div class="plateu-track is-static">
          ${tabs
            .map(
              (t) => `
            <div class="plateu-item">
              <div class="plateu-icon-wrap"><img class="plateu-icon" src="${t.icon}" alt="" /></div>
              ${t.key === active ? `<span class="plateu-chip is-outlined">${t.label}</span>` : `<span class="plateu-label">${t.label}</span>`}
            </div>
          `,
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function screenPlp(state) {
  const key = state.params.brand || "mcdonalds";
  const brand = FOOD_BRANDS[key] || FOOD_BRANDS.mcdonalds;
  const items = FOOD_PRODUCTS.filter((f) => f.brand === key);
  const qtyOf = (product) => (state.cart.find((i) => i.productKey === product.key) || {}).qty || 0;

  const row = (product) => {
    const off = product.was ? Math.round((1 - product.price / product.was) * 100) : 0;
    return `
      <div class="list-plp-row is-live" data-action="open-food" data-product="${product.key}" role="button" tabindex="0">
        <div class="list-plp-image"><img src="${product.art}" alt="${product.label}" /></div>
        <div class="list-plp-copy">
          <div class="token-product-text-plp">${product.label}</div>
          <div class="list-plp-prices">
            <span class="token-price-tag token-price-tag-plp${product.was ? "" : " is-plain"}">${money(product.price)}</span>
            ${product.was ? `<span class="token-price token-price-plp">${money(product.was)}</span>` : ""}
          </div>
          ${
            off
              ? `<div class="discount-ribbon is-ahorro discount-ribbon-list is-tier-base">
                  <span class="discount-ribbon-text token-price-percent">${off}% OFF</span>
                </div>`
              : ""
          }
        </div>
        ${foodQtyChip(product, qtyOf(product))}
      </div>
    `;
  };

  return `
    ${statusBar()}
    ${foodBrandHeader(state, brand)}
    <div class="oky-flow-section oky-flow-plp${cartServiceCount(state) ? " has-foodbar" : ""}">
      ${items.map(row).join("")}
    </div>
    ${cartServiceCount(state) ? foodCartBar(state) : ""}
    ${navbar("", state)}
  `;
}

/* La barra de la PLP: mientras haya algo en el carrito, seguir viendo
   o ir a pagar sin volver atrás. Encima, lo que se lleva ahorrado —que
   es el argumento para seguir llenando— (94757:61737). */
function foodCartBar(state) {
  const savings = cartSavings(state);
  return `
    <div class="oky-flow-foodbar" data-role="foodbar">
      ${
        savings > 0
          ? `<div class="oky-flow-foodbar-save"><i class="fa-solid fa-tag" aria-hidden="true"></i>&nbsp;Llena el carrito. Vas ahorrando ${money(savings)}</div>`
          : ""
      }
      <div class="oky-flow-foodbar-ctas">
        <button class="btn btn-outlined btn-large" data-action="open-category" data-category="comida"
          type="button">Seguir comprando</button>
        <button class="btn btn-primary btn-large" data-action="open-cart" type="button">Ver carrito</button>
      </div>
    </div>
  `;
}

/* ── PDP de producto de comida (94758:72010) ──────────────
   Sin slider ni campo: el precio lo pone la marca. Solo la foto, lo
   que incluye y el botón de agregar. */
function screenFoodPdp(state) {
  const product = PRODUCTS[state.params.product] || PRODUCTS[FOOD_PRODUCTS[0].key];
  const brand = FOOD_BRANDS[product.brand] || FOOD_BRANDS.mcdonalds;
  const qty = (state.cart.find((i) => i.productKey === product.key) || {}).qty || 0;

  return `
    ${statusBar()}
    ${foodBrandHeader(state, brand)}

    <div class="oky-flow-section oky-flow-foodpdp">
      <section class="middle-card-shell is-pdp" aria-label="${product.label}">
        <article class="middle-card-molecule is-product">
          <div class="middle-card-content">
            <div class="middle-card-main">
              <p class="middle-card-title">${product.label}</p>
              <div class="middle-card-center">
                <figure class="middle-card-product-figure"><img src="${product.art}" alt="${product.label}" /></figure>
              </div>
            </div>
            <div class="middle-card-footer">
              <span class="middle-card-footer-start">¿Qué incluye?</span>
              <span class="middle-card-footer-end">Como Canjear</span>
            </div>
          </div>
          ${
            /* El descuento del producto ya se anunciaba en la lista y
               volvía a salir en el checkout, pero justo en la ficha
               —donde se decide— la card no decía nada. Es el mismo
               wrap ribbon del checkout. */
            product.was
              ? `<div class="middle-card-ribbon-slot">
                  <div class="discount-ribbon is-ahorro discount-ribbon-wrap is-tier-base">
                    <span class="discount-ribbon-text token-price-percent">${Math.round((1 - product.price / product.was) * 100)}% OFF</span>
                  </div>
                </div>`
              : ""
          }
        </article>
      </section>
    </div>

    <section class="pdp-page-summary-wrap oky-flow-dock" aria-label="Resumen de compra">
      ${/* Sin solapa de tipo de cambio: la comida se vende en dólares y
           no hay conversión que explicar. Solo la llevan los vales de
           monto en quetzales. */ ""}
      <div class="summary-box summary-box-compact" data-flow="products" data-step="pdp">
        <div class="summary-card">
          <div class="summary-card-body">
            <div class="summary-row summary-row-total">
              <span class="summary-label-strong">Subtotal</span>
              <span class="summary-label-strong">${money(product.price * (qty || 1))}</span>
            </div>
          </div>
          <div class="summary-cta-row">
            ${
              qty
                ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
                : `<button class="btn btn-primary summary-btn" data-action="food-more" data-product="${product.key}" type="button">
                    <i class="fa-solid fa-plus" aria-hidden="true"></i>Agregar
                  </button>`
            }
          </div>
        </div>
      </div>
    </section>

    ${navbar("", state)}
  `;
}

/* Aviso de la primera vez que entra un producto al carrito
   (96814:14460): el ahorro no se explica solo, y es justo el momento
   en que empieza a valer. */
/* ── Código promocional (Figma 82510:85319) ───────────────
   Solo en Guatemala. La píldora vive arriba del carrito y tiene dos
   caras: la invitación a teclear el código y, ya aplicado, cuál es,
   con la X para quitarlo. */
function promoPill(state) {
  /* Solo Guatemala, y solo donde el código funciona (variante 3): en
     /latam la píldora salía pero no abría nada. */
  if (orderCountry(state) !== "gua" || !TEST_FEATURES.promoCodes) return "";
  const tag = `<img class="oky-flow-promo-art" src="oky-promo-tag.png" alt="" />`;
  return state.promo
    ? `<div class="oky-flow-promo is-applied">
        ${tag}
        <span class="oky-flow-promo-copy token-body1">Código Promo: <strong>${state.promo}</strong></span>
        <button class="oky-flow-promo-clear" data-action="clear-promo" type="button"
          aria-label="Quitar el código ${state.promo}">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>`
    : `<button class="oky-flow-promo" data-action="open-promo" type="button">
        ${tag}
        <span class="oky-flow-promo-copy token-body1">Ingresa el código promocional</span>
        <span class="oky-flow-promo-go" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span>
      </button>`;
}

/* La rebaja del código se lee igual que la de OKY Cash: en aqua y en
   negativo, justo encima del total. */
function promoRow(state) {
  const off = appliedPromo(state);
  return off > 0
    ? `<div class="summary-row is-discount">
        <span class="summary-value-success">Código promo</span>
        <span class="summary-value-success">-${money(off)}</span>
      </div>`
    : "";
}

/* La fila del saldo: se enseña en cuanto la casilla está marcada,
   aunque el saldo sea cero, para que marcarla siempre haga algo
   visible. */
function cashRow(state) {
  /* Los dos descuentos restan a la vez: primero el saldo y el código
     cubre lo que queda. Si no hay nada que restar con OKY Cash, la
     línea no sale (un «-$0.00» se leía como error). */
  if (state.okyCashEnabled && appliedPromo(state) > 0 && orderCash(state) <= 0) return "";
  return state.okyCashEnabled
    ? `<div class="summary-row is-discount">
        <span class="summary-value-success">OKY Cash</span>
        <span class="summary-value-success">-${money(orderCash(state))}</span>
      </div>`
    : "";
}

/* El modal del código: campo y un solo botón. "Aplicar" nace apagado
   porque sin nada tecleado no hay nada que aplicar. */
function promoDialog(state) {
  const draft = state.promoDraft || "";
  const has = draft.trim().length > 0;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-promo" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-promosheet" role="dialog" aria-modal="true" aria-label="Ingresa tu código">
      <h2 class="oky-flow-promosheet-title">Ingresa tu código</h2>
      <div class="input-wrapper oky-flow-promosheet-field">
        <label id="oky-promo-label" class="input-label input-label-dinamic oky-flow-promo-label${has ? " is-floating" : ""}"
          for="oky-promo">Código promo</label>
        <input id="oky-promo" class="input-field input-dinamic oky-flow-promo-input ${has ? "input-dinamic-hasvalue" : "input-dinamic-empty"}"
          type="text" value="${draft}" placeholder="Código promo" autocomplete="off" autocapitalize="off"
          spellcheck="false" data-action="input-promo" aria-labelledby="oky-promo-label" />
      </div>
      <p class="oky-flow-promosheet-error${state.promoError ? "" : " is-hidden"}">Ese código no es válido o ya venció.</p>
      <div class="oky-flow-promosheet-divider" aria-hidden="true"></div>
      <button class="btn btn-primary btn-large oky-flow-promosheet-cta" data-action="apply-promo" type="button"
        ${has ? "" : "disabled"}>Aplicar</button>
    </section>
  `;
}

/* Misma anatomía que "Agrega más, paga menos" —hoja, nota, arte y
   "Entendido"— con el título de "Ganaste": el monto grande en aqua y
   la pila de monedas con la que termina esa animación. Recuerda que hay saldo justo donde se usa;
   activarlo sigue siendo cosa de la casilla. */
/* En vez de la pila de monedas, el aviso enseña la misma fila de OKY
   Cash del checkout: así se reconoce dónde marcarlo. Se puede marcar
   ahí mismo; al cerrar, la fila real queda marcada igual y destella. */
function cashNoticeSheet(state) {
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-cash-notice" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-savings is-cash" role="dialog" aria-modal="true" aria-label="Tienes OKY Cash">
      ${/* Sin "Entendido": marcar la casilla ya lleva al checkout, y la X
           también, con la fila destellando sin marcar. */ ""}
      <button class="oky-flow-sheet-close" data-action="close-cash-notice" data-hint="cash" type="button" aria-label="Cerrar">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <h2 class="oky-flow-cashnote-title">
        <span class="oky-flow-cashwin-kicker">Tienes</span>
        ${/* La moneda a la izquierda del $, y el $ al tamaño de la cifra. */ ""}
        <span class="oky-flow-cashwin-amount is-notice"><img class="oky-flow-cashnote-coin" src="oky-cash-coin.png" alt="" /><span>$</span>${state.okyCashBalance.toFixed(2)}</span>
        <span class="oky-flow-cashwin-label">en OKY Cash</span>
      </h2>
      <p class="oky-flow-savings-note">
        Úsalo ahora o en compras futuras
      </p>
      <div class="oky-flow-cashnote-preview">
        <div class="payment-method-input oky-flow-paygroup">
          <span class="payment-method-label">Método de pago</span>
          <div class="oky-flow-payrow is-cash is-only${state.cashNoticePick ? " is-checked" : ""}"
            data-action="notice-pick-cash" role="checkbox" tabindex="0"
            aria-checked="${Boolean(state.cashNoticePick)}" aria-label="Usar OKY Cash en esta compra">
            <span class="oky-flow-check${state.cashNoticePick ? " is-checked" : ""}" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
            <p class="oky-flow-payrow-copy">OKY Cash</p>
            <span class="oky-flow-pay-amount">${money(state.okyCashBalance)}</span>
            ${/* Sin moneda: la grande de arriba ya la enseña. El hueco
                 la reemplaza para que la cifra quede en su sitio. */ ""}
            <span class="oky-flow-pay-icon is-empty" aria-hidden="true"></span>
            <span class="oky-flow-payrow-more is-empty" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function savingsSheet() {
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-savings" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-savings" role="dialog" aria-modal="true" aria-label="Agrega más, paga menos">
      <h2 class="oky-flow-savings-title">Agrega más,<br />paga menos</h2>
      <p class="oky-flow-savings-note">
        Al agregar más productos al carrito paga un máximo <strong>${money(SERVICE_FEE_UNIT)}</strong> de costo de servicio
      </p>
      <div class="oky-flow-savings-art"><img src="oky-cart-savings.png" alt="" /></div>
      <button class="btn btn-primary btn-large oky-flow-savings-cta" data-action="close-savings" type="button">Entendido</button>
    </section>
  `;
}

/* ── Detalle de vale ──────────────────────────────────────
   Misma pantalla desde "Tus compras" (por id de compra) y desde
   Mi wallet (por marca): en ambos casos el organismo Card. */
function screenVoucher(state, { asPurchase = false, celebrate = false, cashWin = false } = {}) {
  /* Un pago fallido no queda en Mis compras: la poscompra lo lee de la
     orden recién pagada. */
  const failedPurchase = asPurchase && svcFailed(state) ? state.lastOrder[0] : null;
  /* Desde el Historial (params.hist) la orden es esa, no la última
     pagada: así un ítem que falló —que no está en Mis compras— se abre
     con su sello de compra fallida. */
  const histOrder = state.params.hist != null ? state.orders.find((o) => o.num === state.params.hist) : null;
  const orderItems = histOrder ? histOrder.items : state.lastOrder;
  const purchase =
    failedPurchase ||
    (state.params.id
      ? state.purchases.find((p) => p.id === state.params.id) || orderItems.find((p) => p.id === state.params.id)
      : state.purchases.filter((p) => p.productKey === state.params.key).slice(-1)[0]);

  /* Dos mazos según de dónde se entre: con id, los vales de la orden
     recién pagada; con key, todas las gift cards del wallet. Los dos
     dan la vuelta, así que de la última se pasa a la primera.
     El mazo del wallet lleva sus propios datos de marca: hay tarjetas
     ahí —Krispy Kreme, Under Armour— que no son productos comprables
     y no están en PRODUCTS. */
  /* Entrando por el detalle de una compra no hay sección de la que se
     venga, así que la pone el producto: un paquete de internet no es
     una gift card y la card tiene que decirlo también aquí. */
  const section = state.params.deck || (purchase ? sectionOfVoucher(purchase.productKey) : "gift");
  const unit = state.params.unit || 0;
  const wallet = voucherCarousel(state, section, state.params.key, unit);
  /* Un vale de Pollo Campero no es una gift card: la card lo dice. Y lo
     dice el propio vale y no la pestaña de la que se entró: en la
     versión 2 del wallet una pestaña junta vales y servicios, así que
     preguntarle a ella devolvía "Gift Card" para los dos. */
  const kind =
    { vales: "OKY Vale", servicios: "Servicio" }[
      sectionOfVoucher(purchase ? purchase.productKey : state.params.key)
    ] || "Gift Card";
  const deck = histOrder
    ? [{ id: state.params.id, key: purchase ? purchase.productKey : "" }]
    : state.params.id
    ? state.lastOrder.map((p) => ({ id: p.id, key: p.productKey }))
    : wallet;
  const at = deck.findIndex((v) =>
    state.params.id ? v.id === state.params.id : v.key === state.params.key && v.unit === unit,
  );
  const many = deck.length > 1;

  const card = PRODUCTS[purchase ? purchase.productKey : state.params.key] ||
    wallet.find((v) => v.key === state.params.key) || { key: state.params.key, label: "", art: "" };
  /* Cada vale del wallet lleva su monto: dos gift cards de la misma
     marca pueden valer distinto, y la del wallet manda sobre el último
     monto que se haya tecleado en el PDP de esa marca. */
  const entry = wallet.find((v) => v.key === state.params.key && v.unit === unit) || wallet[0];
  /* Desde el wallet manda el monto del vale abierto, no el de la última
     compra de esa marca: con dos vales de Nike, el archivado seguía
     enseñando lo que costó el recién comprado. */
  const amount =
    (failedPurchase || state.params.id) && purchase
      ? purchase.amount
      : entry && entry.amount != null
        ? entry.amount
        : state.amounts[card.key] || BRAND_DEFAULT_AMOUNT;
  /* En quetzales manda lo que se compró; si el vale es de relleno de
     la demo, el monto de arranque. */
  /* Compartir y archivar valen también recién comprado: es justo
     cuando se manda el regalo. El vale es el mismo que luego se ve en
     el wallet, así que marcarlo aquí o allá da igual. */
  const slot = state.params.id && purchase ? unitOfPurchase(state, purchase) : unit;
  const id = unitId(card.key, slot);
  const shared = state.sharedVouchers.includes(id);
  const archived = state.archivedVouchers.includes(id);
  /* El correlativo de un pago de servicio: con él va el interruptor del
     recordatorio, en la poscompra y en Mis compras. */
  const svcPurchase =
    failedPurchase || (state.params.id && purchase)
      ? purchase
      : state.purchases.find((x) => x.productKey === card.key && unitOfPurchase(state, x) === slot);
  const svcCorr = (svcPurchase && svcPurchase.corr) || "";
  /* Pago fallido (F08-44): sello rojo en vez de los datos, el monto en
     gris, sin recordatorio y abajo «¿Qué pasó?». */
  const failed = (asPurchase || !!state.params.id) && !!(purchase && purchase.failed);
  /* Tigo se queda en proceso: donde iría el código va el sello «En
     Proceso» con el ID de transacción y el monto en gris (MARS HIS-33). */
  const processing = !failed && isProcessingKey(card.key);
  /* La parte de abajo de una gift card de USA: código corto en dos de
     cada tres, y barcode con PIN en la restante.

     La semilla es la unidad y no la orden: el mismo vale se abre desde
     "Tus compras" y desde el wallet, y con dos semillas enseñaba dos
     códigos distintos para la misma cosa. */
  const bottomSeed = id;
  const section0 = sectionOfVoucher(card.key);
  /* Qué explica Clarita se decide aquí, junto con la variante que se
     dibuja, y viaja escrito en ella. Deducirlo después desde los
     params fallaba en el acuse de compra —ahí la card se pinta con un
     estado prestado y los params siguen vacíos—, y un vale de producto
     terminaba con el recorrido de la gift card de USA: sus paradas no
     existen en esa card, así que el globo se quedaba varado arriba a
     la izquierda apuntando fuera de la pantalla. */
  const voucherDeck =
    section0 === "gift"
      ? hashOf(bottomSeed) % 10 < 3
        ? "pin"
        : "url"
      : section0 === "servicios"
        ? "servicio"
        : card.key === "tigo" || card.telco
          ? "tigo"
          : "vale";
  const bottomOfVoucher =
    section0 === "gift"
      ? hashOf(bottomSeed) % 10 < 3
        ? {
            bottomVariantPath: "Molecule/Bottom Card/Code + BAR CODE + PIN",
            bottomLines: [
              { label: "Copia el código", value: giftCode(bottomSeed), copyable: true },
              { label: "PIN", value: String(1000 + (hashOf(bottomSeed) % 9000)), copyable: true },
            ],
            /* Las gift cards de USA no vencen: la fecha sobra en las
               dos variantes. */
            bottomExpiry: "",
            bottomButtonLabel: "Ayuda",
          }
        : {
            bottomVariantPath: "Molecule/Bottom Card/Gift Card USA",
            bottomLines: [
              { label: "Copia el código", value: giftCode(bottomSeed, 10), copyable: true },
            ],
            bottomButtonLabel: "Ayuda",
          }
      : /* Un servicio no reparte un código de canje: lo que queda del
           pago es el identificador que sale en la boleta. */
        section0 === "servicios"
        ? {
            bottomVariantPath: "Molecule/Bottom Card/OKY Vales",
            /* Con dos pagos de la misma marca (el Double Dash junta la
               luz de Aracely y la de Daniel) el ID solo no los distingue:
               primero a quién se le pagó y después el ID, en el formato
               de dos valores de yayo. */
            bottomLines: [
              ...(svcCorr && state.svc.accounts[svcCorr]
                ? [
                    {
                      label: "Quien recibe",
                      /* El elegido en el checkout para ese recibo, no el
                         dueño de la cuenta: la luz de Marisol puede ir
                         «Para mí». */
                      value: escapeHtml((svcPurchase && svcPurchase.to) || state.svc.accounts[svcCorr].contact),
                      copyable: false,
                    },
                  ]
                : []),
              { label: "ID de pago", value: digitsOf(bottomSeed, 15), copyable: true },
            ],
            bottomExpiry: "",
            bottomButtonLabel: "Ayuda",
          }
        : /* Una recarga tampoco: se fue al teléfono de alguien, y lo
             que hay que poder mirar después es a quién. */
          card.key === "tigo"
          ? {
              bottomVariantPath: "Molecule/Bottom Card/Telco",
              bottomLines: [{ label: "Quien recibe", value: GUA_RECIPIENT.phone, copyable: false }],
              bottomExpiry: "",
              bottomButtonLabel: "Ayuda",
            }
          : /* Yayo tampoco: el saldo se carga al vale atado al teléfono
               de quien lo recibe, así que se enseña a quién y a qué
               número, como en una recarga. */
            card.telco
            ? {
                bottomVariantPath: "Molecule/Bottom Card/Telco",
                bottomLines: [
                  { label: "Para quién es", value: GUA_RECIPIENT.name, copyable: false },
                  { label: "Número", value: GUA_RECIPIENT.phone, copyable: false },
                ],
                bottomExpiry: "",
                bottomButtonLabel: "Ayuda",
              }
          : /* Y el vale de una marca sí lleva código, pero uno solo: las
               tres credenciales eran las de una gift card
               internacional. */
            {
              bottomVariantPath: "Molecule/Bottom Card/OKY Vales",
              bottomLines: [{ label: "Copia el código", value: giftCode(bottomSeed, 10), copyable: true }],
              /* Sin fecha propia la card traía la de ejemplo del
                 componente (10 / SEP / 2025), que ya se lee vencida:
                 el vale vence a un año de hoy. */
              bottomExpiry: valeExpiryLabel(),
              bottomButtonLabel: "Ayuda",
            };

  const quetzalAmount =
    (purchase && purchase.quetzales) ||
    (entry && entry.quetzales) ||
    state.amounts[card.key] ||
    GUA_VALE_DEFAULT;

  /* Desde "Tus compras" la pantalla es el detalle de la orden; desde
     Mi wallet, el vale de la marca. */
  /* En el header va la marca, no el producto: el nombre largo ya lo
     dice la card de abajo y arriba solo cabía recortado. */
  const valeBrand = card.food ? FOOD_BRANDS[card.brand] : null;
  const productVale = !!valeBrand;
  const headerBrand = valeBrand ? valeBrand.label : card.label;
  /* De acuse de compra la pantalla sigue siendo "Tus compras": es el
     mismo sitio al que se llega al pagar, solo que con el vale abierto
     en vez de la pila. */
  const title = asPurchase ? "Tus compras" : state.params.id && !histOrder ? "Detalle de la orden" : headerBrand;
  /* Abierto desde la pila de la poscompra (más de un vale en la orden):
     como en la matriz Unhappy path, arriba el toast de compra exitosa y
     la X que vuelve a la pila, sin interruptores, y abajo un solo botón:
     en USA "Ver historial" (todavía sin destino) y en Guatemala
     "Avísale a tu familiar". */
  const fromOrder = !asPurchase && !!state.params.id && !histOrder;
  const orderMarket = countryOfSection(section);
  const appleCheckout = isAppleCard(card.key) && !failed && (asPurchase || fromOrder);
  /* Apple en Mis compras (AGC-07): recibo arriba y el detalle abajo. Y
     el mismo vale visto por quien lo recibe (AGC-10), sin nada de la app. */
  const received = isAppleCard(card.key) && Boolean(state.params.received) && !asPurchase;
  const appleOwned = isAppleCard(card.key) && !failed && !appleCheckout && !received;
  const appleOrder =
    appleOwned && svcPurchase ? state.orders.find((o) => o.items.some((x) => x.id === svcPurchase.id)) : null;

  const sharedOn = new Date()
    .toLocaleDateString("es-GT", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/\./g, "")
    .toUpperCase()
    .replace(/ /g, " / ");

  return `
    ${statusBar()}
    ${
      received
        ? giftReceivedHeader()
        : appleOwned
        ? titledHeader(WALLET_NAME, {
            trailingHtml: appleOrder
              ? `<button class="oky-flow-header-icon oky-flow-purchase-invoice" data-action="open-invoice" data-order="${appleOrder.num}" type="button" aria-label="Ver recibo">${RECEIPT_SVG}</button>`
              : "",
          })
        : appleCheckout
        ? orderVoucherHeader({ toWallet: asPurchase })
        : asPurchase
        ? purchaseHeader(state)
        : fromOrder
          ? orderVoucherHeader({ failed, service: !!svcCorr, processing })
          : /* En /miscompras, los vales de Para mí comparten desde la
               esquina de arriba (el ícono de compartir del sistema): hace
               lo mismo que «Mandale foto» de Para otros. */
            /* Lo que se marca a mano (gift cards de USA y Cemaco) también en
               Para otros: se ve igual en las dos pestañas. */
            (V3_ROUTE && !archived &&
              (state.params.deck === "v3mio" ||
                (state.params.deck === "v3comp" && marksUsedByHand(card.key)))) ||
            (V3_ROUTE && svcCorr)
            ? titledHeader(title, {
                trailingHtml: `<button class="oky-flow-header-icon oky-flow-header-share" data-action="send-photo"
                  data-label="${headerBrand}" data-id="${id}" type="button" aria-label="Compartir el vale">
                  ${SHARE_ICON}
                </button>`,
              })
            : titledHeader(title)
    }
    <div class="oky-flow-section is-voucher${asPurchase ? " is-purchase" : ""}${failed ? " is-failed" : ""}${processing ? " is-processing" : ""}">
      <div class="oky-flow-card-carousel${processing ? " is-processing-card" : ""}${failed ? " is-failed-card" : archived ? " is-redeemed is-archived" : shared ? " is-redeemed" : ""}">
      ${withLegalLinks(card.key, renderCardOrganism({
        /* Un vale de producto no es una gift card y el sistema ya
           tiene su anatomía (82513:86915): arriba el logo de la marca
           con "Qué incluye", en medio el producto —su nombre y su
           foto, sin monto, porque lo que se canjea es la cosa, no un
           saldo— y abajo un solo código con su vencimiento. */
        ...(productVale
          ? {
              topVariantPath: "Molecule/Top Card/OKY Vales",
              topShowBrandLabel: true,
              topBrandLabel: valeBrand.label,
              topHeroImage: valeBrand.art,
              topHeroAlt: valeBrand.label,
              topFlagCode: countryOfVoucher(card.key, sectionOfVoucher(card.key)),
              topFooterLeftLabel: "Qué incluye",
              topFooterRightLabel: "",
              middleCardPath: "Molecule/Middle Card/Vale de Producto",
              middleTitle: card.label,
              middleImage: card.art,
              middleLeftLabel: "Mostrar al cajero",
              middleRightLabel: "Cómo canjear",
              bottomVariantPath: "Molecule/Bottom Card/OKY Vales",
              /* Sin esto todas enseñaban el código de muestra de la
                 variante, el mismo en todas las cards. */
              bottomLines: [{ label: "Copia el código", value: giftCode(bottomSeed, 10), copyable: true }],
              bottomButtonLabel: "Ayuda",
              bottomClaritaAction: "card-tour",
              bottomClaritaDeck: voucherDeck,
            }
          : {
              topVariantPath: "Molecule/Top Card/Gift Card",
              topFlagCode: countryOfVoucher(card.key, sectionOfVoucher(card.key)),
              topBrandLabel: card.label,
              ...(isAppleCard(card.key) ? { topShowBrandLabel: false } : {}),
              topHeroImage: card.art,
              topHeroAlt: card.label,
              topFooterLeftLabel: isAppleCard(card.key) ? brandChannels(card) : "Terms & conditions",
              /* El brand disclaimer es de la gift card de marca
                 estadounidense; el vale de Latinoamérica lleva un solo
                 enlace arriba y va centrado. */
              topFooterRightLabel: section0 === "gift" && !isAppleCard(card.key) ? "Brand disclaimer" : "",
              middleCardPath: "Molecule/Middle Card/Amount",
              /* Yayo se llama como en su PDP: "OKY Vale Recargable". */
              /* Un pago de servicio se titula con su cuenta («Luz de
                 Aracely», «Para mí»), como en la home de EEGSA y el
                 checkout; sin cuenta, «Electricidad». */
              middleTitle:
                isSvcKey(card.key)
                  ? escapeHtml((state.svc.accounts[svcCorr] || {}).alias || card.cardTitle)
                  : card.telco || isAppleCard(card.key)
                  ? card.cardTitle
                  : kind,
              /* Y el pie del medio dice lo que toca en cada uno: la gift
                 card de USA no se muestra en caja —lo único que hay que
                 abrir son las instrucciones de canje, que es además la
                 primera parada del recorrido de Clarita—, un servicio
                 pagado deja su correlativo, y el vale de marca sí se
                 enseña en caja y se canjea ahí. */
              bottomClaritaAction: "card-tour",
              bottomClaritaDeck: voucherDeck,
              ...(section0 === "gift"
                ? { middleSingleLabel: isAppleCard(card.key) ? "Redemption Instructions" : "Redemption instructions" }
                : section0 === "servicios"
                  ? { middleSingleLabel: svcCorr ? `#${svcCorr}` : `#${digitsOf(`${bottomSeed}-orden`, 12)}` }
                  : {}),
              /* El vale de Guatemala se canjea en quetzales, así que
                 es lo que lleva escrito; los dólares se quedaron en el
                 checkout. */
              middleCurrency: card.quetzal ? "Q" : "$",
              middleAmount: card.quetzal ? bigQuetzal(quetzalAmount) : String(amount),
              ...bottomOfVoucher,
            }),
        /* Compartido, la parte de abajo de la card deja de mostrar
           credenciales —ya salieron de aquí— y pasa a ser el sello con
           la fecha, que es la anatomía del frame "Canjeado". */
        /* Archivado se lee igual que compartido —el vale ya no está en
           uso— pero en gris y con su propio sello: compartido es algo
           que se dio, archivado es algo que se guardó. Archivado manda
           sobre compartido, que es la decisión más reciente. */
        ...(failed
          ? {
              bottomLines: [],
              bottomShowButton: false,
              bottomMedia: {
                type: "stamp",
                src: "oky-stamp-pago-fallido.webp",
                alt: "Pago fallido",
                caption: `ID de transacción #${digitsOf(bottomSeed, 12)}`,
              },
            }
          : processing
          ? {
              /* Los textos de la recarga, como en HIS-33. */
              topFooterLeftLabel: "Recarga de saldo",
              topFooterRightLabel: "",
              middleTitle: "Recarga Tiempo Aire",
              middleSingleLabel: "Se acredita automáticamente",
              bottomLines: [],
              bottomShowButton: false,
              bottomMedia: {
                type: "stamp",
                src: "Stamp_Enproceso@3x.webp",
                alt: "En proceso",
                caption: `<span class="oky-flow-proc-id">ID transacción #${digitsOf(bottomSeed, 11)}</span>`,
              },
            }
          : archived
          ? {
              bottomLines: [],
              bottomShowButton: false,
              bottomMedia: {
                type: "stamp",
                /* Mis compras marca como usado: sello Usado. */
                src: V3_ROUTE ? "oky-seal-used.png" : "oky-seal-archived.png",
                alt: V3_ROUTE ? "Usado" : "Guardado",
                caption: sharedOn,
              },
            }
          : shared
            ? {
                bottomLines: [],
                bottomShowButton: false,
                bottomMedia: {
                  type: "stamp",
                  src: "oky-seal-shared.png",
                  alt: "Compartido",
                  caption: sharedOn,
                },
              }
            : /* En uso, el sello de comprado ocupa el sitio que traía el
                 barcode: lo llevaban solo algunas variantes y las demás
                 se quedaban sin nada que dijera en qué estado está. Los
                 códigos no se tocan, que son a lo que se viene. */
              {
                bottomMedia: {
                  type: "stamp",
                  svg: boughtSeal(),
                  alt: "Comprado",
                },
                ...(isAppleCard(card.key)
                  ? { bottomVariantPath: "Molecule/Bottom Card/Gift Card USA", bottomContent: appleVoucherContent(bottomSeed, state.legalOpen) }
                  : {}),
              }),
      }))}
      ${
        many && !received
          ? `
        <button class="oky-flow-carousel-nav is-prev" data-action="voucher-prev" type="button" aria-label="Vale anterior">
          <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
        </button>
        <button class="oky-flow-carousel-nav is-next" data-action="voucher-next" type="button" aria-label="Vale siguiente">
          <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
        </button>
      `
          : ""
      }
      </div>

      ${
        /* La misma fila en los tres estados: el interruptor dice si está
           guardado —apagado "Guardar", encendido "Guardado"— y al lado
           el botón de compartir. Guardar ya no pide haberlo compartido
           antes, y sacarlo es apagar el interruptor en vez de un botón
           que solo aparecía ahí. */ ""
      }
      ${
        /* Variante 3: en la poscompra no hay interruptores —el vale se
           acaba de comprar— y en Mis compras queda uno solo, centrado:
           "Marcar como usado". Compartir sale de esta versión. */
        fromOrder || received
          ? ""
          : V3_ROUTE
          ? asPurchase ||
            /* En /miscompras "Marcar como usado" es de las gift cards de
               USA y de los OKY Vales cuyo canje no podemos trackear
               (Cemaco), en Para mí y en Para otros: de ninguno sabemos si
               ya se usó. Los demás vales, los productos y los servicios no
               lo llevan. (El ⋮ del Historial solo lo ofrece en gift cards
               de Para mí; ver histSheetOf.) */
            (V3_ROUTE &&
              (!["v3mio", "v3comp"].includes(state.params.deck) || !marksUsedByHand(card.key)))
            ? ""
            : `<div class="oky-flow-voucher-actions is-single">
        <button class="oky-flow-switch${archived ? " is-on" : ""}" data-action="toggle-archived"
          data-key="${card.key}" data-unit="${slot}"
          type="button" role="switch" aria-checked="${archived}">
          <span class="oky-flow-switch-label">${sectionOfVoucher(card.key) === "gift" ? "Marcar como usada" : "Marcar como usado"}</span>
          <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
        </button>
      </div>`
          : `
      <div class="oky-flow-voucher-actions">
        ${/* Compartir es el mismo trato que guardar, así que es el
             mismo control: apagado se comparte y encendido se pregunta
             si no llegó a mandarse. */ ""}
        ${/* Guardado no se comparte —primero hay que sacarlo del
             cajón— y el interruptor se apaga. */ ""}
        <button class="oky-flow-switch${shared ? " is-on" : ""}" data-action="toggle-shared"
          data-key="${card.key}" data-unit="${slot}" data-label="${card.label}" data-amount="${amount}"
          type="button" role="switch" aria-checked="${shared}" ${archived ? "disabled" : ""}>
          <span class="oky-flow-switch-label">${shared ? "Compartido" : "Compartir"}</span>
          <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
        </button>
        <button class="oky-flow-switch${archived ? " is-on" : ""}" data-action="toggle-archived"
          data-key="${card.key}" data-unit="${slot}"
          type="button" role="switch" aria-checked="${archived}">
          ${/* El rótulo delante: se lee la palabra y después se ve en
               qué estado está, que es el orden en que se mira. */ ""}
          <span class="oky-flow-switch-label">${archived ? "Guardado" : "Guardar"}</span>
          <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
        </button>
      </div>`
      }
      ${
        /* Pago de servicio: un solo interruptor, el del recordatorio. En
           la poscompra sale junto a «Mandale foto»; en Mis compras
           compartir se va arriba a la derecha (SRV-01 / SRV-06). También
           sale cuando el vale se abre desde la pila de una orden mixta
           (servicio + lo sumado en el cross selling): el servicio sigue
           necesitando su recordatorio. Mismo copy en todos lados. */
        svcCorr && !failed
          ? /* Un pago de servicio no se marca como usado: lleva un solo
               interruptor, el del recordatorio (sin doble toggle). */
            svcReminderSwitch(state, svcCorr, "Activar recordatorio")
          : ""
      }
    </div>
    ${
      failed && asPurchase
        ? purchaseFailedFoot()
        : failed
        ? `<div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="svc-what" type="button">¿Qué pasó?</button>
    </div>`
        : appleCheckout
          ? state.recipient === "Para mí"
            ? purchaseFoot()
            : appleNotifyFoot(id)
        : asPurchase && !processing
          ? purchaseFoot()
          : ""
    }
    ${/* En proceso todavía no hay código que mandar: abajo va solo
         «Ayuda» (HIS-33), en la poscompra de Tigo solo, abierto desde la
         pila, Mis compras o el Historial. Igual que el fallido, que deja
         solo «¿Qué pasó?»: el detalle se abre desde el ícono de arriba. */ ""}
    ${
      received
        ? ""
        : appleOrder
        ? `<div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="svc-pay-detail" data-order="${appleOrder.num}" type="button">Ver detalle de la compra</button>
    </div>`
        : failed || appleCheckout || appleOwned ? "" : processing ? processingFoot() : fromOrder ? orderVoucherFoot(orderMarket, headerBrand, id) : processing || asPurchase || svcCorr || !V3_ROUTE || state.params.deck !== "v3comp" || marksUsedByHand(card.key) ? "" : sendPhotoBar(headerBrand, id)}
    ${received ? "" : navbar("", state)}
    ${asPurchase ? purchaseOverlays(state, { celebrate, cashWin }) : ""}
  `;
}

/* Cabecera del vale abierto desde la pila de la poscompra: el toast de
   compra exitosa (Fat Toast de MARS) y la X que devuelve a la pila. */
function orderVoucherHeader({ failed = false, service = false, processing = false, toWallet = false } = {}) {
  return `
    <header class="oky-flow-header is-order-voucher">
      ${
        processing
          ? processingToast()
          : failed
          ? `<div class="oky-flow-toast is-error" role="alert">
        <i class="fa-regular fa-circle-xmark" aria-hidden="true"></i>
        <span>Pago fallido</span>
        <button class="oky-flow-toast-link" data-action="svc-what" type="button">¿Qué pasó?</button>
      </div>`
          : `<div class="oky-flow-toast is-success" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
        <span>${service ? "Pago exitoso" : "Compra exitosa"}</span>
      </div>`
      }
      <button class="oky-flow-header-icon oky-flow-toast-close" data-action="${toWallet ? "nav:wallet" : "close-order-voucher"}"
        type="button" aria-label="${toWallet ? `Ir a ${WALLET_NAME}` : "Volver a Tus compras"}">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </header>
  `;
}

/* Pie del vale abierto desde la pila: en USA "Ver historial", que
   abre el Historial con esta orden desplegada; en Guatemala "Mandale
   foto". */
function orderVoucherFoot(market, brand = "", id = "") {
  if (market !== "US") return sendPhotoBar(brand, id);
  return `
    <div class="oky-flow-cta-bar is-order-voucher">
      <button class="btn btn-outlined btn-large" data-action="open-historial" type="button">
        Ver historial
      </button>
    </div>
  `;
}


/* ── Personaliza tu billetera (99135:103902) ──────────────
   Carrusel de diseños con los vecinos asomando, radio en la esquina
   de cada tarjeta, dots y "Elegir" al pie. */
function screenCardDesign(state) {
  const at = wrap(state.cardDesignIndex, CARD_DESIGNS.length);
  const current = CARD_DESIGNS[at];

  const preview = (design, i) => {
    /* La vista previa es solo el diseño: sin marca, sin saldo y sin
       footer, como en el frame. */
    const card = {
      ...findPaymentCard("Molecule/Payment Card/OKY Cash Black"),
      ...design.style,
      art: design.art,
      artClass: design.artClass,
      showHeader: false,
      showFooter: false,
      cta: null,
      editIcon: null,
    };
    return `
      <button class="oky-flow-design-slide ${i === at ? "is-active" : ""}"
        data-action="pick-design" data-index="${i}" type="button" aria-pressed="${i === at}">
        <span class="oky-flow-design-radio" aria-hidden="true"></span>
        ${renderPaymentCard(card)}
      </button>
    `;
  };

  return `
    ${statusBar()}
    ${titledHeader("Personaliza tu billetera")}

    <div class="oky-flow-section oky-flow-design is-centered">
      <div class="oky-flow-design-copy">
        <h2 class="oky-flow-design-title">${current.label}</h2>
        <p class="oky-flow-design-note">${current.note}</p>
      </div>

      <div class="oky-flow-design-window">
        <div class="oky-flow-design-track" style="--design-at:${at}">
          ${CARD_DESIGNS.map(preview).join("")}
        </div>
      </div>

      <div class="carrusel-dots-wrap" style="width:100%">
        <div class="carrusel-dots">
          ${CARD_DESIGNS.map(
            (d, i) => `
            <button class="promo-dot${i === at ? " promo-dot-active" : ""}" data-action="pick-design"
              data-index="${i}" type="button" aria-label="Ver ${d.label}"></button>
          `,
          ).join("")}
        </div>
      </div>

      <button class="btn btn-primary btn-large oky-flow-design-cta" data-action="choose-design" type="button">
        Elegir
      </button>
    </div>
    ${navbar("okycash", state)}
  `;
}

/* ── Hojas de confirmación (99105:39840 y 99105:39676) ────
   Las dos del flujo de archivar, en el mismo componente: ilustración
   3D sobre morado, título, explicación y acciones. Frente al diseño
   original cambian dos cosas, las dos por lo mismo —que la decisión se
   entienda sin releer—:

   · El texto de "no compartido" iba en doble negación ("¿Estás seguro
     que no compartiste ya este vale?" + "Sí estoy seguro"), donde el
     sí confirma una negación. Ahora la pregunta es afirmativa y el
     botón dice qué va a pasar.
   · Cada hoja gana una salida explícita. La X de la esquina existe,
     pero en móvil es un blanco de 24px arriba del todo: el par de
     botones deja las dos decisiones al alcance del pulgar. */
const CONFIRM_SHEETS = {
  /* ¿Qué pasó? de un pago de servicio fallido (7600 · F08-48 / PGT-28):
     un dato incorrecto. «Corregir datos» vuelve al campo del número. */
  svcfail: {
    art: "oky-revisa-datos-3d.webp",
    title: "Revisa la información",
    note: "Parece que hay un dato incorrecto. Revísalo, corrígelo y vuelve a intentarlo.",
    confirm: "Corregir datos",
    dismiss: "Cancelar",
    action: "svc-fix",
  },
  /* SRV-02 / SRV-07: apagar el recordatorio de una cuenta. La salida
     principal es mantenerlo. */
  svcoff: {
    art: "oky-calendario-3d.png",
    title: "¿Apagar este recordatorio?",
    note: (state) => {
      const acc = state.svc.accounts[state.sheet.key] || {};
      return `Ya no te avisaremos del próximo pago de #${acc.corr}.`;
    },
    confirm: "Mantener activo",
    dismiss: "Apagar recordatorio",
    action: "close-sheet",
    dismissAction: "svc-off-confirm",
  },
  /* Edge case de la consulta: todavía no hay factura nueva. */
  svcaldia: {
    art: "oky-check-3d.png",
    title: "¡Estás al día!",
    note: (state) => {
      const corr = state.sheet.key;
      const acc = state.svc.accounts[corr] || {};
      const st = svcStatus(state, corr);
      const next = acc.reminder ? ` Te avisamos el ${svcShort(-st.notifyIn)}.` : "";
      return `No hay saldo pendiente en #${corr}.${next}`;
    },
    confirm: "Entendido",
    dismiss: "Ver pagos de este número",
    action: "close-sheet",
    dismissAction: "svc-see-payments",
  },
  deletecard: {
    /* La tarjeta con el basurero (7600 · Design assets 102700:1195), como
       CASH-28; el basurero solo se queda en la fila «Eliminar» del menú. */
    art: "icon-eliminar-tarjeta-3d.png",
    title: "¿Eliminar esta tarjeta?",
    note: "Dejará de aparecer en tus métodos de pago. Si era tu tarjeta para pago, la otra pasa a serlo.",
    confirm: "Eliminar",
    dismiss: "Cancelar",
    action: "confirm-card-delete",
  },
  /* La pregunta del destinatario. Era una pantalla morada completa y en
     el teléfono el toque en "Para mí" no llegaba nunca; como hoja usa
     la misma máquina que archivar y devolver, que ahí sí responde.
     "Para alguien más" sigue apagado: no hay a dónde llevar todavía. */
  decision: {
    /* La persona con la mano alzada: "yo". La pregunta es exactamente
       esa, y el mismo emoji sale después en la agenda, en el pago y en
       la pestaña del wallet, así que se reconoce de una pantalla a la
       siguiente. Va suelto sobre los dos anillos de la hoja.

       Antes era un icono dibujado —una persona con una flecha— y antes
       de eso las banderas de Estados Unidos y Canadá, que hablaban de
       la tienda y no de la pregunta. */
    emoji: EMOJI_SELF,
    title: "¿Es para ti o para alguien más?",
    /* En la variante 3 el sitio se llama Mis compras, no wallet. */
    note: V3_ROUTE
      ? "Si es para ti, lo guardamos en Mis compras apenas termines de pagar."
      : "Si es para ti, lo guardamos en tu wallet apenas termines de pagar.",
    confirm: "Para mí",
    dismiss: "Para alguien más",
    dismissAction: "open-contacts",
    action: "decision-self",
  },
  unshare: {
    art: "oky-share-hands.png",
    title: "¿No llegaste a compartirlo?",
    note: V3_ROUTE
      ? "Le quitamos el sello de compartido. El vale y su código siguen intactos."
      : "Lo devolveremos a la sección de comprados. El vale y su código siguen intactos.",
    confirm: "Activarla nuevamente",
    dismiss: "Cancelar",
    action: "confirm-unshare",
  },
  archive: {
    art: "oky-archive-hands.png",
    /* Mis compras marca como usado (24/11 vuelve de «Archivar»). Lo
       llevan las gift cards de USA en Para mí (en femenino) y los OKY
       Vales cuyo canje no podemos trackear, como Cemaco (en masculino). */
    title: (state) => (V3_ROUTE ? (archiveIsVale(state) ? "¿Ya lo usaste?" : "¿Ya la usaste?") : "¿Deseas guardarla?"),
    note: (state) =>
      V3_ROUTE
        ? archiveIsVale(state)
          ? "Lo pasamos a la sección de usados sin perderlo: lo encuentras ahí cuando quieras."
          : "La pasamos a la sección de usados sin perderla: la encuentras ahí cuando quieras."
        : "La quitamos de en medio sin perderla: la encuentras cuando quieras en la sección de guardados.",
    confirm: (state) => (V3_ROUTE ? (archiveIsVale(state) ? "Sí, ya lo usé" : "Sí, ya la usé") : "Guardar"),
    dismiss: "Ahora no",
    action: "confirm-archive",
  },
};

/* Hoja de filtros: blanca, con radios y una sola decisión por vez.
   Cada opción trae su cuenta —no hay que abrir para ver si hay algo— y
   "Todas" vive arriba como salida rápida. */
/* Lo que dice la cabecera del wallet: la categoría, el estado o que no
   hay filtro puesto. */
function walletFilterLabel(state) {
  /* Servicios no se filtra por categoría —son todos pagos— sino que se
     ordena: por fecha, que es como se buscan, o por número de servicio
     cuando se busca uno concreto. */
  if (state.walletTab === "servicios") {
    return state.serviceOrder === "id" ? "Por ID de pago" : "Por fecha de pago";
  }
  if (!state.walletFilter) return "Todas las categorías";
  return (WALLET_CATEGORIES.find((c) => c.key === state.walletFilter) || {}).label || "Todas las categorías";
}

const SERVICE_ORDERS = [
  { key: "fecha", label: "Por fecha de pago" },
  { key: "id", label: "Por ID de pago" },
];

function filterSheet(state) {
  const servicios = state.walletTab === "servicios";
  const cats = servicios ? [] : walletCategories(state);
  const option = (key, label, count, on) => `
      <button class="oky-flow-filter-option${on ? " is-on" : ""}" data-action="pick-filter"
        data-cat="${key}" type="button" role="radio" aria-checked="${on}">
        <span class="oky-flow-radio" aria-hidden="true"></span>
        <span class="oky-flow-filter-option-label">${label}</span>
        ${count == null ? "" : `<span class="oky-flow-filter-option-count">${count}</span>`}
      </button>
    `;

  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-sheet is-filter" role="dialog" aria-modal="true"
      aria-label="${servicios ? "Ordenar pagos" : "Filtrar por categoría"}">
      <div class="oky-flow-sheet-grab" aria-hidden="true"></div>
      <header class="oky-flow-filter-head">
        <h2 class="oky-flow-filter-title">${servicios ? "Ordenar" : "Filtrar"}</h2>
        <button class="oky-flow-sheet-close is-dark" data-action="close-sheet" type="button" aria-label="Cerrar">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </header>
      <div class="oky-flow-filter-list" role="radiogroup">
        ${
          servicios
            ? SERVICE_ORDERS.map((o) => option(`@${o.key}`, o.label, null, state.serviceOrder === o.key)).join("")
            : option("", "Todas las categorías", null, !state.walletFilter) +
              cats.map((cat) => option(cat.key, cat.label, cat.count, state.walletFilter === cat.key)).join("")
        }
      </div>
    </section>
  `;
}

/* Un texto de hoja puede depender del estado (p. ej. «la» / «lo»). */
const sheetText = (value, state) => (typeof value === "function" ? value(state) : value);

/* ¿Lo que se marca como usado es un OKY Vale (Cemaco) y no una gift
   card? Decide el «lo» o «la» de la hoja. */
function archiveIsVale(state) {
  const key = state && state.sheet && state.sheet.key;
  return !!key && sectionOfVoucher(key) !== "gift";
}

function confirmSheet(state) {
  const sheet = CONFIRM_SHEETS[state.sheet.type];
  if (!sheet) return "";
  /* En /miscompras la pregunta del destinatario enseña la UI real: las
     pestañas Para mí / Para otros de Mis compras, y tocar una ya elige.
     Sin emoji ni botones. La X también es «Para mí». */
  if (state.sheet.type === "decision" && V3_ROUTE) {
    /* Tocar fuera cierra igual que la X: cuenta como «Para mí». */
    return `
    <button class="oky-flow-sheet-backdrop" data-action="decision-self" type="button" aria-label="Cerrar: es para mí"></button>
    <section class="oky-flow-sheet is-decision is-tabs" role="dialog" aria-modal="true" aria-label="${sheet.title}">
      <button class="oky-flow-sheet-close" data-action="decision-self" type="button" aria-label="Cerrar: es para mí">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <h2 class="oky-flow-sheet-title">${sheet.title}</h2>
      ${sheet.note ? `<p class="oky-flow-sheet-note">${sheet.note}</p>` : ""}
      ${/* Ninguna viene elegida: son dos opciones, con una línea entre
           las dos para que se lea que se toca una o la otra. */ ""}
      <section class="oky-flow-wallet-seg is-decision" role="group" aria-label="Para quién es">
        ${WALLET_TABS_V3.map(
          (t) => `
          <button class="oky-flow-wallet-seg-item" type="button"
            data-action="${t.key === "v3mio" ? "decision-self" : "open-contacts"}">
            <span class="oky-flow-wallet-seg-emoji" aria-hidden="true">${t.emoji}</span>${t.label}
          </button>`,
        ).join("")}
      </section>
    </section>
  `;
  }
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-sheet is-${state.sheet.type}" role="dialog" aria-modal="true" aria-label="${sheetText(sheet.title, state)}">
      <button class="oky-flow-sheet-close" data-action="close-sheet" type="button" aria-label="Cerrar">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <h2 class="oky-flow-sheet-title">${sheetText(sheet.title, state)}</h2>
      ${sheet.note ? `<p class="oky-flow-sheet-note">${sheetText(sheet.note, state)}</p>` : ""}
      <div class="oky-flow-sheet-art">
        ${
          /* La mayoría de las hojas traen su ilustración 3D; la del
             destinatario lleva el mismo emoji que el resto del flujo,
             para que se reconozca de una pantalla a la siguiente. */
          sheet.emoji
            ? `<span class="oky-flow-sheet-emoji" aria-hidden="true">${sheet.emoji}</span>`
            : `<img src="${sheet.art}" alt="" />`
        }
      </div>
      <div class="oky-flow-sheet-actions">
        <button class="oky-flow-sheet-confirm" data-action="${sheet.action}" data-key="${state.sheet.key}"
          data-unit="${state.sheet.unit || 0}" type="button">
          ${sheetText(sheet.confirm, state)}
        </button>
        <button class="oky-flow-sheet-dismiss" data-action="${sheet.dismissAction || "close-sheet"}" type="button">${sheet.dismiss}</button>
      </div>
    </section>
  `;
}

/* ── Legales de Apple en /apple ───────────────────────────
   Los dos textos van tal cual los trae la presentación para InComm
   («OKY Channel UX - Apple», AGC-03, AGC-04 y AGC-10). Son legales: no se
   traducen, no se resumen y no se retocan. La hoja es el «Large Modal» de
   MARS (6434:33193). Las otras marcas no tienen texto en la presentación,
   así que sus rótulos se quedan sin abrir nada, como en /miscompras. */
const APPLE_LEGAL = {
  terms:
    "Beware of gift card scams. Do not share your code. Valid only for U.S. transactions in Apple properties. For assistance, visit support.apple.com/giftcard or call <span style='white-space:nowrap'>1-800-275-2273</span>. Not redeemable at Apple resellers or for cash, and no resale, refunds, or exchanges, except as required by law. Apple is not responsible for unauthorized use. Terms apply; see apple.com/us/go/legal/gc. Issued by Apple Value Services, LLC (AVS). © 2025 Apple Inc. All rights reserved.",
  redeem: "Go to apple.com/redeem to add to your Apple Account. Use your balance for online and Apple Store purchases.",
};
/* «Abrir URL» lleva el código de 16 dígitos en el propio enlace (AGC-10). */
const APPLE_REDEEM_URL = "https://www.appstore.com/redeem/";

const isAppleCard = (key) => APPLE_ROUTE && key === "apple";

/* En /apple no se agrega nada por debajo del mínimo que dice el campo. */
const amountOk = (product, amount) => (APPLE_ROUTE ? amount >= product.min : amount > 0);

function brandChannels(product) {
  return isAppleCard(product.key) ? "In Store, Online" : "Online";
}

function legalAttrs(doc, key) {
  return isAppleCard(key) ? ` data-action="open-legal" data-doc="${doc}" data-product="${key}" role="button" tabindex="0"` : "";
}

/* El rótulo del vale lo dibuja el organismo Card, que lo deja como
   texto: aquí se vuelve botón. */
function withLegalLinks(key, html) {
  if (!isAppleCard(key)) return html;
  return html
    .replace('<span class="middle-card-footer-single', `<span${legalAttrs("redemption", key)} class="middle-card-footer-single`)
    .replace('<button class="btn btn-primary prime-card-bottom-paste"', (m) => `${m} data-action="open-redeem"`);
}

/* La parte de abajo del vale de Apple (AGC-10): el enlace y, debajo, los
   dos textos completos. */
function appleVoucherContent(seed, open = false) {
  return [
    {
      type: "action",
      action: { label: "Enlace", value: `${APPLE_REDEEM_URL}${digitsOf(seed, 16)}`, copyable: true, buttonLabel: "Abrir URL" },
    },
    {
      type: "html",
      /* Cerrado, el vale mide lo que cualquier bottom card (185 px) y el
         texto se desvanece; «Show more» lo abre completo. */
      html: `<div class="oky-apple-voucher-legal${open ? " is-open" : ""}" lang="en">
        <div class="oky-apple-voucher-text" id="oky-apple-legal">
          <p><strong>To Redeem:</strong> ${APPLE_LEGAL.redeem}</p>
          <p><strong>Terms &amp; Conditions:</strong> ${APPLE_LEGAL.terms}</p>
        </div>
        <button class="oky-apple-voucher-more" data-action="toggle-legal" type="button" aria-expanded="${open}"
          aria-controls="oky-apple-legal">${open ? "Show less" : "Show more"}</button>
      </div>`,
    },
  ];
}

/* «Enviar regalo por WhatsApp» (AGC-08): el único canal, y solo al
   número que escribe quien compra. Una vez enviado, el número queda
   fijo: no se puede mandar a otro. */
const giftPhoneOk = (phone) => String(phone).replace(/\D/g, "").length >= 10;

function giftSheet(state) {
  const { id, phone, name } = state.sheet;
  const sent = Boolean(state.sentGifts[id]);
  const field = (key, label, value, attrs) => `
      <div class="input-wrapper oky-gift-field">
        <label class="input-label input-label-dinamic" for="oky-gift-${key}">${label}</label>
        <input id="oky-gift-${key}" class="input-field input-dinamic" value="${escapeHtml(value)}"
          data-action="input-gift" data-field="${key}" autocomplete="off" ${attrs} />
      </div>`;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-legal" type="button" aria-label="Cerrar"></button>
    <section class="modal-sheet is-large oky-legal-sheet oky-gift-sheet" role="dialog" aria-modal="true" aria-labelledby="oky-gift-title">
      <div class="modal-sheet-header">
        <div class="modal-sheet-header-main">
          <h2 class="modal-sheet-title is-regular" id="oky-gift-title">Enviar regalo por WhatsApp</h2>
        </div>
        <button class="header-icon modal-sheet-close" data-action="close-legal" type="button" aria-label="Cerrar">
          <span class="fa-icon fa-icon-lg" aria-hidden="true"><i class="fa-solid fa-xmark"></i></span>
        </button>
      </div>
      <div class="modal-sheet-scroll">
        ${field("phone", "Número de teléfono del destinatario", phone, `type="tel" inputmode="tel" aria-describedby="oky-gift-note"${sent ? " readonly" : ""}`)}
        <p class="oky-gift-note" id="oky-gift-note">Solo este número recibirá el código</p>
        ${field("name", "Nombre (opcional)", name, `type="text"${sent ? " readonly" : ""}`)}
        <button class="btn btn-primary btn-large oky-gift-send" data-action="send-gift" type="button"${giftPhoneOk(phone) ? "" : " disabled"}>
          Enviar por WhatsApp
        </button>
      </div>
    </section>
  `;
}

/* Lo que ve quien recibe (AGC-09). El logo devuelve a la app de quien
   compró, que es la salida del prototipo. */
function giftReceivedHeader() {
  return `
    <header class="oky-gift-received-head">
      <button class="oky-gift-logo" data-action="nav:home" type="button" aria-label="OKY, volver al inicio"><img src="logo-oky.svg" alt="" /></button>
      <div class="oky-flow-toast is-success" role="status">
        <i class="fa-regular fa-circle-check" aria-hidden="true"></i>
        <span>Mira lo que José Ramos te envió 😀</span>
      </div>
    </header>
  `;
}

function screenGiftReceived(state) {
  const mark = stackMark({ ...PRODUCTS.apple, key: "apple", count: 1 });
  return `
    ${statusBar()}
    ${giftReceivedHeader()}
    <div class="oky-flow-section">
      <div class="oky-flow-stack">
        <button class="oky-flow-voucher" style="background:${mark.bg};border-color:${mark.bg}" data-action="open-gift"
          data-unit="${state.params.unit}" type="button">
          <img src="${mark.art}" alt="Apple Gift Card" />
          <span class="oky-flow-voucher-badge">1<i class="fa-solid fa-qrcode" aria-hidden="true"></i></span>
        </button>
      </div>
    </div>
  `;
}

function legalSheet(state) {
  const { doc } = state.sheet;
  const terms = `<p>${APPLE_LEGAL.terms}</p>`;
  const redeem = `<p><strong>To Redeem:</strong><br />${APPLE_LEGAL.redeem}</p>`;
  const docs = {
    terms: { title: "Terms &amp; Conditions", body: terms + redeem },
    redemption: {
      title: "Redemption Instructions",
      body: `${redeem}<p><strong>Terms &amp; Conditions:</strong><br />${APPLE_LEGAL.terms}</p>`,
    },
    know: {
      title: "¿Qué debo saber?",
      body: `<p><strong>Terms &amp; Conditions:</strong><br />${APPLE_LEGAL.terms}</p>${redeem}`,
    },
  };
  const d = docs[doc] || docs.terms;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-legal" type="button" aria-label="Cerrar"></button>
    <section class="modal-sheet is-large oky-legal-sheet" role="dialog" aria-modal="true" aria-labelledby="oky-legal-title">
      <div class="modal-sheet-header">
        <div class="modal-sheet-header-main">
          <h2 class="modal-sheet-title is-regular" id="oky-legal-title">${d.title}</h2>
        </div>
        <button class="header-icon modal-sheet-close" data-action="close-legal" type="button" aria-label="Cerrar">
          <span class="fa-icon fa-icon-lg" aria-hidden="true"><i class="fa-solid fa-xmark"></i></span>
        </button>
      </div>
      <div class="modal-sheet-scroll" tabindex="0"><div class="oky-legal-body" lang="en">${d.body}</div></div>
    </section>
  `;
}

/* ── Agenda de contactos (99140:46744) ───────────────────
   A quién va la compra. "Para mí" es la vCard de uno y encabeza la
   lista con su fondo gris y su lápiz; el resto son contactos, con la
   estrella de favorito y el menú de tres puntos —de adorno los dos, que
   no llevan a ningún lado—. Daniel Paz es el mismo de siempre: el
   número que enseña el vale de Guatemala en "Quien recibe" sale de
   aquí, así que lo que se lee en la agenda y lo que se lee al pagar no
   pueden discrepar. */
const CONTACTS = [
  { key: "self", name: USA_RECIPIENT.name, phone: USA_RECIPIENT.phone, self: true },
  ...(APPLE_ROUTE ? [{ key: "mama", ...APPLE_RECIPIENT }] : []),
  { key: "danielpaz", ...GUA_RECIPIENT },
  { key: "adre", name: "Adre", phone: "+502 5634-1213", initials: "A13" },
  { key: "aracely", name: "Aracely", phone: "+502 6814-9122", initials: "A13" },
  { key: "lizzard", name: "Lizzard", phone: "+502 6812-9521", initials: "L21" },
  /* Cinco más para que la lista tenga de dónde scrollear: la agenda de
     verdad no cabe en pantalla y probarla con cuatro no enseña nada. */
  /* Solo el nombre: con apellido el renglón saltaba a dos líneas y la
     fila crecía de alto. */
  { key: "marisol", name: "Marisol", phone: "+502 5521-3380", initials: "MA" },
  { key: "byron", name: "Byron", phone: "+502 4419-7264", initials: "BY" },
  { key: "gaby", name: "Gaby", phone: "+502 3087-6155", initials: "GA" },
  { key: "erick", name: "Erick", phone: "+502 5764-2093", initials: "ER" },
  { key: "wendy", name: "Wendy", phone: "+502 4238-8617", initials: "WE" },
];

/* Las tres pestañas de la agenda. Solo Contactos tiene lista; las otras
   dos están en el diseño y se dibujan, pero no se abren. */
const CONTACT_TABS = [
  { key: "contactos", label: "Contactos", icon: "contactos-plateu-contactos.png" },
  { key: "recientes", label: "Recientes", icon: "contactos-plateu-recientes.png" },
  { key: "favoritos", label: "Favoritos", icon: "contactos-plateu-favoritos.png" },
];

/* En Guatemala la compra siempre va a un contacto —"Para mí" no se
   ofrece, que es la misma regla por la que allá no se pregunta— y en
   USA sí se puede elegir uno mismo. */
function contactsOf(state) {
  const gua = orderCountry(state) === "gua";
  /* Por orden alfabético, que es como se busca a alguien en una agenda.
     "Para mí" no entra en el orden: es la vCard de uno y va arriba del
     todo, separada del resto. */
  const rest = CONTACTS.filter((c) => !c.self).sort((a, b) => a.name.localeCompare(b.name, "es"));
  /* En /apple Mamá va primero: es para quien es la compra. */
  if (APPLE_ROUTE) {
    const mama = rest.findIndex((c) => c.key === "mama");
    return [...rest.splice(mama, 1), CONTACTS.find((c) => c.self), ...rest];
  }
  /* En la variante 3 (Mis compras) la agenda de Guatemala también
     ofrece "Para mí": es la única forma de que un OKY Vale cuente como
     tuyo. En la de siempre la compra de Guatemala va siempre a alguien. */
  /* Pagando un servicio —número nuevo o cuenta que ya existe— no se
     ofrece "Para mí": el recibo es siempre de alguien de la agenda. */
  if (state.cart.some((item) => item.corr || isSvcKey(item.productKey))) return rest;
  return gua && !TEST_FEATURES.walletV3 ? rest : [CONTACTS.find((c) => c.self), ...rest];
}

function contactByName(name) {
  return CONTACTS.find((c) => c.name === name);
}

/* Quién recibe cuando no se ha elegido —o cuando lo elegido no vale
   aquí—. En Guatemala la compra va siempre a alguien: si el estado
   traía "Para mí" de una compra de USA, en el pago de Guatemala se
   ignora y manda Daniel Paz, que es el destinatario de salida. */
function recipientOf(state) {
  const picked = contactByName(state.recipient);
  if (orderCountry(state) === "gua") {
    /* "Para mí" en Guatemala solo vale si se eligió en la agenda de un
       pago de Guatemala: el de una compra de USA no se arrastra. */
    const selfHere = picked && picked.self && TEST_FEATURES.walletV3 && state.recipientMarket === "gua";
    return picked && (!picked.self || selfHere) ? picked : GUA_RECIPIENT;
  }
  if (APPLE_ROUTE && !picked) return contactByName(APPLE_RECIPIENT.name);
  return (
    picked || {
      name: state.recipient || USA_RECIPIENT.name,
      phone: state.recipientPhone || USA_RECIPIENT.phone,
    }
  );
}

function screenContacts(state) {
  const list = contactsOf(state);
  /* "none": la agenda abre sin nadie marcado (pago de un número nuevo:
     no se asume destinatario, se elige). Siguiente espera a que se elija. */
  const chosen =
    state.contactPick === "none"
      ? ""
      : list.some((c) => c.key === state.contactPick)
        ? state.contactPick
        : (list.find((c) => c.name === recipientOf(state).name) || list[0]).key;

  const row = (c) => `
    <div class="oky-flow-contact${c.self ? " is-self" : ""}${c.key === chosen ? " is-picked" : ""}"
      data-action="pick-contact" data-contact="${c.key}" role="radio" tabindex="0"
      aria-checked="${c.key === chosen}">
      <span class="oky-flow-contact-radio" aria-hidden="true"></span>
      <span class="oky-flow-contact-avatar">
        ${
          /* Uno mismo no lleva iniciales: lleva el icono de "Para mí",
             el mismo de la hoja y de la pestaña del wallet. Redondo y a
             sangre, porque un cuadrado metido dentro del círculo de la
             fila se veía como dos formas peleando. */
          c.self
            ? `<span class="oky-flow-contact-emoji" aria-hidden="true">${EMOJI_SELF}</span>`
            : `<span>${c.initials}</span>`
        }
      </span>
      <span class="oky-flow-contact-copy">
        <span class="oky-flow-contact-name">${c.name}${
          /* Sin alertas: la campana tachada junto al nombre (en la
             línea del teléfono no cabe, que ya se corta). */
          (state.mutedContacts || []).includes(c.key)
            ? `<i class="fa-regular fa-bell-slash oky-flow-contact-muted" role="img" aria-label="Sin alertas"></i>`
            : ""
        }</span>
        <span class="oky-flow-contact-phone">${c.phone}</span>
      </span>
      ${
        c.self
          ? `<i class="fa-regular fa-pen-to-square oky-flow-contact-edit" aria-hidden="true"></i>`
          : `<i class="fa-${(state.favContacts || []).includes(c.key) ? "solid is-fav" : "regular"} fa-star oky-flow-contact-star" aria-hidden="true"></i>
             <button class="oky-flow-contact-more" data-action="contact-menu" data-contact="${c.key}" type="button"
               aria-label="Opciones de ${escapeHtml(c.name)}"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button>`
      }
    </div>
  `;

  return `
    ${statusBar()}
    <header class="oky-flow-header is-agenda">
      ${backButton()}
      <h1 class="oky-flow-agenda-title">¿Para quién es?</h1>
      <span class="oky-flow-header-icon" aria-hidden="true"><i class="fa-solid fa-user-plus"></i></span>
    </header>

    <div class="oky-flow-agenda">
      <section class="plateu-molecule is-static is-default oky-flow-agenda-nav" role="tablist" aria-label="Agenda">
        <div class="plateu-track is-static">
          ${CONTACT_TABS.map(
            (t, i) => `
            <div class="plateu-item${i === 0 ? " is-on" : ""}" role="tab" aria-selected="${i === 0}">
              <div class="plateu-icon-wrap"><img class="plateu-icon" src="${t.icon}" alt="" /></div>
              ${
                i === 0
                  ? `<span class="plateu-chip is-outlined">${t.label}</span>`
                  : `<span class="plateu-label">${t.label}</span>`
              }
            </div>
          `,
          ).join("")}
        </div>
      </section>

      <div class="oky-flow-agenda-search">
        <div class="input-wrapper" style="width:100%">
          <i class="fa-solid fa-magnifying-glass search-icon" aria-hidden="true"></i>
          <input class="input-field search-input search-input-empty" value="" placeholder="Buscar" readonly />
        </div>
      </div>

      <div class="oky-flow-contact-list" role="radiogroup" aria-label="Contactos">
        ${list.map(row).join("")}
      </div>
    </div>

    ${/* La agenda no lleva navbar, así que su barra se apoya en el
         suelo del teléfono y no 56px más arriba, que es donde la deja
         el hueco que las demás pantallas guardan para la navbar. */ ""}
    <div class="oky-flow-cta-bar is-floor">
      <button class="btn btn-primary btn-large" data-action="confirm-contact" type="button"${chosen ? "" : " disabled"}>Siguiente</button>
    </div>
  `;
}

/* ── Home de Guatemala ──────────────────────────────────── */
/* El mockup "Homepage 1" tal cual, con nuestro Discovery Header encima
   para que el folder siga en el orden de siempre —USA a la izquierda,
   GUA a la derecha— y se pueda volver. */
/* Donde arrancan las macrocategorías del home de Guatemala: la pastilla
   de saldo se cuela justo antes, después del carrusel. */
const GUA_TILES_ANCHOR = `<section class="mockup-block mockup-left-tiles-block"`;

/* «PAGOS DEL MES» (MARS PSV-01 · 8924:89611, PSV-EXP-051): debajo de la
   pastilla de saldo, el mismo carrusel de Mini Cards del home de EEGSA
   pero con los recordatorios de todas las marcas que ya tienen factura
   nueva (pasaron los días del ciclo). Uno recién creado no sale aquí:
   vive arriba en Menú › Recordatorios hasta que le toque. «Ver saldo»
   consulta esa cuenta directo y el ⋮ lleva a Recordatorios. Sin
   recordatorios por pagar el módulo no sale; en USA nunca sale. */
function guaPagosDelMes(state) {
  const accounts = svcActive(state).filter((a) => svcStatus(state, a.corr).kind === "due");
  if (!accounts.length) return "";
  return `<div class="oky-flow-svc-reminders oky-flow-gua-pagosmes">${svcReminderCarousel(state, accounts, { label: "Pagos del mes", menu: false })}</div>`;
}

function screenHomeGua(state) {
  const body = GUA_HOME_MARKUP.replace(
    GUA_TILES_ANCHOR,
    /* Sin píldora tampoco va su hueco, o quedaría un palmo de blanco
       entre el carrusel y las categorías. */
    `${cashStrip(state) ? `<div class="oky-flow-gua-cash">${cashStrip(state)}</div>` : ""}${guaPagosDelMes(state)}${GUA_TILES_ANCHOR}`,
  );

  return `
    <div class="oky-flow-guahome">
      ${homeHeader(state, state.headerCollapsed ? "State 3" : "State 1")}
      <div class="oky-flow-gua">${body}</div>
    </div>

    <button class="oky-flow-scroll-hint" data-action="scroll-more" type="button"
      aria-label="Ver más contenido">
      <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
    </button>

    ${cashDock(state, { hidden: true, ahorro: true })}
    ${navbar("home", state)}
  `;
}

/* ── PDP de Tigo (Pages/PDP Pages · PDP Page 1) ───────────
   La misma página, conectada al carrito: el slider mueve el monto, el
   resumen recalcula y "Agregar" entra al flujo de siempre. */
function screenTigoPdp(state) {
  const amount = state.amounts.tigo ?? TIGO_DEFAULT_AMOUNT;
  const product = PRODUCTS.tigo;
  const progress = ((amount - product.min) / (product.max - product.min)) * 100;
  const cartItem = state.cart.find((item) => item.productKey === "tigo");
  const changed = cartItem && cartItem.amount !== amount;

  return `
    ${statusBar()}
    ${/* Ahora al PDP de la recarga se llega por dos caminos —el tile de
          Recargas y la Category Page— así que atrás desanda el que se
          tomó en vez de apuntar siempre al home. */ ""}
    ${productHeader(state, { backAction: "back" })}
    <div class="oky-flow-gua-pdp has-plateu">
      
      <section class="pdp-page-section">
        

        <div class="pdp-page-stack">
          <div class="pdp-page-brand-slot">
            <section class="brand-item-atom is-with-label" aria-label="Marca seleccionada">
              <p class="brand-item-label token-product-text">Claro</p>
              <div class="brand-item-frame">
                <div class="brand-item-base">
                  <img src="claro.png" alt="Claro" />
                </div>
              </div>
            </section>
          </div>

          <div class="pdp-page-plateu-slot">
            <section class="plateu-molecule is-static is-default pdp-page-plateu" aria-label="Categorías telco" data-pen-id="6985:152223">
              <div class="plateu-track is-static">
                <div class="plateu-item">
                  <div class="plateu-icon-wrap"><img class="plateu-icon" src="tigo-plateu-paquetes.png" alt="Paquetes" /></div>
                  <span class="plateu-label">Paquetes</span>
                </div>
                <div class="plateu-item">
                  <div class="plateu-icon-wrap"><img class="plateu-icon" src="tigo-plateu-internet.png" alt="Internet" /></div>
                  <span class="plateu-label">Internet</span>
                </div>
                <div class="plateu-item">
                  <div class="plateu-icon-wrap"><img class="plateu-icon" src="tigo-plateu-recargas.png" alt="Recargas" /></div>
                  <span class="plateu-chip">Recargas</span>
                </div>
                <div class="plateu-item">
                  <div class="plateu-icon-wrap"><img class="plateu-icon" src="tigo-plateu-antenita.png" alt="Antenita" /></div>
                  <span class="plateu-label">Antenita</span>
                </div>
              </div>
            </section>
          </div>

          <div class="pdp-page-card-slot">
            <section class="middle-card-shell is-pdp" aria-label="Detalle principal del producto" data-pen-id="6991:146235">
              <article class="middle-card-molecule is-amount">
                <div class="middle-card-content">
                  <div class="middle-card-main">
                    <p class="middle-card-title">Recargas Tiempo Aire</p>
                    <div class="middle-card-center">
                      <div class="middle-card-value">
                        <span class="middle-card-currency">$</span>
                        <p class="middle-card-amount">${amount}</p>
                      </div>
                    </div>
                  </div>
                  <div class="middle-card-footer">
                    <span class="middle-card-footer-start">Mostrar al cajero</span>
                    <span class="middle-card-footer-end">Cómo canjear</span>
                  </div>
                </div>
              </article>
            </section>
          </div>

          <div class="pdp-page-slider-slot">
            <section class="slider-atom" style="--slider-progress:${progress}%;--slider-frac:${progress / 100}" aria-label="Selector de monto">
              <div class="slider-track-shell">
                <span class="slider-halo" aria-hidden="true"></span>
                <span class="slider-bubble" aria-hidden="true" data-role="tigo-bubble">$ ${amount}</span>
                <div class="slider-track"></div>
                <div class="slider-ticks">
                  <span class="slider-tick" style="left:0%"></span>
                  <span class="slider-tick" style="left:10%"></span>
                  <span class="slider-tick" style="left:20%"></span>
                  <span class="slider-tick" style="left:30%"></span>
                  <span class="slider-tick" style="left:40%"></span>
                  <span class="slider-tick" style="left:50%"></span>
                  <span class="slider-tick" style="left:60%"></span>
                  <span class="slider-tick" style="left:70%"></span>
                  <span class="slider-tick" style="left:80%"></span>
                  <span class="slider-tick" style="left:90%"></span>
                  <span class="slider-tick" style="left:100%"></span>
                </div>
              </div>
              <input
                class="slider-range"
                type="range"
                min="5"
                max="100"
                step="5"
                value="${amount}"
                data-action="tigo-amount"
                aria-label="Slider en dólares"
              />
              <div class="slider-values token-body1">
                <span>$ 5</span>
                <span>$ 100</span>
              </div>
              <div class="slider-labels token-caption">
                <span>Mínimo</span>
                <span>Máximo</span>
              </div>
            </section>
          </div>
        </div>
      </section>

      <section class="pdp-page-summary-wrap oky-flow-dock" aria-label="Resumen de compra">
        ${/* La recarga se elige en dólares: sin solapa de tipo de cambio. */ ""}
        <div class="summary-box summary-box-compact" data-flow="products" data-step="pdp">
          <div class="summary-card">
            <div class="summary-card-body">
              <div class="summary-row">
                <span class="summary-label-strong">Subtotal</span>
                <span class="summary-label-strong" data-role="tigo-subtotal">${money(amount)}</span>
              </div>
            </div>
            <div class="summary-cta-row">
              ${
                cartItem && !changed
                  ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
                  : `<button class="btn btn-primary summary-btn" data-action="add-to-cart" data-product="tigo"
                       type="button">${changed ? "" : `<i class="fa-solid fa-plus" aria-hidden="true"></i>`}${changed ? "Actualizar" : "Agregar"}</button>`
              }
            </div>
          </div>
        </div>
      </section>
      <div class="pdp-page-footer-spacer"></div>
    
    </div>
    ${navbar("", state)}
  `;
}

/* ── PDP de marca de Guatemala (94839:37191) ──────────────
   Misma anatomía que el de USA —marca, card de monto, campo y resumen
   acoplado abajo— con cuatro diferencias: el monto se teclea en
   quetzales, el resumen los convierte a dólares y declara el tipo de
   cambio en su solapa, no hay ribbon porque son de precio regular, y
   la barra de abajo cuenta el ahorro acumulado del carrito en vez del
   cashback, que en Guatemala todavía no se gana. */
function screenGuaPdp(state) {
  const product = PRODUCTS[state.params.product] || PRODUCTS[GUA_BRANDS[0].key];
  const q = state.amounts[product.key] ?? GUA_VALE_DEFAULT;
  const cartItem = state.cart.find((item) => item.productKey === product.key);
  /* Ya está en el carrito, pero con otro monto: hay algo que guardar. */
  const changed = cartItem && cartItem.quetzales !== q;
  const savings = cartSavings(state);

  return `
    ${statusBar()}
    ${/* Se llega desde la home y desde la Category Page: atrás desanda
          el camino que se tomó. */ ""}
    ${productHeader(state, { backAction: "back" })}

    <div class="oky-flow-stack-center">
      <div class="oky-flow-brand-slot">
        <section class="brand-item-atom is-with-label" aria-label="${product.label}">
          <p class="brand-item-label token-product-text">${product.label}</p>
          <div class="brand-item-frame">
            <div class="brand-item-base"><img src="${product.art}" alt="${product.label}" /></div>
          </div>
        </section>
      </div>

      <div>
        <section class="middle-card-shell is-pdp" aria-label="${product.cardTitle}">
          <article class="middle-card-molecule is-amount">
            <div class="middle-card-content">
              <div class="middle-card-main">
                <p class="middle-card-title">${product.cardTitle}</p>
                <div class="middle-card-center">
                  <div class="middle-card-value is-editable" data-action="focus-amount" role="button" tabindex="-1"
                    aria-label="Escribir el monto">
                    <span class="middle-card-currency">Q</span>
                    <p class="middle-card-amount">${bigQuetzal(q)}</p>
                  </div>
                </div>
              </div>
              <div class="middle-card-footer">
                <span class="middle-card-footer-start">Mostrar al cajero</span>
                <span class="middle-card-footer-end">Cómo canjear</span>
              </div>
            </div>
          </article>
        </section>
      </div>

      <div>
        <div class="input-wrapper" style="width:100%">
          <label id="oky-amount-label" class="input-label input-label-dinamic" for="oky-amount">
            Desde ${product.min} hasta ${product.max.toLocaleString("en-US")}
          </label>
          <span class="input-dinamic-prefix" aria-hidden="true">Q</span>
          <input id="oky-amount" class="input-field input-dinamic input-dinamic-hasvalue" type="text"
            inputmode="decimal" value="${bigAmount(q)}" data-action="input-amount" data-product="${product.key}"
            aria-labelledby="oky-amount-label" />
        </div>
      </div>
    </div>

    <div class="oky-flow-dock${savings > 0 ? "" : " is-no-bar"}">
      ${/* La solapa del tipo de cambio va solo en el checkout. */ ""}
      <div class="summary-box summary-box-compact" data-flow="products" data-step="pdp">
        <div class="summary-card">
          <div class="summary-card-body">
            <div class="summary-row">
              <span class="summary-label-strong">Subtotal</span>
              <span class="summary-label-strong" data-role="pdp-subtotal">${money(toUsd(q))}</span>
            </div>
          </div>
          <div class="summary-cta-row">
            ${
              cartItem && !changed
                ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
                : `<button class="btn btn-primary summary-btn" data-action="add-to-cart" data-product="${product.key}"
                     type="button" ${q > 0 ? "" : "disabled"}>
                     ${changed ? "" : `<i class="fa-solid fa-plus" aria-hidden="true"></i>`}${changed ? "Actualizar" : "Agregar"}
                   </button>`
            }
          </div>
        </div>
      </div>
    </div>

    ${
      /* Mismo modelo que la barra de la PLP: lo que se lleva ahorrado
         es el argumento para seguir llenando el carrito. */
      savings > 0
        ? `<div class="oky-flow-savingbar">
            <div class="oky-flow-savebar is-bar"><i class="fa-solid fa-tag" aria-hidden="true"></i>&nbsp;Llena el carrito. Vas ahorrando ${money(savings)}</div>
          </div>`
        : ""
    }
    ${navbar("", state)}
  `;
}

/* ── Onboarding Contactos (99140:47037) ─────────────────── */
function screenDecision() {
  return `
    <div class="oky-flow-decision">
      <h2 class="oky-flow-decision-title">¿Es para ti o para alguien más?</h2>
      <div class="oky-flow-decision-art">
        <img src="oky-returning-illustration.png" alt="" />
      </div>
      <div class="oky-flow-decision-actions">
        <button class="oky-flow-btn-inverted" data-action="decision-self" type="button">Para mí</button>
        <button class="oky-flow-btn-ghost" type="button" disabled>Para alguien más</button>
      </div>
    </div>
  `;
}

/* ── Pago de servicios · EEGSA con recordatorios (solo GT) ─────
   Se suma al flujo aprobado de /miscompras, no lo reemplaza: todo lo
   que se ve son piezas que ya estaban —brand item, middle card,
   summary box, checkout, poscompra, Mis compras— y lo único nuevo son
   los recordatorios (7500 · 99101:20347) y el pago de servicios de
   7600 (103018:45517).

   · Home GT › Pagar Servicios abre la Category Page de servicios: arriba
     se juntan los recordatorios de todas las marcas (99105:14138).
   · EEGSA no abre una PDP: abre su pantalla con el número correlativo,
     los recordatorios y la actividad (99105:14130 / 13960).
   · Tocar un recordatorio o un pago hecho consulta solo (99105:13972).
     Con factura nueva se ve el saldo (99105:14896) y se sigue al
     checkout de siempre con el contacto de la última vez. Sin factura,
     «¡Estás al día!»: no hay nada que hacer.
   · El recordatorio es de la cuenta (correlativo), no del pago: apagarlo
     en la poscompra, en Mis compras o en Recordatorios lo apaga en
     todos. Nace encendido al pagar (opt-in al adquirir, SRV-01).
   En GT no se gana OKY Cash: nada de copy de cashback aquí. */

/* Días desde el último pago a partir de los que ya hay factura nueva. */
const SVC_BILL_AFTER = 25;
const SVC_CYCLE = 30;
const SVC_CORR_RE = /^\d{10}$/;
/* Lo que tarda la consulta en el prototipo. */
const SVC_LOADING_MS = 1800;
/* Pagos que asoman en cada grupo antes de «Ver más»: tres enteros y el
   cuarto a medias, desvanecido, que es lo que dice que hay más. */
const SVC_PEEK = 4;

/* Tres cuentas de EEGSA con su historial mensual (lo más reciente
   primero). `ago` son los días desde el último pago; el contacto es el
   de la agenda, así el checkout lo reusa tal cual. */
const SVC_ACCOUNTS = [
  {
    corr: "0011900222",
    alias: "Electricidad de Daniel Paz",
    contact: "Daniel Paz",
    reminder: true,
    ago: 27,
    amounts: [302, 309.6, 301.25, 284, 279.4, 288.1, 296.75, 302, 291.5, 287],
    nextBill: 296.4,
  },
  {
    corr: "0011900471",
    alias: "Electricidad de Marisol",
    contact: "Marisol",
    reminder: true,
    ago: 26,
    amounts: [325, 333.1, 340.2, 325, 319.5, 327, 331.8, 325, 322.4, 318],
    nextBill: 318.2,
  },
  {
    corr: "0011900633",
    alias: "Electricidad de Aracely",
    contact: "Aracely",
    reminder: true,
    ago: 29,
    amounts: [188.5, 192, 185.25, 190.4, 196, 183.7, 189],
    nextBill: 201.35,
  },
  /* Apagado pero ya le toca pagar: vive en «Apagados» y, al tocar
     «Activar», aparece arriba en el home de EEGSA (cumple el umbral de
     SVC_BILL_AFTER). */
  {
    corr: "0011900714",
    alias: "Electricidad de Byron",
    contact: "Byron",
    reminder: false,
    ago: 26,
    amounts: [256, 249.8, 261.3, 252, 247.5, 258.9],
    nextBill: 251.2,
  },
  {
    corr: "0011900588",
    alias: "Electricidad de Wendy",
    contact: "Wendy",
    /* Se apagó al pagar (opt-out): vive en «Apagados». Está al día, así
       que su pago en la actividad da «¡Estás al día!». */
    reminder: false,
    ago: 19,
    amounts: [144, 147.75, 144, 150.3, 141.2, 144, 139.5],
    nextBill: 151,
  },
];

/* Demo con dev: el pago de la luz de Byron siempre falla (7600 · F08-44,
   F08-48 y su detalle). Su recordatorio sigue apagado y, como no se
   pagó, ni entra a la actividad ni a Mis compras: se reembolsa. */
const SVC_FAIL_CORR = "0011900714";
/* El vale del cross que falla (demo de orden mixta con vales). */
const DASH_FAIL_PICK = "gua-dominos";

/* Lo que trae la consulta de un número que no está guardado. */
const SVC_NEW_BILL = 212.75;
/* Lo mismo por proveedor: la factura del agua es más baja que la luz. */
const SVC_NEW_BILL_OF = { eegsa: SVC_NEW_BILL, empagua: 96.4 };

/* Los filtros de la actividad: pagos mensuales, así que el rango más
   corto es de 45 días (con un mes casi siempre se ve uno solo). Por
   defecto, el último año: «todo el historial» era lo mismo. */
const SVC_PERIODS = [
  { key: "45", label: "Últimos 45 días", days: 45 },
  { key: "90", label: "Últimos 3 meses", days: 90 },
  { key: "180", label: "Últimos 6 meses", days: 180 },
  { key: "365", label: "Último año", days: 365 },
];
/* Sin rango elegido: el último año, agrupado por número correlativo
   (99105:13960). Elegir un rango agrupa por mes. */
const SVC_DEFAULT_PERIOD = { key: "", label: "Por número correlativo", days: 365 };


/* «Hoy», «Ayer» o «Hace N días»: recién pagado no se lee «Hace 0 días». */
const svcAgo = (days) => (days <= 0 ? "Hoy" : days === 1 ? "Ayer" : `Hace ${days} días`);

const quetzalOf = (q) => `Q${(Number(q) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* "11 / DIC": la fecha corta de la consulta y del aviso. */
function svcShort(agoDays) {
  const d = new Date();
  d.setDate(d.getDate() - agoDays);
  return `${String(d.getDate()).padStart(2, "0")} / ${MONTHS_SHORT[d.getMonth()]}`;
}

function svcInitialState() {
  const accounts = {};
  const payments = [];
  SVC_ACCOUNTS.forEach((a) => {
    accounts[a.corr] = { corr: a.corr, alias: a.alias, contact: a.contact, reminder: a.reminder, nextBill: a.nextBill };
    a.amounts.forEach((q, i) => payments.push({ id: `${a.corr}-${i}`, corr: a.corr, ago: a.ago + i * SVC_CYCLE, q }));
  });
  return {
    accounts,
    payments,
    corrInput: "",
    /* Filtro de la actividad: rango y/o un número. */
    filter: { period: "", corr: "" },
    /* La consulta en curso: { corr, q, isNew }. */
    current: null,
    /* Acordeón de la actividad: siempre un grupo abierto (null = el
       primero) y si alguno ya enseña todos sus pagos. */
    openGroup: null,
    shown: {},
    /* Los por pagar que ya se vieron en Recordatorios: lo que no esté
       aquí enciende el punto rojo de la campana. */
    seenDue: [],
  };
}

function svcLastPayment(state, corr) {
  return state.svc.payments.filter((p) => p.corr === corr).sort((a, b) => a.ago - b.ago)[0] || null;
}

/* El estado sale del último pago: «due» ya hay factura que pagar;
   «aldia» todavía no toca. */
function svcStatus(state, corr) {
  const last = svcLastPayment(state, corr);
  if (!last) return { kind: "due", last: null, notifyIn: 0 };
  return {
    kind: last.ago >= SVC_BILL_AFTER ? "due" : "aldia",
    last,
    /* Cuántos días faltan para el aviso (negativo: ya pasó). */
    notifyIn: SVC_BILL_AFTER - last.ago,
  };
}

/* Recordatorios encendidos, primero lo que ya toca pagar. */
/* La cuenta de luz propia: la que se pagó eligiendo «Para mí». */
const svcMine = (acc) => !!acc && acc.contact === USA_RECIPIENT.name;

/* Los nombres de las cuentas. Las tuyas son «Para mí»; las de otra
   persona, «Electricidad de» + su nombre. Cuando hay más de una de la misma
   persona (o varias tuyas), cada una suma los últimos 4 dígitos del
   correlativo, que es el dato que trae la factura: «Para mí ·1234». */
function svcRelabel(svc) {
  /* Por persona y por proveedor: la luz y el agua de Daniel Paz son
     «Electricidad de Daniel Paz» y «Agua de Daniel Paz», sin sufijo. */
  const byOwner = {};
  Object.values(svc.accounts).forEach((acc) => {
    const k = `${acc.contact}|${svcProviderOf(acc)}`;
    (byOwner[k] = byOwner[k] || []).push(acc);
  });
  Object.values(byOwner).forEach((list) => {
    list.forEach((acc) => {
      const mine = svcMine(acc);
      /* Un nombre puesto a mano (los de ejemplo) se respeta mientras
         sea la única cuenta de esa persona. */
      const noun = SVC_NOUN[svcProviderOf(acc)];
      const base = mine ? "Para mí" : acc.alias && !/^(Electricidad|Luz|Agua) #/.test(acc.alias) ? acc.alias.replace(/ ·\d{4}$/, "") : `${noun} de ${acc.contact}`;
      acc.alias = list.length > 1 ? `${base} ·${acc.corr.slice(-4)}` : base;
    });
  });
}

/* Orden de la pantalla Recordatorios: el último que se encendió (o se apagó)
   va arriba. Cada cambio se marca con un contador de la sesión; los que
   vienen de la cuenta de ejemplo no tienen marca y quedan debajo, en
   su orden de siempre. */
function svcStamp(svc, acc, key) {
  svc.seq = (svc.seq || 0) + 1;
  acc[key] = svc.seq;
}

function svcActive(state) {
  return Object.values(state.svc.accounts)
    .filter((a) => a.reminder && svcLastPayment(state, a.corr))
    .sort((a, b) => {
      /* Las tuyas primero: es lo que más se revisa. */
      const ma = svcMine(a) ? 0 : 1;
      const mb = svcMine(b) ? 0 : 1;
      if (ma !== mb) return ma - mb;
      const sa = svcStatus(state, a.corr);
      const sb = svcStatus(state, b.corr);
      if (sa.kind !== sb.kind) return sa.kind === "due" ? -1 : 1;
      return sa.notifyIn - sb.notifyIn;
    });
}

function svcDueCount(state) {
  return svcActive(state).filter((a) => svcStatus(state, a.corr).kind === "due").length;
}

function svcFiltered(state) {
  const { period, corr } = state.svc.filter;
  const def = SVC_PERIODS.find((p) => p.key === period) || SVC_DEFAULT_PERIOD;
  const prov = state.svc.provider || "eegsa";
  return state.svc.payments
    .filter((p) => svcProviderOf(state.svc.accounts[p.corr]) === prov)
    .filter((p) => p.ago <= def.days)
    .filter((p) => !corr || p.corr === corr)
    .sort((a, b) => a.ago - b.ago);
}

function svcFilterOn(state) {
  const { period, corr } = state.svc.filter;
  return !!(period || corr);
}

function svcFilterLabel(state) {
  const { period, corr } = state.svc.filter;
  const parts = [];
  if (period) parts.push(SVC_PERIODS.find((p) => p.key === period).label);
  /* El grupo de abajo ya dice nombre y número: aquí solo qué se filtró. */
  if (corr) parts.push("Solo esta cuenta");
  return parts.join(" · ") || "Actividad";
}

/* ── Reminder Card de MARS (99105:14325, With Brand) ──────
   Se pinta con el mismo renderer de Storybook y aquí solo se le cuelgan
   las acciones. El CTA es «Ver más», como en MARS, y consulta
   solo: ya no hay «Ver detalle» → «Consultar». */
function svcReminderData(state, acc, { mini = false, menu = true } = {}) {
  const st = svcStatus(state, acc.corr);
  const last = st.last;
  const base = findReminderCard(mini ? "Molecule/Reminder Card/Mini" : "Molecule/Reminder Card/With Brand");
  if (mini) {
    return {
      ...base,
      title: escapeHtml(acc.alias),
      /* El mismo ícono de Menú › Recordatorios, junto al nombre. */
      titleIcon: "calendar-check",
      body: `${svcAgo(last.ago)} pagaste ${quetzalOf(last.q)}`,
      /* Sin logo: en el home de EEGSA la marca ya está grande arriba y
         todos los recordatorios son suyos; el espacio queda para el
         nombre y el monto. */
      brand: null,
      /* «Ver más» en todos los mini recordatorios: lleva a la consulta. */
      ctaLabel: acc.reminder ? "Ver más" : "Activar",
      /* En «Pagos del mes» del home de GUA va sin ⋮. */
      showMenu: acc.reminder && menu,
      showCta: true,
    };
  }
  const prov = PRODUCTS[svcProviderOf(acc)];
  const what = prov.cardTitle.toLowerCase();
  const body = !acc.reminder
    ? `Apagado. ${svcAgo(last.ago)} pagaste ${quetzalOf(last.q)} en ${what}.`
    : st.kind === "due"
      ? `${svcAgo(last.ago)} pagaste ${quetzalOf(last.q)} en ${what}.`
      : `${svcAgo(last.ago)} pagaste ${quetzalOf(last.q)}. Te avisamos el ${svcShort(-st.notifyIn)}.`;
  return {
    ...base,
    title: escapeHtml(acc.alias),
    body,
    brand: { src: prov.art, alt: prov.label },
    /* Como en MARS (PSV-29/30): «Ver más» en los activos y ⋮ también en
       los apagados. */
    ctaLabel: acc.reminder ? "Ver más" : "Activar",
    showMenu: true,
    showCta: true,
  };
}

/* Le cuelga las acciones a las cards ya pintadas, en orden: cada
   reemplazo toma la primera card que todavía no tiene la suya. */
function svcWire(html, accounts) {
  let out = html;
  accounts.forEach((acc) => {
    out = out.replace(
      'class="reminder-card-menu" type="button" aria-label="Más opciones"',
      `class="reminder-card-menu" data-action="svc-menu" data-corr="${acc.corr}" type="button" aria-label="Opciones de ${escapeHtml(acc.alias)}"`,
    );
    out = out.replace(
      'reminder-card-cta" type="button"',
      `reminder-card-cta" data-action="${acc.reminder ? "svc-consult" : "svc-on"}" data-corr="${acc.corr}" type="button"`,
    );
  });
  return out;
}

function svcReminderCard(state, acc) {
  const html = svcWire(renderReminderCard(svcReminderData(state, acc)), [acc]);
  /* El que se acaba de activar sube encendido a ACTIVOS con una aureola
     morada un momento, para ver cuál fue entre tantos. */
  return state.svc.flash === acc.corr ? html.replace('class="reminder-card-molecule ', 'class="reminder-card-molecule is-flash ') : html;
}

/* Carrusel de recordatorios (99105:14130), el organismo de Storybook. */
function svcReminderCarousel(state, accounts, { label = "Recordatorios", menu = true } = {}) {
  if (!accounts.length) return "";
  let html = svcWire(
    /* En la pantalla de la marca va la Mini: una fila, menos alto. */
    renderReminderCarousel(accounts.map((acc) => svcReminderData(state, acc, { mini: true, menu })), { label }),
    accounts,
  );
  /* Con un solo recordatorio no hay a dónde moverse: fuera los puntos. */
  if (accounts.length === 1) html = html.replace(/<div class="carrusel-dots-wrap">[\s\S]*?<\/div>\s*<\/div>/, "");
  /* Los puntos del organismo son de adorno; aquí llevan a su card, que
     con mouse no hay otra forma de ver la segunda. */
  let i = 0;
  html = html.replace(/<span class="carrusel-dot([^"]*)"><\/span>/g, (_, cls) => {
    const at = i++;
    return `<button class="carrusel-dot${cls}" data-action="svc-dot" data-index="${at}" type="button"
      aria-label="Ver recordatorio ${at + 1} de ${accounts.length}"${at === 0 ? ' aria-current="true"' : ""}></button>`;
  });
  return html;
}

/* Marca el punto de la card que se está viendo. */
function svcPaintDots(carousel, index) {
  carousel.querySelectorAll(".carrusel-dot").forEach((dot, i) => {
    dot.classList.toggle("is-active", i === index);
    if (i === index) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

/* La campana de la cabecera de servicios: el Header Icon de MARS con el
   punto rojo del carrito. Lleva a Recordatorios; el punto se enciende
   si hay alguno por pagar que todavía no se vio. */
function svcDueCorrs(state) {
  return svcActive(state)
    .filter((a) => svcStatus(state, a.corr).kind === "due")
    .map((a) => a.corr);
}

/* El ícono de Recordatorios es el calendario con check (calendar-check,
   solid): la campana ya es de Notificaciones. Está en Free y en Pro. */
const BELL_RING_SVG = `<i class="fa-solid fa-calendar-check oky-flow-svc-bell-icon" aria-hidden="true"></i>`;


function svcBell(state) {
  const unseen = svcDueCorrs(state).filter((c) => !state.svc.seenDue.includes(c)).length;
  return `
    <button class="header-icon oky-flow-svc-bell" data-action="svc-open-reminders" type="button"
      aria-label="Recordatorios${unseen ? `, ${unseen} nuevo${unseen > 1 ? "s" : ""}` : ""}">
      ${BELL_RING_SVG}
      ${unseen ? `<span class="header-icon-indicator-dot"></span>` : ""}
    </button>
  `;
}

/* ── Detalle del pago fallido (7600 · 102195:137800) ─────────
   Quién, cuándo y cuánto; la marca con la equis roja; y el reembolso a
   la tarjeta en verde. «Ver historial» todavía no lleva a ningún lado. */
/* La marca de una línea del detalle: un producto de comida va con su
   marca (FOOD_BRANDS: logo y nombre); vales, recargas y servicios ya
   son la marca. */
function payDetailBrandOf(p) {
  const product = PRODUCTS[p.productKey] || PRODUCTS.eegsa;
  const brand = product.food && FOOD_BRANDS[product.brand];
  return brand ? { art: brand.art, label: brand.label } : { art: product.art, label: product.label };
}

function payDetailSheet(state) {
  const r = state.lastReceipt || {};
  /* Mixto (102195:138069): todos los de la orden, los fallidos con la
     equis y en gris, y el reembolso solo de lo que falló (el costo por
     servicio se cobró por los que sí salieron). Todo fallido: el
     reembolso es todo lo cobrado. */
  /* Tres casos: todo bien (102195:136480: la fecha, el total sumado de
     todos y cada pago), todo mal (102195:137800: con reembolso) y mixto
     (102195:138069). La exitosa y la mixta llevan el recibo arriba a la
     derecha; la que falló entera no, porque no hay recibo. */
  const mixed = orderMixed(state);
  const allFailed = svcFailed(state);
  const allOk = !mixed && !allFailed;
  /* En la mixta, primero lo que salió y al final lo que falló. */
  const rows = allFailed
    ? state.lastOrder.filter((p) => p.failed)
    : [...state.lastOrder.filter((p) => !p.failed), ...state.lastOrder.filter((p) => p.failed)];
  const failedRows = state.lastOrder.filter((p) => p.failed);
  const first = rows[0] || {};
  const acc = state.svc.accounts[first.corr] || {};
  const refund = failedRows.reduce((sum, p) => sum + p.amount, 0) + (mixed ? 0 : r.fee || 0);
  /* Arriba, lo autorizado en la orden; abajo, lo que se devuelve. */
  const paid = allFailed ? refund : r.paid || 0;
  const who = [...new Set(rows.map((p) => p.to || (state.svc.accounts[p.corr] || {}).contact).filter(Boolean))].join(", ");
  /* Una pantalla encima de la poscompra: entra desde la derecha y la
     flecha de atrás, la misma de toda la app, la cierra. */
  return `
    <section class="oky-paydetail-sheet${state.payDetail && state.payDetail.closing ? " is-closing" : ""}${
      state.payDetail && state.payDetail.fresh ? " is-fresh" : ""
    }" role="dialog" aria-modal="true" aria-labelledby="oky-paydetail-title">
    ${statusBar()}
    <header class="oky-flow-header">
      ${backButton("paydetail-back")}
      <h1 class="oky-flow-title" id="oky-paydetail-title">${mixed || state.lastOrder.some((p) => !p.corr) ? "Detalle de la compra" : "Detalle del pago"}</h1>
      <span class="oky-flow-header-icon" aria-hidden="true"></span>
    </header>
    <div class="oky-flow-paydetail${mixed ? " is-mixed" : ""}">
      <article class="oky-flow-paydetail-card">
        <div class="oky-flow-paydetail-top">
          <div>
            ${allOk ? "" : `<p class="oky-flow-paydetail-who">${escapeHtml(who || acc.contact || r.recipient || "")}</p>`}
            <p class="oky-flow-paydetail-date">${stamp(0)}</p>
          </div>
          <p class="oky-flow-paydetail-amount">${money(paid)}</p>
          ${
            /* El recibo (para verlo o descargarlo), con el mismo ícono
               receipt de la poscompra. Si todo falló no hay recibo y no va. */
            allFailed
              ? ""
              : `<button class="oky-flow-paydetail-invoice" data-action="open-invoice" type="button" aria-label="Ver recibo">${RECEIPT_SVG}</button>`
          }
        </div>
        ${rows
          .map(
            (p) => `
        <div class="oky-flow-paydetail-item${p.failed ? " is-failed" : ""}">
          <span class="oky-flow-paydetail-logo">
            ${/* Siempre el logo de la marca, nunca la foto del producto:
                 la Cajita Feliz va con el logo de McDonald's. */ ""}
            <img src="${payDetailBrandOf(p).art}" alt="" />
            ${p.failed ? `<span class="oky-flow-paydetail-x" aria-label="Falló"><i class="fa-solid fa-xmark" aria-hidden="true"></i></span>` : ""}
          </span>
          <div>
            ${
              /* Un vale (el Domino's del cross) se nombra como vale, no
                 como pago de servicio. */
              p.corr
                ? `<p class="oky-flow-paydetail-brand">${(PRODUCTS[p.productKey] || PRODUCTS.eegsa).label}${rows.length > 1 ? ` · ${escapeHtml((state.svc.accounts[p.corr] || {}).alias || "")}` : ""}</p>
            <p class="oky-flow-paydetail-what">Pago a servicios por ${quetzalOf(p.quetzales)}</p>`
                : `<p class="oky-flow-paydetail-brand">${escapeHtml(payDetailBrandOf(p).label)}</p>
            <p class="oky-flow-paydetail-what">${
              p.quetzales != null
                ? `OKY Vale por ${quetzalOf(p.quetzales)}`
                : (PRODUCTS[p.productKey] || {}).food
                  ? `${escapeHtml(PRODUCTS[p.productKey].label)} por ${money(p.amount)}`
                  : `Por ${money(p.amount)}`
            }</p>`
            }
          </div>
        </div>`,
          )
          .join("")}
        ${
          failedRows.length
            ? `<div class="oky-flow-paydetail-refund">
          <span><i class="fa-solid fa-building-columns" aria-hidden="true"></i> Reembolso a tu tarjeta</span>
          <strong>${money(refund)}</strong>
        </div>`
            : ""
        }
      </article>
    </div>
    <div class="oky-flow-cta-bar is-order-voucher oky-flow-paydetail-bar is-in-sheet">
      <button class="btn btn-primary btn-large oky-flow-paydetail-help" type="button">
        <img src="oky-whatsapp-ayuda.png" alt="" /> Ayuda
      </button>
      <button class="btn btn-outlined btn-large" data-action="open-historial" type="button">Ver historial</button>
    </div>
    </section>
  `;
}

/* Brand item de un servicio (EEGSA por defecto): el mismo átomo del PDP
   y del checkout. */
function svcBrandItem({ label = "EEGSA", art = PRODUCTS.eegsa.art } = {}) {
  return `
    <div class="oky-flow-brand-slot">
      <section class="brand-item-atom is-with-label" aria-label="${label}">
        <p class="brand-item-label token-product-text">${label}</p>
        <div class="brand-item-frame">
          <div class="brand-item-base"><img src="${art}" alt="${label}" /></div>
        </div>
      </section>
    </div>
  `;
}


/* Fila de pago hecho: la History Card «Service Payment» (99105:47460).
   Toda la fila consulta el saldo de ese número (99105:13972). */
function svcActivity(state) {
  const list = svcFiltered(state);
  if (!list.length) {
    return `
      <div class="oky-flow-svc-empty">
        <p class="oky-flow-svc-empty-title">No hay pagos en este rango</p>
        <p class="oky-flow-svc-empty-note">Prueba con un período más largo o quita el filtro.</p>
      </div>
    `;
  }
  /* Por número correlativo (99105:13960): cada cuenta con sus pagos.
     Primero lo que hay que pagar —el mismo orden del carrusel—, después
     lo que está al día y al final lo apagado. Por fecha, por mes. */
  const byDate = !!state.svc.filter.period;
  const groups = [];
  list.forEach((p) => {
    const label = byDate ? monthGroup(p.ago) : `#${p.corr}`;
    let g = groups.find((x) => x.label === label);
    if (!g) groups.push((g = { label, corr: p.corr, items: [] }));
    g.items.push(p);
  });
  if (!byDate) {
    const rank = (corr) => {
      const acc = state.svc.accounts[corr] || {};
      if (!acc.reminder) return 2;
      return svcStatus(state, corr).kind === "due" ? 0 : 1;
    };
    const recent = (g) => Math.min(...g.items.map((p) => p.ago));
    /* Entre los por pagar, primero el más atrasado, como el carrusel. */
    const mine = (corr) => (svcMine(state.svc.accounts[corr]) ? 0 : 1);
    groups.sort((a, b) => {
      /* Las tuyas primero, igual que en el carrusel. */
      const m = mine(a.corr) - mine(b.corr);
      if (m) return m;
      const r = rank(a.corr) - rank(b.corr);
      if (r) return r;
      return rank(a.corr) === 0 ? recent(b) - recent(a) : recent(a) - recent(b);
    });
  }
  /* Acordeón: todos arrancan cerrados y se abre uno a la vez. Con «Ver
     pagos de este número» hay un solo grupo y ese va abierto. De cada
     uno asoman 3 pagos y medio; el cuarto se desvanece para decir que
     hay más, y «Ver más» trae el resto de una vez. */
  const openLabels = state.svc.openGroup == null ? (state.svc.filter.corr ? [groups[0].label] : []) : state.svc.openGroup;
  return groups
    .map((g) => {
      const open = openLabels.includes(g.label);
      /* «Ver pagos de este número» pidió una sola cuenta: se ve todo. */
      const all = !!state.svc.filter.corr || state.svc.shown[g.label] === "all";
      const visible = all ? g.items : g.items.slice(0, SVC_PEEK);
      const more = !state.svc.filter.corr && g.items.length > SVC_PEEK;
      /* Cada grupo es una History Card / Orden de servicio (MARS · Pages
         3.0 · PSV): encabezado con el ícono 3D de la categoría (o el
         calendario, por fecha), el nombre y el número; abierto, la línea
         punteada y cada pago como un ítem: logo del proveedor, fecha,
         montos, «Pagado» y ⋮. Cerrado, solo el encabezado con chevron. */
      const acc = state.svc.accounts[g.corr] || {};
      const brandOf = (p) => PRODUCTS[svcProviderOf(state.svc.accounts[p.corr])] || PRODUCTS.eegsa;
      const item = (p) => {
        const brand = brandOf(p);
        const who = byDate ? ` · ${escapeHtml((state.svc.accounts[p.corr] || {}).alias || `#${p.corr}`)}` : "";
        return `
          <div class="history-card-item oky-flow-svc-pay" data-action="svc-consult" data-corr="${p.corr}" role="button" tabindex="0"
            aria-label="Pago del ${stamp(p.ago)} por ${quetzalOf(p.q)}. Consultar el saldo de ${p.corr}">
            <span class="history-card-item-logo"><img src="${brand.art}" alt="${brand.label}" /></span>
            <div class="history-card-item-text">
              <p class="history-card-item-brand">${stamp(p.ago)}${who}</p>
              <p class="history-card-item-product">${money(toUsd(p.q) + SERVICE_FEE_UNIT)} · ${quetzalOf(p.q).replace(".00", "")}</p>
            </div>
            <span class="history-card-chip is-success">Pagado</span>
            <button class="history-card-order-action is-menu" data-action="svc-menu" data-corr="${p.corr}" type="button"
              aria-label="Opciones del pago del ${stamp(p.ago)}">
              <i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i>
            </button>
          </div>
        `;
      };
      return `
      <div class="oky-flow-history-group oky-flow-svc-group">
        <article class="history-card-molecule is-order oky-flow-svc-order${open ? " is-open" : ""}">
          <button class="history-card-order-head oky-flow-svc-order-head" data-action="svc-toggle-group"
            data-group="${g.label}" type="button" aria-expanded="${open}">
            ${
              byDate
                ? `<span class="oky-flow-svc-order-avatar is-date" aria-hidden="true"><i class="fa-regular fa-calendar"></i></span>`
                : `<span class="oky-flow-svc-order-avatar" aria-hidden="true"><img src="${
                    SVC_LOADING_ART[svcProviderOf(acc)] || SVC_LOADING_ART.eegsa
                  }" alt="" /></span>`
            }
            <span class="history-card-order-titles">
              <span class="history-card-date">${byDate ? g.label : escapeHtml(acc.alias || g.label)}</span>
              ${byDate ? "" : `<span class="history-card-note">${g.label}</span>`}
            </span>
            <span class="oky-flow-svc-order-count">(${g.items.length})</span>
            <i class="fa-solid ${open ? "fa-chevron-down" : "fa-chevron-right"} oky-flow-svc-order-caret" aria-hidden="true"></i>
          </button>
          <div class="oky-flow-section-body ${open ? "" : "is-collapsed"}">
            <div>
              <hr class="history-card-divider" />
              <div class="history-card-items oky-flow-svc-group-list${more && !all ? " is-peek" : ""}${all && state.svc.justOpened === g.label ? " is-revealed" : ""}">
                ${visible.map(item).join("")}
              </div>
              ${
                more
                  ? `<div class="oky-flow-stack-more oky-flow-svc-more${all ? " is-all" : ""}">
                      ${
                        all
                          ? `<button class="btn btn-outlined btn-small" data-action="svc-less" data-group="${g.label}" type="button">
                              Ver menos
                            </button>`
                          : `<button class="btn btn-primary btn-small" data-action="svc-more" data-group="${g.label}" type="button"
                              aria-label="Ver más pagos de ${g.label} (${g.items.length} en total)">
                              Ver más
                            </button>`
                      }
                    </div>`
                  : ""
              }
            </div>
          </div>
        </article>
      </div>
    `;
    })
    .join("");
}

/* ── Pantalla de EEGSA (99105:14130 + 99105:13960) ──────── */
/* La pantalla de un servicio (EEGSA por defecto, o EMPAGUA): campo para
   consultar, recordatorios por pagar y actividad, solo de ese proveedor.
   Sin pagos todavía (usuario nuevo en EMPAGUA) no hay recordatorios ni
   actividad: va el estado vacío de servicios, sin CTA. */
const SVC_FIELD = {
  eegsa: { empty: "Ingresar número correlativo", full: "Número correlativo" },
  empagua: { empty: "Ingresar número de cuenta", full: "Número de cuenta" },
};

function screenEegsa(state, provider = "eegsa") {
  const svc = state.svc;
  svc.provider = provider;
  const brand = PRODUCTS[provider];
  const field = SVC_FIELD[provider];
  const typed = svc.corrInput;
  const valid = SVC_CORR_RE.test(typed);
  const filterOn = svcFilterOn(state);
  /* Aquí solo los que ya tienen factura: lo que hay que pagar. Los que
     están al día viven en Menú › Recordatorios hasta que les toque. */
  const eegsaReminders = svcActive(state).filter((a) => svcProviderOf(a) === provider && svcStatus(state, a.corr).kind === "due");
  const hasPayments = svc.payments.some((p) => svcProviderOf(svc.accounts[p.corr]) === provider);
  const hasAccounts = Object.values(svc.accounts).some((a) => svcProviderOf(a) === provider);

  return `
    ${statusBar()}
    ${productHeader(state, { backAction: "back", cart: false, bell: hasAccounts })}

    <div class="oky-flow-stack-center oky-flow-svc">
      ${svcBrandItem({ label: brand.label, art: brand.art })}
      <div class="input-wrapper oky-flow-svc-field" style="width:100%">
        <label id="oky-corr-label" class="input-label input-label-dinamic oky-flow-promo-label${typed ? " is-floating" : ""}"
          for="oky-corr">${typed ? field.full : field.empty}</label>
        <input id="oky-corr" class="input-field input-dinamic oky-flow-promo-input ${typed ? "input-dinamic-hasvalue" : "input-dinamic-empty"}"
          type="text" inputmode="numeric" maxlength="10" autocomplete="off" value="${escapeHtml(typed)}"
          placeholder="${field.empty}" data-action="input-corr" data-label-empty="${field.empty}" data-label-full="${field.full}"
          aria-labelledby="oky-corr-label" />
        ${/* Consultar va dentro del campo, como una búsqueda: sin barra flotante
             encima de la actividad. Se apaga hasta tener los 10 dígitos. */ ""}
        <button class="oky-flow-svc-go" data-action="svc-consult-typed" data-provider="${provider}" data-role="corr-cta" type="button"
          aria-label="Consultar saldo" ${valid ? "" : "disabled"}>
          ${/* La flecha de vuelta (la lupa no gustó): consultar es avanzar. */ ""}
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    ${eegsaReminders.length ? `<div class="oky-flow-svc-reminders">${svcReminderCarousel(state, eegsaReminders)}</div>` : ""}

    ${
      !hasPayments
        ? `<div class="oky-flow-section oky-flow-svc-empty-state">
      <div class="oky-flow-cash-empty is-wallet">
        <span class="oky-flow-cash-empty-art"><img src="${WALLET_EMPTY.servicios.art}" alt="" /></span>
        <h2 class="oky-flow-cash-empty-title">${WALLET_EMPTY.servicios.title}</h2>
        <p class="oky-flow-cash-empty-note">${WALLET_EMPTY.servicios.note}</p>
      </div>
    </div>`
        : `<div class="oky-flow-wallet-filter oky-flow-svc-filter">
      ${
        filterOn
          ? `<button class="oky-flow-wallet-filter-label is-tappable" data-action="svc-open-filter" type="button">${svcFilterLabel(state)}</button>`
          : `<span class="oky-flow-wallet-filter-label">Actividad</span>`
      }
      ${
        filterOn
          ? `<button class="btn btn-primary btn-small oky-flow-filter-btn is-on" data-action="svc-clear-filter" type="button">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>&nbsp;Quitar filtro
            </button>`
          : `<button class="btn btn-outlined btn-small oky-flow-filter-btn" data-action="svc-open-filter" type="button">
              <i class="fa-solid fa-sliders" aria-hidden="true"></i>&nbsp;Filtrar
            </button>`
      }
    </div>
    <div class="oky-flow-section oky-flow-svc-activity">${svcActivity(state)}</div>`
    }

    ${navbar("", state)}
  `;
}

/* ── Consulta (99105:14896) ──────────────────────────────
   La anatomía del PDP de Guatemala: brand item, middle card de monto y
   el summary box acoplado abajo. El monto lo pone EEGSA, no se teclea. */
function screenSvcConsulta(state) {
  const cur = state.svc.current;
  const acc = state.svc.accounts[cur.corr];
  /* El título es el mismo del recordatorio de esa cuenta («Luz de
     Aracely»), para que se lea como la misma cosa. Un número nuevo, sin
     cuenta guardada, sigue diciendo «Electricidad». */
  const provider = cur.provider || svcProviderOf(acc);
  const brand = PRODUCTS[provider];
  /* Un número nuevo dice qué se paga: «Electricidad» o «Agua». */
  const cardTitle = acc ? escapeHtml(acc.alias) : brand.cardTitle;
  return `
    ${statusBar()}
    ${productHeader(state, { backAction: "back", cart: false, bell: true })}

    <div class="oky-flow-stack-center">
      ${svcBrandItem({ label: brand.label, art: brand.art })}
      <div>
        <section class="middle-card-shell is-pdp" aria-label="${cardTitle}">
          <article class="middle-card-molecule is-amount">
            <div class="middle-card-content">
              <div class="middle-card-main">
                <p class="middle-card-title">${cardTitle}</p>
                <div class="middle-card-center">
                  <div class="middle-card-value">
                    <span class="middle-card-currency">Q</span>
                    <p class="middle-card-amount">${bigQuetzal(cur.q)}</p>
                  </div>
                </div>
              </div>
              <div class="middle-card-footer is-single">
                <span class="middle-card-footer-single">#${cur.corr}</span>
              </div>
            </div>
          </article>
        </section>
      </div>
    </div>

    <div class="oky-flow-dock is-no-bar">
      <div class="summary-box summary-box-compact" data-flow="products" data-step="pdp">
        <div class="summary-card">
          <div class="summary-card-body">
            <div class="summary-row">
              <span class="summary-label-strong">Subtotal</span>
              <span class="summary-label-strong">${money(toUsd(cur.q))}</span>
            </div>
          </div>
          <div class="summary-cta-row">
            <button class="btn btn-primary summary-btn" data-action="svc-pay" type="button">Ir a pagar</button>
          </div>
        </div>
      </div>
    </div>
    ${navbar("", state)}
  `;
}

/* ── Menú › Recordatorios (99105:14317) ─────────────────── */
function screenSvcReminders(state) {
  /* Abrir la lista es haberlos visto: se apaga el punto de la campana. */
  state.svc.seenDue = Array.from(new Set([...state.svc.seenDue, ...svcDueCorrs(state)]));
  /* Activos: el último que se creó o se volvió a encender va arriba.
     Este orden es solo de esta pantalla: en el home y en el home del
     proveedor solo salen los que ya tienen factura nueva. */
  const on = svcActive(state)
    .map((a, i) => ({ a, i }))
    .sort((x, y) => (y.a.onAt || 0) - (x.a.onAt || 0) || x.i - y.i)
    .map((x) => x.a);
  /* Apagados: el último que se apagó va arriba. */
  const off = Object.values(state.svc.accounts)
    .filter((a) => !a.reminder && svcLastPayment(state, a.corr))
    .sort((a, b) => (b.offAt || 0) - (a.offAt || 0));
  return `
    ${statusBar()}
    ${titledHeader("Recordatorios")}
    <div class="oky-flow-section oky-flow-svc-list">
      ${
        on.length
          ? `<h2 class="oky-flow-history-label">ACTIVOS</h2>
             ${on.map((a) => svcReminderCard(state, a)).join("")}`
          : /* Sin activos: el estado vacío de siempre (Wallet / Estado
               vacío, como la actividad sin pagos), con el calendario 3D de
               Recordatorios. MARS · PSV-29B. */
            `<div class="oky-flow-cash-empty is-wallet oky-flow-svc-reminders-empty">
              <span class="oky-flow-cash-empty-art"><img src="oky-calendario-3d.png" alt="" /></span>
              <h2 class="oky-flow-cash-empty-title">No tienes recordatorios activos</h2>
              <p class="oky-flow-cash-empty-note">Se encienden al pagar un servicio: te avisamos cuando llegue la próxima factura.</p>
            </div>`
      }
      ${
        /* Los apagados se ven deshabilitados; solo «Activar» queda en
           morado, que es lo que se puede hacer con ellos. */
        off.length
          ? `<h2 class="oky-flow-history-label">APAGADOS</h2>
             <div class="oky-flow-svc-off">${off.map((a) => svcReminderCard(state, a)).join("")}</div>`
          : ""
      }
    </div>
    ${navbar("", state)}
  `;
}

/* El interruptor del recordatorio de un pago de servicio. */
function svcReminderSwitch(state, corr, label) {
  const acc = state.svc.accounts[corr];
  if (!acc) return "";
  return `
    <div class="oky-flow-voucher-actions is-single">
      <button class="oky-flow-switch${acc.reminder ? " is-on" : ""}" data-action="svc-toggle" data-corr="${corr}"
        type="button" role="switch" aria-checked="${acc.reminder}">
        <span class="oky-flow-switch-label">${label}</span>
        <span class="oky-flow-switch-track"><span class="oky-flow-switch-knob"></span></span>
      </button>
    </div>
  `;
}

/* La consulta tarda (va a la API del proveedor): la misma hoja de espera
   de «No cerrar app», con el ícono que late y el spinner de siempre. Sale
   en los tres casos: con factura, al día y número nuevo. Dice con quién
   consulta con los íconos 3D oficiales de servicios (7800 handoff):
   EEGSA el foco y EMPAGUA la llave del agua. */
const SVC_LOADING_ART = { eegsa: "servicio-3d-electrica.png", empagua: "servicio-3d-agua.png" };

function svcLoadingLayer(state) {
  const provider = state.svcLoading.provider || "eegsa";
  const brand = (PRODUCTS[provider] || PRODUCTS.eegsa).label;
  return `
    <div class="modal-molecule-backdrop oky-flow-svc-wait-backdrop"></div>
    <section class="oky-flow-wait oky-flow-svc-wait is-${provider}" role="status" aria-live="polite">
      <h2 class="oky-flow-wait-title">Consultando tu saldo</h2>
      <div class="oky-flow-svc-scan" aria-hidden="true" style="--svc-ms:${SVC_LOADING_MS}ms">
        <span class="oky-flow-svc-scan-ring"></span>
        <span class="oky-flow-svc-scan-ring"></span>
        <span class="oky-flow-svc-scan-ring"></span>
        <span class="oky-flow-svc-scan-core"><img class="oky-flow-svc-scan-art" src="${SVC_LOADING_ART[provider] || SVC_LOADING_ART.eegsa}" alt="" /></span>
      </div>
      <p class="oky-flow-svc-wait-corr">${brand} · #${state.svcLoading.corr}</p>
      <ol class="oky-flow-svc-steps" style="--svc-ms:${SVC_LOADING_MS}ms">
        <li style="--i:0">Conectando con ${brand}</li>
        <li style="--i:1">Buscando tu factura</li>
        <li style="--i:2">Calculando tu saldo</li>
      </ol>
      <div class="oky-flow-svc-progress" style="--svc-ms:${SVC_LOADING_MS}ms"><span></span></div>
    </section>
  `;
}

/* Con productos en el carrito: el mismo modal morado de cambiar de
   país, con el foco 3D de servicios. Los pagos de servicios van solos:
   pagar uno borra lo que hay en el carrito. */
function svcCartSheet(gate) {
  return `
    <div class="oky-flow-country-backdrop" aria-hidden="true"></div>
    <section class="oky-flow-country" role="dialog" aria-modal="true" aria-labelledby="oky-svccart-title">
      <button class="oky-flow-country-close" data-action="svccart-stay" type="button" aria-label="Cerrar">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <h2 class="oky-flow-country-title" id="oky-svccart-title">Tienes productos en el carrito</h2>
      <p class="oky-flow-country-note">Pagar un servicio borra tu carrito.</p>
      <div class="oky-flow-country-art" aria-hidden="true">
        <img src="servicios.webp" alt="" />
      </div>
      <div class="oky-flow-country-actions">
        <button class="btn btn-large oky-flow-country-primary" data-action="svccart-checkout" type="button">
          Completar Compra
        </button>
        ${/* Primario siempre «Completar Compra». El secundario dice a dónde
             se va, no «Vaciar carrito»: los servicios no tienen carrito y
             el borrado ya lo avisa la nota. Al tocar un proveedor (EEGSA,
             EMPAGUA), «Ir a servicios»; al pagar uno, «Pagar servicio». */ ""}
        <button class="oky-flow-country-link" data-action="svccart-clear" type="button">${
          (gate || {}).next === "pay" ? "Pagar servicio" : "Ir a servicios"
        }</button>
      </div>
    </section>
  `;
}

/* Hoja de filtros de la actividad: la misma de Mis compras. */
function svcFilterSheet(state) {
  const option = (key, label, on, field = "period") => `
      <button class="oky-flow-filter-option${on ? " is-on" : ""}" data-action="svc-pick-filter"
        data-field="${field}" data-value="${key}" type="button" role="radio" aria-checked="${on}">
        <span class="oky-flow-radio" aria-hidden="true"></span>
        <span class="oky-flow-filter-option-label">${label}</span>
      </button>
    `;
  const { period } = state.svc.filter;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-sheet is-filter" role="dialog" aria-modal="true" aria-label="Filtrar pagos">
      <div class="oky-flow-sheet-grab" aria-hidden="true"></div>
      <header class="oky-flow-filter-head">
        <h2 class="oky-flow-filter-title">Filtrar</h2>
        <button class="oky-flow-sheet-close is-dark" data-action="close-sheet" type="button" aria-label="Cerrar">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </header>
      <div class="oky-flow-filter-list" role="radiogroup">
        ${option("", SVC_DEFAULT_PERIOD.label, !period)}
        ${SVC_PERIODS.map((p) => option(p.key, p.label, period === p.key)).join("")}
      </div>
    </section>
  `;
}

/* El ⋮ de un contacto en «¿Para quién es?» (3200 · 10120:12153): la
   misma hoja corta del menú de la Reminder Card. Editar y Eliminar
   están en el diseño pero aquí solo cierran. Pagando un servicio suma
   la opción de no mandarle alertas del pago a ese contacto. */
function contactMenuSheet(state) {
  const c = CONTACTS.find((x) => x.key === state.sheet.key);
  if (!c) return "";
  const fav = (state.favContacts || []).includes(c.key);
  const muted = (state.mutedContacts || []).includes(c.key);
  const svc = state.cart.some((item) => item.corr || isSvcKey(item.productKey));
  const row = (action, icon, label) => `
    <button class="oky-flow-cardmenu-row" data-action="${action}" data-contact="${c.key}" type="button">
      <span class="oky-flow-cardmenu-icon oky-flow-svc-menu-icon"><i class="fa-regular fa-${icon}" aria-hidden="true"></i></span>
      <span class="oky-flow-cardmenu-label">${label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
    </button>`;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-cardmenu" role="dialog" aria-modal="true" aria-label="Opciones de ${escapeHtml(c.name)}">
      <p class="oky-flow-cardmenu-title">${escapeHtml(c.name)}</p>
      ${row("close-sheet", "pen-to-square", "Editar contacto")}
      ${row("contact-fav", "star", fav ? "Desmarcar como favorito" : "Marcar como favorito")}
      ${
        svc
          ? muted
            ? row("contact-mute", "bell", `Enviar alertas a ${escapeHtml(c.name)}`)
            : row("contact-mute", "bell-slash", `No enviar alertas a ${escapeHtml(c.name)}`)
          : ""
      }
      ${row("close-sheet", "trash-can", "Eliminar contacto")}
    </section>
  `;
}

/* El ⋮ de la Reminder Card: la hoja corta del menú de la tarjeta. */
function svcMenuSheet(state) {
  const acc = state.svc.accounts[state.sheet.key];
  const row = (action, icon, label) => `
    <button class="oky-flow-cardmenu-row" data-action="${action}" data-corr="${acc.corr}" type="button">
      <span class="oky-flow-cardmenu-icon oky-flow-svc-menu-icon"><i class="fa-regular fa-${icon}" aria-hidden="true"></i></span>
      <span class="oky-flow-cardmenu-label">${label}</span>
      <i class="fa-solid fa-chevron-right oky-flow-cardmenu-go" aria-hidden="true"></i>
    </button>`;
  return `
    <button class="oky-flow-sheet-backdrop" data-action="close-sheet" type="button" aria-label="Cerrar"></button>
    <section class="oky-flow-cardmenu" role="dialog" aria-modal="true" aria-label="Opciones de ${escapeHtml(acc.alias)}">
      <p class="oky-flow-cardmenu-title">${escapeHtml(acc.alias)}</p>
      ${row("svc-see-payments", "file-lines", "Ver pagos de este número")}
      ${
        /* En el home de EEGSA y en «Pagos del mes» del home de GUA el ⋮
           no apaga: lleva a Recordatorios, que es donde se administran
           (mismo icono que en el Menú). */
        state.screen === "eegsa" || state.screen === "homegua"
          ? row("svc-open-reminders", "calendar-check", "Ver recordatorios")
          : /* Un apagado no se vuelve a apagar: se enciende con «Activar». */
            acc.reminder
            ? row("svc-ask-off", "bell-slash", "Apagar recordatorio")
            : ""
      }
    </section>
  `;
}

/* ── Router ─────────────────────────────────────────────── */

/* Hueco inferior por pantalla. La navbar (56px) ya está contada
   en .oky-flow-scroll, aquí solo se suma lo que va encima. */
const SCROLL_CLASS = {
  contacts: "has-cta-floor",
  pdp: "has-dock",
  tigopdp: "has-tigo-dock",
  checkout: "has-bar",
  methods: "has-cta",

  /* "Tus compras" lleva CTA + píldora de saldo, de ahí el hueco mayor. */
  purchases: "has-cta-strip",
  success: "has-cta-strip",
  cashwin: "has-cta-strip",
};

/* El checkout pierde la saving bar cuando nada del carrito gana
   OKY Cash —Tigo, por ejemplo—, y con ella su hueco. */
function scrollClass(state) {
  /* El hueco de abajo del checkout lo pide cualquiera de las dos
     barras: la de cashback o la de ahorro de la orden. */
  if (state.screen === "checkout" && cartCashback(state) <= 0 && orderSavings(state) <= 0) return "";
  /* Sin píldora de saldo, la barra de "Tus compras" es solo el botón. */
  /* El PDP de Guatemala solo tiene barra de ahorro cuando hay algo
     ahorrado; sin ella el resumen baja a ras de la navbar y el hueco
     de abajo es menor. */
  if (state.screen === "guapdp") return cartSavings(state) > 0 ? "has-dock" : "has-dock-no-bar";
  if (state.screen === "svcconsulta" || (APPLE_ROUTE && state.screen === "pdp")) return "has-dock-no-bar";
  /* El acuse ya no lleva barra abajo: su hueco es el de la navbar y
     nada más. */
  /* El acuse vuelve a llevar su botón abajo (Avísale a tu familiar o
     Ver detalle de la compra). */
  if (["purchases", "success", "cashwin"].includes(state.screen))
    return orderIsSingle(state) && orderMarketOf(state) !== "US" ? "has-cta" : "";
  /* El vale abierto desde la pila de la orden lleva su botón abajo
     (Ver historial o Avísale a tu familiar). */
  /* El vale abierto lleva su botón abajo: Ver historial o Avísale a tu
     familiar desde la pila de la orden, y Mandale foto desde Mis compras
     (solo /miscompras). */
  if (state.screen === "voucher") {
    const p = state.params || {};
    if (p.received) return "";
    if (p.id || isAppleCard(p.key)) return "has-cta";
    /* Lo que se marca a mano no lleva «Mándale foto» (comparte arriba). */
    if (V3_ROUTE && p.deck === "v3comp" && !marksUsedByHand(p.key)) return "has-cta";
  }
  return SCROLL_CLASS[state.screen] || "";
}

function renderScreen(state) {
  switch (state.screen) {
    case "home": return screenHome(state);
    case "pdp": return screenPdp(state);
    case "checkout": return screenCheckout(state);
    case "methods": return screenMethods(state);
    case "processing": return screenProcessing(state);
    case "success": return screenPurchases(state, { celebrate: true });
    case "cashwin": return screenPurchases(state, { cashWin: true });
    case "purchases": return screenPurchases(state);
    case "wallet": return screenWallet(state);
    case "carddesign": return screenCardDesign(state);
    case "cashsolo": return screenCashSolo(state);
    case "homegua": return screenHomeGua(state);
    case "tigopdp": return screenTigoPdp(state);
    case "contacts": return screenContacts(state);
    case "guapdp": return screenGuaPdp(state);
    case "category": return screenCategory(state);
    case "search": return screenSearch(state);
    case "plp": return screenPlp(state);
    case "foodpdp": return screenFoodPdp(state);
    case "voucher": return screenVoucher(state);
    case "decision": return screenDecision();
    case "eegsa": return screenEegsa(state);
    case "empagua": return screenEegsa(state, "empagua");
    case "svcconsulta": return screenSvcConsulta(state);
    case "svcreminders": return screenSvcReminders(state);
    case "historial": return screenHistorial(state);
    case "giftreceived": return screenGiftReceived(state);
    default: return screenHome(state);
  }
}

export function mountOkyCashPrototype(root, { userType = "first-time" } = {}) {
  let state = createInitialState(userType);
  let celebrationTimer = 0;
  let winAnimation = null;
  let flagAnimation = null;
  let coinAnimation = null;
  let tourCoinAnimation = null;
  let confettiAnimation = null;
  let webviewTimer = null;
  /* Cuándo arrancó "Ganaste": a los 7 s la pastilla de la cabecera ya
     se reveló sola, y volver a animarla al salir era el parpadeo. */
  let winStartedAt = 0;

  /* Control de la prueba, no de la app: vive fuera del teléfono para
     que no se confunda con la UI. render() reescribe el root, así que
     el botón es un nodo propio que se vuelve a colgar en cada pasada. */
  root.style.display = "flex";
  root.style.flexDirection = "column";
  root.style.alignItems = "center";
  root.style.gap = "16px";

  /* En una pantalla de móvil el prototipo se abre a pantalla completa,
     sin carcasa ni botón de reinicio, para que se lea como la app y no
     como una maqueta. El frame conserva sus 360x800 de diseño y se
     escala para encajar: así ninguna de las medidas que llevamos
     ajustadas cambia, que es justo lo que pasaría si lo volviéramos
     fluido (hay una veintena de componentes clavados a 360px). */
  const phone = window.matchMedia("(max-width: 640px)");

  function fitToViewport() {
    if (!phone.matches) {
      root.style.removeProperty("--oky-fit");
      root.style.removeProperty("--oky-frame-h");
      root.style.alignItems = "center";
      root.style.gap = "16px";
      return;
    }

    /* El frame se escala desde su esquina superior izquierda, así que
       la pila tiene que dejarlo ahí: centrado, su caja de 360px queda
       descolgada dentro de un viewport más ancho y el dibujo aparece
       corrido respecto a donde se toca. */
    root.style.alignItems = "flex-start";
    root.style.gap = "0";

    /* Escala uniforme por el ancho —así el diseño no se deforma— y el
       lienzo se estira en alto lo que haga falta para que, una vez
       escalado, cubra justo el viewport. El frame es el único que sabe
       su ancho de diseño (360 sin borde en móvil). */
    const frame = root.querySelector(".oky-flow-frame");
    if (!frame) return;
    const vv = window.visualViewport;

    /* El teclado de iOS encoge el visual viewport, no el layout. Si se
       re-mide con él abierto, el lienzo se recorta a lo que queda por
       encima del teclado: la interfaz se sube, deja una franja blanca
       debajo y —lo peor— lo que se ve y lo que se toca dejan de
       coincidir, que es por lo que había botones que no respondían.
       Con foco en un campo, o con el visual viewport claramente más
       corto que el layout, se conserva la medida anterior. */
    const fitted = root.style.getPropertyValue("--oky-fit");
    const shrunk = vv && vv.height < window.innerHeight * 0.85;
    if (fitted && (shrunk || isEditing())) return;

    const design = frame.offsetWidth || 360;
    const scale = (vv ? vv.width : window.innerWidth) / design;
    if (!scale) return;
    root.style.setProperty("--oky-fit", String(scale));
    root.style.setProperty("--oky-frame-h", (vv ? vv.height : window.innerHeight) / scale + "px");
  }

  function isEditing() {
    const el = document.activeElement;
    return !!el && (el.matches("input, textarea, select") || el.isContentEditable);
  }

  /* Cambiar el hash con la pestaña ya abierta también lleva al país
     que pide el enlace: si no, pegar #usa sobre una sesión en curso no
     haría nada, porque el documento no se recarga. */
  window.addEventListener("hashchange", () => {
    const target = initialScreen();
    if (state.screen === target) return;
    if (target === "home") state.usaSeen = true;
    state.country = target === "home" ? "usa" : "gua";
    state.history = [];
    /* Una hoja abierta (el filtro, por ejemplo) era del país de antes:
       no se arrastra al otro. */
    state.sheet = null;
    go(target, {}, { push: false });
  });

  window.addEventListener("resize", fitToViewport);
  window.addEventListener("orientationchange", fitToViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fitToViewport);
  /* Al cerrarse el teclado el visual viewport vuelve a su sitio, pero
     iOS no siempre avisa: se re-mide al soltar el campo. */
  root.addEventListener("focusout", () => setTimeout(fitToViewport, 120));

  /* Teclado en la PDP: el lienzo conserva su alto con el teclado abierto
     (ver fitToViewport), así que la barra de Agregar y la de OKY Cash,
     pegadas al fondo, quedaban debajo del teclado en pantallas bajas.
     Con el campo de monto enfocado se mide cuánto tapa el teclado
     —visualViewport en iOS y en Android— y se suben las dos lo justo
     para quedar encima, y el contenido se corre para que el campo no
     quede detrás de ellas. Sin teclado no se mueve nada. */
  let keyboardTimer = 0;
  function liftForKeyboard() {
    clearTimeout(keyboardTimer);
    keyboardTimer = setTimeout(() => {
      const frame = root.querySelector(".oky-flow-frame");
      if (!frame) return;
      const docks = [...frame.querySelectorAll(".oky-flow-dock, .oky-flow-savingbar")].filter(
        (n) => !n.closest(".oky-flow-drawer, .oky-flow-sheet"),
      );
      const scroller = root.querySelector(".oky-flow-scroll");
      docks.forEach((n) => (n.style.transform = ""));
      if (scroller) scroller.style.paddingBottom = "";
      frame.classList.remove("is-keyboard");

      const input = document.activeElement;
      if (!input || !input.matches || !input.matches("[data-action='input-amount']") || !docks.length) return;

      const vv = window.visualViewport;
      const visibleBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
      const scale = frame.getBoundingClientRect().height / (frame.offsetHeight || 1) || 1;
      const lowest = Math.max(...docks.map((n) => n.getBoundingClientRect().bottom));
      const overlap = lowest - visibleBottom;
      if (overlap <= 1) return;

      const dy = overlap / scale;
      frame.classList.add("is-keyboard");
      docks.forEach((n) => (n.style.transform = `translateY(${-dy}px)`));

      const dock = docks.find((n) => n.classList.contains("oky-flow-dock")) || docks[0];
      if (scroller) {
        /* El hueco de abajo crece lo que haga falta para poder subir el
           campo hasta justo encima de la barra, aunque la página sea corta. */
        const gap = 12 * scale;
        const hidden = input.getBoundingClientRect().bottom + gap - dock.getBoundingClientRect().top;
        scroller.style.paddingBottom = `${dy + Math.max(hidden, 0) / scale}px`;
        if (hidden > 0) scroller.scrollTop += hidden / scale;
      }
    }, 0);
  }
  const watchKeyboard = () => {
    liftForKeyboard();
    /* El teclado entra animado y no siempre avisa al terminar. */
    setTimeout(liftForKeyboard, 250);
    setTimeout(liftForKeyboard, 600);
  };
  /* Se engancha al foco y también al toque: hay navegadores que no
     avisan del foco cuando la página no lo tenía. */
  const onAmountField = (event) => {
    if (event.target.closest && event.target.closest("[data-action='input-amount']")) watchKeyboard();
  };
  root.addEventListener("focusin", onAmountField);
  root.addEventListener("pointerup", onAmountField);
  root.addEventListener("focusout", () => setTimeout(liftForKeyboard, 60));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", liftForKeyboard);
    window.visualViewport.addEventListener("scroll", liftForKeyboard);
  }

  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "oky-flow-reset";
  resetButton.dataset.action = "reset";
  resetButton.innerHTML =
    '<i class="fa-solid fa-rotate-left" aria-hidden="true"></i>Reiniciar prototipo';

  /* Si el carrito ya estaba abierto en la pasada anterior. */
  let cartWasOpen = false;
  /* Si Clarita ya estaba en el dibujo anterior no vuelve a presentarse. */
  let claritaWasThere = false;
  let addedTimer = null;
  /* La bandera del final del recorrido se quita sola. */
  let tourFlagTimer = null;
  let introTimer = null;
  let helpTimer = null;

  /* Repintar reconstruye el contenedor que scrollea, así que la página
     se va al tope. Navegando es lo correcto —una pantalla nueva empieza
     arriba—, pero cuando lo que cambia le pasa a la página que ya se
     está leyendo (el reloj que arranca, el que vence) mandarla al
     principio es arrancarle la lectura de las manos. Esos repintados
     piden keepScroll y se quedan donde estaban. */
  function render({ keepScroll = false } = {}) {
    /* El player de Lottie deja listeners y un rAF vivos; si el overlay
       desaparece del DOM sin destruirlo, se acumulan por compra. */
    if (winAnimation) {
      winAnimation.destroy();
      winAnimation = null;
    }
    if (flagAnimation) {
      flagAnimation.destroy();
      flagAnimation = null;
    }
    if (confettiAnimation) {
      confettiAnimation.destroy();
      confettiAnimation = null;
    }
    if (coinAnimation) {
      coinAnimation.destroy();
      coinAnimation = null;
    }
    if (tourCoinAnimation) {
      tourCoinAnimation.destroy();
      tourCoinAnimation = null;
    }

    /* La promo que se quedó esperando fuera de la home arranca en
       cuanto se vuelve, con el mismo respiro que tras la presentación:
       el confeti y el cruce de color son para verlos. */
    if (state.promoPending && state.screen === "home") {
      state.promoPending = false;
      armPromoIdle(PROMO_AFTER_FLAG_MS);
    }

    const keptScroll = keepScroll ? (root.querySelector(".oky-flow-scroll") || {}).scrollTop || 0 : 0;
    /* El carrusel de recordatorios también se rehace: sin esto, tocar
       «Ver saldo» en la tercera card la devolvía a la primera detrás de
       la espera. */
    const keptCarousel = keepScroll ? (root.querySelector(".reminder-carousel-viewport") || {}).scrollLeft || 0 : 0;

    root.innerHTML = `
      <div class="oky-flow-frame${APPLE_ROUTE ? " is-apple" : V3_ROUTE ? " is-cash-aqua-oscuro" : ""}${state.claritaMuted ? " is-clarita-muted" : ""}${TEST_FEATURES.cardClarita ? "" : " is-no-card-clarita"}">
        <div class="oky-flow-scroll ${scrollClass(state)}">
          ${renderScreen(state)}
        </div>
        ${state.cartOpen ? cartDrawer(state) : ""}
        ${
          state.sheet
            ? state.sheet.type === "legal"
              ? legalSheet(state)
              : state.sheet.type === "gift"
              ? giftSheet(state)
              : state.sheet.type === "filter"
              ? filterSheet(state)
              : state.sheet.type === "svcfilter"
                ? svcFilterSheet(state)
                : state.sheet.type === "svcmenu"
                  ? svcMenuSheet(state)
                  : state.sheet.type === "contactmenu"
                  ? contactMenuSheet(state)
                  : state.sheet.type === "histmenu"
                  ? histMenuSheet(state)
                  : state.sheet.type === "cardmenu"
                ? cardMenuSheet(state)
                : confirmSheet(state)
            : ""
        }
        ${state.countrySheet ? countrySheet(state) : ""}
        ${state.svcCartGate ? svcCartSheet(state.svcCartGate) : ""}
        ${state.svcLoading ? svcLoadingLayer(state) : ""}
        ${state.marketSheet ? marketSheet(state) : ""}
        ${state.savingsSheet ? savingsSheet() : ""}
        ${
          /* Una hoja a la vez: en Guatemala "Agrega más, paga menos" sale
             al mismo tiempo; el aviso de OKY Cash espera a que se cierre. */
          state.cashNotice && state.screen === "checkout" && !state.savingsSheet ? cashNoticeSheet(state) : ""
        }
        ${state.promoOpen ? promoDialog(state) : ""}
        ${state.addedToast ? addedToast() : ""}
        ${state.flagIntro ? flagIntro(state.flagIntro) : ""}
        ${state.guideOn && state.screen === "home" && state.tourStep == null && !state.tourSeen ? homeGuide(state) : ""}
        ${state.helpOn && (state.screen === "home" || state.screen === "homegua") && state.tourStep == null ? homeHelp() : ""}
        ${state.tourStep != null ? tourOverlay(state) : ""}
        ${state.tourReady ? tourReady() : ""}
        ${state.tourCount ? tourCountdown() : ""}
        ${state.tourFlag ? tourFlag() : ""}
        ${state.tourConfetti ? `<div class="oky-flow-burst" data-role="tour-confetti"></div>` : ""}
        ${state.menuOpen ? menuSheet() : ""}
        ${state.payDetail ? payDetailSheet(state.detailOrder != null ? orderView({ ...state, histOrder: state.detailOrder }) : state) : ""}
        ${state.webview ? webviewSheet(state) : ""}
      </div>
    `;

    if (keptScroll > 0) {
      const kept = root.querySelector(".oky-flow-scroll");
      if (kept) kept.scrollTop = keptScroll;
    }
    /* Volviendo a EEGSA desde la consulta, la pantalla queda donde se
       dejó: el scroll y la card del carrusel. */
    const memo = !keepScroll && state.screen === "eegsa" ? state.svc.scrollMemo : null;
    if (memo) state.svc.scrollMemo = null;
    const carouselLeft = keptCarousel || (memo ? memo.left : 0);
    if (memo && memo.top) {
      const page = root.querySelector(".oky-flow-scroll");
      if (page) page.scrollTop = memo.top;
    }
    if (carouselLeft > 0) {
      const viewport = root.querySelector(".reminder-carousel-viewport");
      if (viewport) {
        viewport.scrollLeft = carouselLeft;
        const cards = viewport.querySelectorAll(".reminder-card-molecule");
        const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft || 1 : 1;
        const max = viewport.scrollWidth - viewport.clientWidth;
        const index = carouselLeft >= max - 2 ? cards.length - 1 : Math.round(carouselLeft / step);
        svcPaintDots(viewport.closest(".reminder-carousel"), Math.min(index, cards.length - 1));
      }
    }

    /* La búsqueda abre con el teclado listo, el cursor al final de lo
       escrito. */
    if (state.screen === "search") {
      const input = root.querySelector("#oky-search");
      if (input) {
        input.focus({ preventScroll: true });
        const end = input.value.length;
        try {
          input.setSelectionRange(end, end);
        } catch (error) {
          /* type="search" no deja mover el cursor en todos los motores. */
        }
      }
    }

    /* Las barras se escriben dentro de la plantilla de cada pantalla
       por comodidad, pero .oky-flow-scroll está posicionado, así que
       ahí dentro un position:absolute se ancla al box que scrollea y
       las barras se movían con el contenido. Se re-parentan al frame,
       que es el contenedor fijo real. */
    /* El confeti del final del recorrido cae sobre la home; no arrastra
       el temporizador del sello de la compra, que es otra cosa. */
    const tourConfettiHost = root.querySelector("[data-role='tour-confetti']");
    if (tourConfettiHost) seedTourBurst(tourConfettiHost);

    const confettiHost = root.querySelector("[data-role='celebration-confetti']");
    if (confettiHost) {
      /* El confeti es «confetti stamp.json» de diseño, tal cual: una
         sola pasada, en cada «Comprar». Con movimiento reducido no cae
         nada. */
      if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        confettiAnimation = lottie.loadAnimation({
          container: confettiHost,
          renderer: "svg",
          loop: false,
          autoplay: true,
          animationData: OKY_CONFETTI,
          rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
        });
      }
      /* El sello es una celebración, no una pantalla: se retira solo y
         da paso a la animación de "Ganaste OKY Cash". Dura lo mismo que
         el confeti (180 cuadros a 60 fps = 3 s) para que se vea entero. */
      clearTimeout(celebrationTimer);
      celebrationTimer = setTimeout(() => {
        if (state.screen !== "success") return;
        go(nextAfterStamp(), {}, { push: false });
        startAppleGuide();
      }, 3000);
    }

    /* Animación "Ganaste OKY Cash" (dotLottie del equipo de diseño).
       Se reproduce una vez y al terminar deja la pantalla de la
       compra; un toque la salta. */
    /* La moneda del navbar: con cashback nuevo, giro y pausa en bucle;
       sin él (o con movimiento reducido), quieta en el cuadro 0. */
    const coinHost = root.querySelector("[data-role='coin-flip']");
    if (coinHost) {
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const play = coinHost.dataset.play === "1" && !reduce;
      coinAnimation = lottie.loadAnimation({
        container: coinHost,
        renderer: "svg",
        loop: play,
        autoplay: play,
        animationData: OKY_COIN_FLIP,
      });
      if (!play) coinAnimation.goToAndStop(0, true);
      coinHost.parentElement.classList.add("is-ready");
    }

    /* La moneda del remate del recorrido gira en bucle mientras dura;
       con movimiento reducido se queda quieta. */
    const tourCoinHost = root.querySelector("[data-role='tour-coin']");
    if (tourCoinHost) {
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tourCoinAnimation = lottie.loadAnimation({
        container: tourCoinHost,
        renderer: "svg",
        loop: !reduce,
        autoplay: !reduce,
        animationData: OKY_COIN_FLIP,
      });
      if (reduce) tourCoinAnimation.goToAndStop(0, true);
    }

    /* Lluvia de banderas del folder (/miscompras): una sola pasada. */
    const flagHost = root.querySelector("[data-role='flag-lottie']");
    if (flagHost) {
      flagAnimation = lottie.loadAnimation({
        container: flagHost,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: flagHost.dataset.code === "GT" ? OKY_FLAGS_GT : OKY_FLAGS_US,
        rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
      });
    }

    const winHost = root.querySelector("[data-role='cashwin-lottie']");
    if (winHost) {
      winStartedAt = Date.now();
      winAnimation = lottie.loadAnimation({
        container: winHost,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: fitWinAnimation(winHost),
        rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
      });
      winAnimation.addEventListener("complete", () => {
        if (state.screen === "cashwin") leaveCashWin();
      });
    }

    const frame = root.querySelector(".oky-flow-frame");
    const scroll = frame.querySelector(".oky-flow-scroll");
    scroll
      .querySelectorAll(
        ".oky-flow-navbar, .oky-flow-savingbar, .oky-flow-cta-bar, .oky-flow-checkoutdock, .oky-flow-dock, .oky-flow-foodbar, .oky-flow-cashwin, .oky-flow-scroll-hint, .oky-flow-cashdock",
      )
      .forEach((bar) => frame.appendChild(bar));

    /* Clarita saluda al llegar, no en cada repintado. Cualquier toque
       —cambiar una cantidad, abrir una sección— vuelve a dibujar la
       pantalla, y con ella volvían a correr la entrada, el saludo y la
       frase: se la veía aparecer una y otra vez. Si ya estaba en el
       dibujo anterior, se queda quieta y solo respira. */
    const clarita = root.querySelector(".prime-card-clarita, .oky-flow-guide");
    if (clarita && claritaWasThere) clarita.classList.add("is-settled");
    claritaWasThere = !!clarita;

    bindHeaderScroll(scroll);
    bindClaritaInView(scroll);
    bindCheckoutDock(scroll);
    bindSwipes();

    /* El drawer trae su propia saving bar; la de la pantalla de abajo
       se quita para que no quede pintada encima. */
    if (state.cartOpen) {
      frame
        .querySelectorAll(".oky-flow-savingbar:not(.is-drawer-bar), .oky-flow-dock, .oky-flow-cta-bar, .oky-flow-foodbar")
        .forEach((bar) => bar.remove());

      /* Cambiar la cantidad repinta el carrito, y con él volvían a
         correr la entrada desde el lado y el fundido del fondo: parecía
         que se cerraba y se abría en cada toque. Las dos animaciones son
         para abrirlo, no para cada cambio de dentro. */
      if (cartWasOpen) {
        frame
          .querySelectorAll(".oky-flow-drawer, .oky-flow-drawer-backdrop")
          .forEach((el) => {
            el.style.animation = "none";
          });
      }
    }
    cartWasOpen = state.cartOpen;

    placeTour();
    root.appendChild(resetButton);
    fitToViewport();
  }

  /* El recorrido no dibuja una copia del elemento: recorta el fondo
     alrededor de donde está, así lo que se señala es el de verdad. Se
     mide después de pintar, y si hace falta se sube a la vista. */
  function placeTour() {
    const tour = root.querySelector(".oky-flow-tour");
    if (!tour) return;
    const frame = root.querySelector(".oky-flow-frame");
    if (!frame) return;
    const steps = tourStepsOf(state);
    /* Con nth se señala uno de varios iguales —el código y el PIN son
       la misma clase de línea— sin inventarles un selector propio. */
    const hunt = (s) =>
      !s || !s.target
        ? null
        : s.nth == null
          ? root.querySelector(s.target)
          : root.querySelectorAll(s.target)[s.nth];

    /* Si la parada no está en esta card se pasa a la siguiente: el
       globo varado en la esquina, apuntando a nada, era peor que no
       enseñar ese paso. */
    let at = state.tourStep ?? 0;
    while (steps[at] && !steps[at].finish && !hunt(steps[at])) at += 1;
    if (at !== (state.tourStep ?? 0)) {
      if (!steps[at]) return closeTour();
      state.tourStep = at;
      return render();
    }

    const step = steps[at];
    if (!step || step.finish) return;
    const target = hunt(step);
    if (!target) return;

    const scroll = root.querySelector(".oky-flow-scroll");
    const call = tour.querySelector(".oky-flow-tour-call");
    const arrow = tour.querySelector(".oky-flow-tour-arrow");

    const put = () => {
      /* Se mide contra la propia capa del recorrido, no contra el
         frame: en desktop el frame lleva el bisel del teléfono y su
         caja arranca 12px antes que la del contenido, que es donde
         vive el agujero. Medir con el frame corría todo ese bisel. */
      const box = tour.getBoundingClientRect();
      const zoom = box.height / tour.offsetHeight || 1;
      const t = target.getBoundingClientRect();
      /* Justo lo que ocupa el elemento, con un respiro de 6px: el hueco
         tiene que leerse como ese elemento y no como una mancha. */
      const pad = 6;
      const top = (t.top - box.top) / zoom - pad;
      const left = (t.left - box.left) / zoom - pad;
      const w = t.width / zoom + pad * 2;
      const h = t.height / zoom + pad * 2;
      tour.style.setProperty("--hole-top", `${top}px`);
      tour.style.setProperty("--hole-left", `${left}px`);
      tour.style.setProperty("--hole-w", `${w}px`);
      tour.style.setProperty("--hole-h", `${h}px`);

      if (!call) return;
      /* La llamada va debajo de lo señalado si cabe, y si no encima; la
         flecha apunta siempre hacia el elemento. */
      const frameH = tour.offsetHeight;
      const frameW = tour.offsetWidth;
      const below = !step.above && top + h + 150 < frameH;
      call.classList.toggle("is-below", below);
      if (arrow) arrow.className = `fa-solid ${below ? "fa-arrow-up" : "fa-arrow-down"} oky-flow-tour-arrow`;
      /* La llamada arranca donde arranca lo señalado, no centrada en
         ello: así el texto cae debajo de la flecha y se lee como una
         instrucción que empieza ahí. */
      const cw = call.offsetWidth;
      const callLeft = clamp(step.center ? left + (w - cw) / 2 : left, 12, Math.max(12, frameW - cw - 12));
      call.style.left = `${callLeft}px`;
      call.style.top = below ? `${top + h + 16}px` : "";
      call.style.bottom = below ? "" : `${frameH - top + 16}px`;
      /* Y la flecha se corre lo justo para quedar sobre el agujero,
         que es lo que señala. */
      if (arrow) {
        const aw = arrow.offsetWidth || 34;
        arrow.style.transform = `translateX(${left + w / 2 - (callLeft + aw / 2)}px)`;
      }
    };

    /* Lo que queda fuera de pantalla se sube antes de medir, y lo que
       vive en el contenido se acerca a una altura cómoda aunque ya se
       vea: así la parada queda a la vista y, al cerrar, hay camino de
       vuelta que recorrer. Lo que no scrollea —la navbar, que va fija—
       se deja donde está. */
    const box = tour.getBoundingClientRect();
    const zoom = box.height / tour.offsetHeight || 1;
    const t = target.getBoundingClientRect();
    const inFlow = scroll ? scroll.contains(target) : false;
    const fromTop = (t.top - box.top) / zoom;
    if (inFlow && (t.top < box.top || t.bottom > box.bottom - 40 || fromTop > 200)) {
      scroll.scrollTo({ top: scroll.scrollTop + fromTop - 170, behavior: "auto" });
    }

    /* El scroll dispara el colapso de la cabecera, que cambia alturas
       después de medir: por eso se repasa en los cuadros siguientes y se
       vuelve a medir mientras el recorrido esté abierto. */
    put();
    requestAnimationFrame(put);
    requestAnimationFrame(() => requestAnimationFrame(put));
    setTimeout(put, 320);
    if (scroll) scroll.addEventListener("scroll", put, { passive: true });
  }

  /* El último punto deja la home a media altura. Al cerrar el recorrido
     vuelve arriba, pero acompañando: render() la devolvería al tope de
     un salto, así que se restaura dónde quedó y se sube con scroll
     suave, que es como se mueve la app. */
  /* Si nadie toca a Clarita, el reloj arranca solo a los 7 segundos:
     da tiempo a mirar la home antes de que el cintillo cambie, y así
     el cambio de aqua a mostaza cae cuando ya se está mirando. Tocarla
     lo cancela, porque entonces manda el recorrido y el reloj arranca
     con el confeti del final. */
  const PROMO_IDLE_MS = 7000;
  /* Y cuando arranca al final del recorrido, se espera a que el
     cintillo de la bandera se vaya y se deja un respiro para leer el
     5% antes de que cambie. */
  const PROMO_AFTER_FLAG_MS = 2000;
  let promoIdleTimer = null;

  function cancelPromoIdle() {
    clearTimeout(promoIdleTimer);
    promoIdleTimer = null;
  }

  /* Arranca la cuenta si hace falta. No la reinicia si ya está en
     marcha —ir y volver de pestaña la alargaría sin fin— ni la pone si
     la promo ya corrió. */
  function armPromoIdle(delay = PROMO_IDLE_MS) {
    if (!TEST_FEATURES.spookyTimer) return;
    if (state.promoLive || state.promoSpent || promoIdleTimer) return;
    promoIdleTimer = setTimeout(startPromo, delay);
  }

  /* Pone el reloj en marcha: se fija el vencimiento en ese momento
     —no al cargar— y el ribbon entra animado una sola vez. */
  function startPromo() {
    /* Una sola vez. Vencida la promo se queda vencida: volver a la home
       de USA rearma la cuenta de los 7 segundos —la presentación se
       repite mientras nadie haga el recorrido— y el reloj arrancaba de
       nuevo. Quedaba el cintillo en mostaza al 20% con los montos ya
       devueltos a $5, así que la PDP abría en aqua al 5% y se
       contradecían. Y el sentido del reloj es justamente que se acaba:
       devolverlo sería quitarle lo único que dice. No sirve promoEnded,
       que es el aviso de "Promo terminada" y dura dos segundos. */
    if (!TEST_FEATURES.spookyTimer) return;
    if (state.promoLive || state.promoSpent) return;
    /* Y solo arranca en la home. El confeti y el cruce de aqua a
       mostaza son para que se vean: disparándose mientras se mira una
       PDP o el wallet caía confeti sobre otra cosa y el cintillo
       cambiaba a espaldas de la persona, que volvía a la home con el
       20% ya puesto sin haber visto el salto. Fuera de la home la
       cuenta se queda esperando y arranca al volver. */
    if (state.screen !== "home") {
      cancelPromoIdle();
      state.promoPending = true;
      return;
    }
    cancelPromoIdle();
    state.promoLive = true;
    state.promoEndsAt = Date.now() + PROMO_MS;
    state.promoStarting = true;
    /* El cruce de aqua a mostaza se mide contra este sello, no contra
       el render: durante el arranque hay más de un render (el confeti
       se retira a mitad de camino) y sin esto la animación volvía a
       empezar, así que se veía aqua, mostaza, aqua y mostaza. */
    state.promoStartedAt = Date.now();
    /* El reloj arranca en un múltiplo de 30 y el aviso de cada medio
       minuto se disparaba en el primer tic, justo detrás de la sacudida
       del arranque: dos temblores seguidos. Se da por avisado ese
       segundo, así que el siguiente llega media vuelta después. */
    promoShakeAt = Math.round(PROMO_MS / 1000);
    /* El confeti cae justo aquí, con el cambio de color: lo que hay
       que celebrar es que empezó la cuenta atrás, no la bandera a
       cuadros que ya pasó. Saliendo antes se llevaba la atención y el
       cintillo cambiaba sin que nadie lo mirara. */
    state.tourConfetti = true;
    setTimeout(() => {
      state.tourConfetti = false;
      render({ keepScroll: true });
    }, TOUR_CONFETTI_MS);
    /* Pinta ya: arrancando por el temporizador no hay nadie más que
       vuelva a dibujar, y el cruce se quedaba sin verse —el aqua se
       estaba 1400ms quieto y luego saltaba al mostaza de golpe. */
    render({ keepScroll: true });
    setTimeout(() => {
      state.promoStarting = false;
      render({ keepScroll: true });
    }, 1400);
  }

  /* El número y el nombre salen de quien se eligió en el checkout; ya
     enviado, de a quién se le mandó. */
  function openGiftSheet(id) {
    const to = state.sentGifts[id] || recipientOf(state);
    state.sheet = { type: "gift", id, phone: to.phone, name: to.name };
    render({ keepScroll: true });
  }

  /* Terminado el sello, la primera gift card de Apple recién comprada
     abre su guía de canje. Una sola vez. */
  function startAppleGuide() {
    if (!APPLE_ROUTE || state.appleGuideSeen || !root.querySelector(".oky-apple-voucher-legal")) return;
    state.appleGuideSeen = true;
    state.legalOpen = false;
    state.tourDeck = "apple";
    state.tourStep = 0;
    render();
  }

  function closeTour() {
    /* El de la card se cierra y ya: la bandera a cuadros y el confeti
       son el final de la presentación de USA, no de una explicación de
       cómo se canjea un vale. */
    if (state.tourDeck && state.tourDeck !== "home") {
      state.tourStep = null;
      state.tourDeck = null;
      return render();
    }

    clearTimeout(tourFlagTimer);
    state.tourConfetti = false;
    state.tourStep = null;
    state.tourSeen = true;
    state.guideOn = false;
    state.guideAsk = false;
    state.tourReady = false;
    const before = root.querySelector(".oky-flow-scroll");
    const y = before ? before.scrollTop : 0;
    render();
    const after = root.querySelector(".oky-flow-scroll");
    if (after && y > 0) after.scrollTop = y;

    if (TEST_FEATURES.usaGuide) armHelp();

    /* Primero la home vuelve arriba —que se vea el camino— y ya en la
       portada pregunta, que es lo que da pie a la cuenta atrás. */
    scrollToTop(after, () => {
      state.tourReady = true;
      render();
      tourFlagTimer = setTimeout(() => {
        state.tourReady = false;
        render();
        tourFlagTimer = setTimeout(startFinish, TOUR_FINISH_BEAT_MS);
      }, TOUR_READY_MS);
    });
  }

  /* Veinte segundos después de que Clarita se retire vuelve, esta vez
     de acompañante. Se cuelga del DOM en vez de repintar: a los veinte
     segundos la persona está a media home, y un render la devolvería
     arriba de golpe. El estado queda dicho para que los repintados que
     vengan después la sigan poniendo. */
  const HELP_BACK_MS = 20000;

  function armHelp() {
    clearTimeout(helpTimer);
    helpTimer = setTimeout(() => {
      if (state.helpOn) return;
      state.helpOn = true;
      if (state.screen !== "home" && state.screen !== "homegua") return;
      const frame = root.querySelector(".oky-flow-frame");
      if (!frame || frame.querySelector(".oky-flow-help")) return;
      /* Escondida primero y destapada al cuadro siguiente: sin dos
         valores que interpolar entraría de golpe. */
      frame.insertAdjacentHTML("beforeend", homeHelp(true));
      const help = frame.querySelector(".oky-flow-help");
      if (help) setTimeout(() => help.classList.remove("is-away"), 24);
    }, HELP_BACK_MS);
  }

  /* Sube al inicio en el tiempo que decimos y avisa al terminar. El
     avance se calcula con el reloj y no contando cuadros, así que un
     tirón no alarga la subida; y se mueve con setTimeout en vez de
     requestAnimationFrame porque este prototipo también corre en
     paneles que dejan de pedir cuadros cuando no se ven, y ahí la
     secuencia no puede quedarse a medias. */
  function scrollToTop(el, done) {
    if (!el || el.scrollTop <= 0) return done();
    const from = el.scrollTop;
    const started = Date.now();
    const step = () => {
      if (!el.isConnected) return done();
      const t = Math.min((Date.now() - started) / TOUR_SCROLL_MS, 1);
      /* Ease-out cúbico contado hacia el tope: arranca rápido y se
         posa. Lo que queda por recorrer es (1-t)³ de la distancia. */
      el.scrollTop = from * (1 - t) ** 3;
      if (t < 1) {
        tourFlagTimer = setTimeout(step, 16);
        return;
      }
      el.scrollTop = 0;
      done();
    };
    tourFlagTimer = setTimeout(step, 16);
  }

  /* Salida de carrera: 3, 2, 1 y la banderola. La cuenta va sola —el
     recorrido ya se avanzaba a toques y una cuenta que espera un click
     no cuenta nada— y el número se releva dentro de la misma capa, sin
     re-render, para que el fondo atenuado no parpadee. El de la
     banderola arranca ya encendido y toma el relevo sin corte. */
  function startFinish() {
    /* Recorrido automático: sin cuenta atrás, «Compra y gana» con la
       moneda y la home queda lista para que arranque el reloj. */
    if (TEST_FEATURES.usaTour) {
      state.tourFlag = true;
      render();
      tourFlagTimer = setTimeout(() => {
        state.tourFlag = false;
        cancelPromoIdle();
        armPromoIdle(PROMO_AFTER_FLAG_MS);
        render();
      }, TOUR_COIN_MS);
      return;
    }
    state.tourCount = true;
    render();

    const relay = (n) => {
      if (n > 0) {
        const layer = root.querySelector(".oky-flow-tourcount");
        if (layer) {
          layer.innerHTML = tourCountNumber(n);
        }
        tourFlagTimer = setTimeout(() => relay(n - 1), TOUR_COUNT_MS);
        return;
      }
      state.tourCount = false;
      state.tourFlag = true;
      render();
      tourFlagTimer = setTimeout(() => {
        /* El cintillo se va y la home queda a la vista un par de
           segundos con el 5% en aqua. El confeti ya no sale aquí: se
           lo lleva el arranque del reloj, que es lo que celebra. */
        state.tourFlag = false;
        cancelPromoIdle();
        armPromoIdle(PROMO_AFTER_FLAG_MS);
        render();
      }, TOUR_FLAG_MS);
    };

    tourFlagTimer = setTimeout(() => relay(2), TOUR_COUNT_MS);
  }

  /* Gestos: los carruseles se pasan con el dedo, no solo con las
     flechas. Se escucha pointer —vale para dedo, lápiz y ratón— y el
     gesto acaba disparando el mismo botón que ya existía, así que no
     hay dos caminos que mantener.

     Un swipe termina en click sobre lo que haya debajo; ese click se
     traga en captura para que arrastrar sobre una card no la abra. */
  function bindSwipe(el, onSwipe) {
    if (!el) return;
    let id = null;
    let x0 = 0;
    let y0 = 0;
    let swipedAt = 0;

    /* El click que el navegador manda después de un arrastre se traga
       durante un instante, para que pasar de card no abra la card de
       debajo. Por ventana de tiempo y no con un listener de un solo uso:
       si el gesto no acaba en click —un arrastre largo no siempre lo
       produce— el de un solo uso se quedaría armado y se comería el
       siguiente toque de verdad. */
    el.addEventListener(
      "click",
      (event) => {
        if (Date.now() - swipedAt > 350) return;
        event.preventDefault();
        event.stopPropagation();
      },
      true,
    );

    el.addEventListener(
      "pointerdown",
      (event) => {
        id = event.pointerId;
        x0 = event.clientX;
        y0 = event.clientY;
      },
      { passive: true },
    );

    const end = (event) => {
      if (id !== event.pointerId) return;
      id = null;
      const dx = event.clientX - x0;
      const dy = event.clientY - y0;
      /* 40px de recorrido y claramente más horizontal que vertical:
         así un scroll de la pantalla no cuenta como pase. */
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      /* El pase va primero y la ventana se abre después: las flechas
         viven dentro del propio carrusel, así que al revés el filtro se
         comería el click que dispara el gesto. */
      onSwipe(dx < 0 ? 1 : -1);
      swipedAt = Date.now();
    };

    el.addEventListener("pointerup", end, { passive: true });
    el.addEventListener(
      "pointercancel",
      () => {
        id = null;
      },
      { passive: true },
    );
  }

  function bindSwipes() {
    const tap = (action) => {
      const button = root.querySelector(`[data-action="${action}"]`);
      if (button) button.click();
    };

    /* Vale del wallet y detalle de la orden. */
    bindSwipe(root.querySelector(".oky-flow-card-carousel"), (dir) =>
      tap(dir > 0 ? "voucher-next" : "voucher-prev"),
    );

    /* Marcas del checkout. */
    bindSwipe(root.querySelector(".checkout-brand-carrousel-shell"), (dir) =>
      tap(dir > 0 ? "carousel-next" : "carousel-prev"),
    );

    /* Diseños de la tarjeta: aquí no hay flechas, así que el gesto va
       directo al slide vecino, que es el mismo control que los dots. */
    bindSwipe(root.querySelector(".oky-flow-design-window"), (dir) => {
      const next = wrap(state.cardDesignIndex + dir, CARD_DESIGNS.length);
      const slide = root.querySelector(`[data-action="pick-design"][data-index="${next}"]`);
      if (slide) slide.click();
    });
  }

  /* Transición de scroll del Discovery Header: al bajar se va el header
     de wallet/logo/carrito y quedan folder colapsado y buscador; al
     volver arriba se despliega otra vez. Solo se reemplaza ese nodo, no
     se re-renderiza la pantalla.

     Antes se compensaba el scrollTop con la diferencia de alto para que
     el contenido no saltara, y con 100px de diferencia eso se volvió un
     bucle: colapsar en y=97 dejaba el scroll en -3 → 0, que es la
     condición de desplegar, que volvía a poner el scroll en 100, que
     vuelve a colapsar. El header se quedaba trabado en su versión corta
     y no volvía nunca. Ahora no se toca el scroll —los umbrales quedan
     estables, sin realimentación— y el salto se resuelve como toca:
     animando el alto del header. */
  /* Filtrando se abren todas las secciones: lo que se busca es ver los
     resultados, no contarlos. Al quitar el filtro vuelve a estar
     abierto lo que lo estaba antes. */
  function setWalletFilter(next) {
    /* Servicios no filtra, ordena: su hoja manda "@fecha" o "@id". */
    if (next.startsWith("@")) {
      state.serviceOrder = next.slice(1);
      state.sheet = null;
      return render();
    }
    const was = state.walletFilter;
    if (next && !was) state.openBeforeFilter = state.openGroups;
    state.walletFilter = next;
    /* Con filtro puesto se abre TODO lo que tiene resultados y nada
       más. Antes se abría solo la primera sección con aciertos y el
       resto quedaba plegado: el filtro prometía "Comida 3", se
       desplegaba Comprados con 2 y el tercero se quedaba dormido
       dentro de Compartidos. Parecía que el filtro no filtraba bien
       cuando lo que fallaba era lo que se enseñaba. Desplegar una
       sección vacía sí sobra, así que esas siguen plegadas. */
    state.openGroups = next
      ? WALLET_GROUPS.filter((g) => walletGroupDeck(state, state.walletTab, g.key).length).map((g) => g.key)
      : state.openBeforeFilter || state.openGroups;
    if (!next) state.openBeforeFilter = null;
    state.sheet = null;
    return render();
  }

  /* Quita la pared de banderas sin repintar (un render la haría caer
     otra vez) y suelta el player de Lottie si lo hay. */
  function dropFlagWall() {
    if (flagAnimation) {
      flagAnimation.destroy();
      flagAnimation = null;
    }
    const wall = root.querySelector(".oky-flow-flagrise");
    if (wall) wall.remove();
  }

  function goCountry(country) {
    /* La pared de banderas es de la primera vez que se enseña USA. Se
       miraba tourSeen, que solo se marca al terminar el recorrido, así
       que quien no lo hacía volvía a ver las banderas cada vez que
       tocaba la pestaña. Clarita no depende de esto: vive en guideOn y
       sigue ahí al ir y volver. */
    const firstUsa = country === "usa" && !state.usaSeen;
    if (country === "usa") state.usaSeen = true;
    /* Cada cambio de marketplace se celebra con la lluvia de su
       bandera, no solo la primera visita a USA. Tocar la pestaña del
       país en el que ya se está no cambia nada y no llueve. */
    const switching = country !== state.country || firstUsa;
    state.country = country;
    markCountryInUrl(country);
    if (switching) state.flagIntro = country === "usa" ? "US" : "GT";
    /* Sin presentación no hay quien ponga el reloj en marcha, así que
       lo hace la visita: quien pasó por USA antes de los 7 segundos y
       se fue, al volver sigue teniendo su promo. */
    if (country === "usa") armPromoIdle();
    go(country === "usa" ? "home" : "homegua", {}, { market: false });
    if (switching && !firstUsa) {
      /* Sin recorrido detrás: la lluvia pasa y se quita sola. Se apaga
         por DOM, no con un render, que la haría caer otra vez. */
      clearTimeout(introTimer);
      introTimer = setTimeout(() => {
        state.flagIntro = null;
        dropFlagWall();
      }, FLAG_WALL_MS);
    }
    if (firstUsa && TEST_FEATURES.usaTour) {
      /* Sin Clarita: el recorrido entra solo cuando la pared de
         banderas termina (F00-FT-04 → F00-FT-06). El reloj espera al
         final del recorrido. */
      clearTimeout(introTimer);
      cancelPromoIdle();
      introTimer = setTimeout(() => {
        state.flagIntro = null;
        dropFlagWall();
        if (state.screen !== "home" || state.country !== "usa" || state.tourSeen) return render();
        state.tourDeck = "home";
        state.tourStep = 0;
        render();
        placeTour();
      }, FLAG_WALL_MS);
    } else if (firstUsa) {
      clearTimeout(introTimer);
      /* El recorrido entra en cuanto la pared cruza, sin esperar a las
         rezagadas. Va por DOM y no por render: una pasada de render
         reconstruiría la capa de banderas y la haría arrancar otra vez
         —la segunda pared que salía detrás del primer punto—. El
         estado ya dice que la intro terminó, así que cualquier render
         posterior se lleva las banderas por delante; las que siguen en
         el aire terminan su viaje detrás del recorrido y se quitan
         solas al final. */
      introTimer = setTimeout(() => {
        state.flagIntro = null;
        state.guideOn = TEST_FEATURES.usaGuide;
        state.guideAsk = TEST_FEATURES.usaGuide;
        /* Clarita ya está ofreciendo el recorrido. Si nadie la toca, a
           los 7 segundos el reloj arranca solo: antes se quedaba en
           Super Deals para siempre, porque el único que lo ponía en
           marcha era el final del recorrido. Tocarla lo cancela. */
        armPromoIdle();
        const frame = root.querySelector(".oky-flow-frame");
        if (!frame) return render();
        /* Se inserta escondida y se destapa al cuadro siguiente: sin
           ese paso no hay dos valores que interpolar y entraría de
           golpe. */
        state.guideAway = true;
        frame.insertAdjacentHTML("beforeend", homeGuide(state));
        state.guideAway = false;
        const guide = root.querySelector(".oky-flow-guide");
        if (guide) setTimeout(() => guide.classList.remove("is-away"), 24);
        introTimer = setTimeout(() => dropFlagWall(), V3_ROUTE ? FLAG_WALL_MS - 1035 : 1170);
      }, 1035);
    }
  }

  /* En un teléfono bajo el resumen del checkout se queda debajo del
     pliegue y "Comprar" hay que ir a buscarlo. Si no cabe, el resumen
     se ancla al fondo y deja solo el TOTAL y el botón: el desglose se
     puede leer scrolleando, pero pagar tiene que estar siempre a un
     toque.

     Se mide una vez por dibujo y no se vuelve a mirar: plegar las
     líneas achica el contenido, así que volver a medir diría que ya
     cabe y se pondría a parpadear entre los dos estados. */
  function bindCheckoutDock(scroll) {
    const box = root.querySelector(".oky-flow-checkoutdock");
    if (!box || !scroll) return;

    const frame = root.querySelector(".oky-flow-frame");
    if (!frame) return;

    /* El botón de verdad, el que vive dentro del resumen. */
    const real = scroll.querySelector(".summary-cta-row .summary-btn");
    if (!real) return;

    const put = () => {
      /* Las barras se pisan entre ellas —el ahorro y el cashback ocupan
         la misma franja—, así que sumar altos contaría de más: el borde
         útil es donde empieza la de más arriba. */
      const bars = [...frame.querySelectorAll(".oky-flow-navbar, .oky-flow-savingbar")];
      const limit = Math.min(
        frame.getBoundingClientRect().bottom,
        ...bars.map((b) => b.getBoundingClientRect().top),
      );
      /* Con doce píxeles de margen: rozar la barra de abajo por cuatro
         no se ve, y sacar un cintillo por eso sería cobrar caro un
         problema que no existe. */
      const fuera = real.getBoundingClientRect().bottom > limit + 12;
      box.classList.toggle("is-on", fuera);
      /* El cintillo se apoya justo donde empieza la barra de más arriba:
         con el alto fijo de la barra quedaba un hueco cuando la de
         ahorro es más baja, y por ahí asomaba el resumen de verdad con
         su TOTAL y su "Comprar" repetidos. */
      box.style.bottom = `${Math.round(frame.getBoundingClientRect().bottom - limit)}px`;
      /* Con el cintillo puesto, el final del contenido tiene que poder
         subir por encima de él. */
      scroll.style.paddingBottom = fuera
        ? `calc(var(--oky-nav-h) + ${Math.round(box.getBoundingClientRect().height)}px)`
        : "";
    };

    put();
    /* Las imágenes de las cards llegan tarde y cambian el alto, y al
       scrollear el botón de verdad entra y sale de la pantalla: el
       cintillo se enciende y se apaga con él. */
    setTimeout(put, 60);
    setTimeout(put, 300);
    setTimeout(put, 900);
    scroll.addEventListener("scroll", put, { passive: true });

    /* Y en un teléfono el lienzo se ajusta al alto de la pantalla
       después de dibujar: midiendo solo al principio se medía contra
       los 800px de diseño, salía que cabía, y el cintillo solo aparecía
       al scrollear. El observador lo vuelve a medir en cuanto el marco
       cambia de tamaño; se va con el nodo en el siguiente dibujo. */
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(put).observe(frame);
  }

  /* En pantallas cortas la ficha del vale no cabe entera y Clarita se
     quedaba debajo del pliegue, medio tapada por la navbar. Aquí sube
     lo justo para seguir viéndose en la esquina; nunca baja de donde
     vive, así que en pantallas altas no se mueve nada. */
  function bindClaritaInView(scroll) {
    if (!TEST_FEATURES.cardClarita) return;
    const clarita = root.querySelector(".prime-card-clarita");
    if (!clarita || !scroll) return;

    const frame = root.querySelector(".oky-flow-frame");
    /* De dónde salió, para devolverla cuando su sitio vuelva a verse. */
    const home = clarita.parentElement;

    /* Mover el nodo de padre reinicia sus animaciones, así que se hace
       solo cuando de verdad cambia de sitio: colgándola y descolgándola
       en cada medida —y se mide en cada scroll— volvía a entrar una y
       otra vez, que es el parpadeo que se veía. */
    const hang = (pinned, bottom) => {
      if (pinned) {
        if (clarita.parentElement !== frame) {
          frame.appendChild(clarita);
          clarita.classList.add("is-pinned");
        }
        if (clarita.style.bottom !== bottom) clarita.style.bottom = bottom;
        return;
      }
      if (clarita.parentElement !== home) {
        home.appendChild(clarita);
        clarita.classList.remove("is-pinned");
        clarita.style.bottom = "";
      }
    };

    const place = () => {
      const box = frame.getBoundingClientRect();
      /* En un teléfono el lienzo va escalado, así que lo medido y lo
         que se escribe en píxeles no son la misma unidad. */
      const zoom = box.height / frame.offsetHeight || 1;
      const tall = clarita.offsetHeight * zoom;

      /* El tope no es solo la navbar: en el acuse de compra encima van
         el botón de wallet y la píldora del saldo, y contra la navbar
         Clarita se les metía debajo. Manda la barra de más arriba. */
      const bars = [...root.querySelectorAll(".oky-flow-navbar, .oky-flow-cta-bar, .oky-flow-savingbar")];
      const limit =
        (bars.length
          ? Math.min(...bars.map((b) => b.getBoundingClientRect().top))
          : scroll.getBoundingClientRect().bottom) - 10;

      /* Dónde caería si estuviera en su sitio. Se pregunta al hueco de
         la card y no a ella: el hueco sigue ahí aunque esté colgada, y
         así no hace falta devolverla para medir —devolverla y volver a
         colgarla en cada scroll es lo que la hacía parpadear—. */
      const wouldBottom = home.getBoundingClientRect().top + tall;

      /* No cabe donde vive. Subirla a empujones dentro de la card solo
         servía mientras la card se viera: en un teléfono de verdad la
         parte de abajo se queda bajo el pliegue y no hay empujón que
         alcance. Así que se cuelga del teléfono, justo encima de las
         barras, y vuelve a su sitio en cuanto su sitio se ve. */
      if (wouldBottom <= limit) hang(false);
      else hang(true, `${Math.round((box.bottom - limit) / zoom)}px`);
    };

    /* Se repasa varias veces: el arte de la card llega por imagen y
       cada una que entra mueve el alto, así que medir una sola vez
       daba una posición que dejaba de valer al instante siguiente. */
    place();
    [60, 300, 800, 1600].forEach((ms) => setTimeout(place, ms));
    root.querySelectorAll(".card-organism img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", place, { once: true });
    });
    scroll.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place, { passive: true });

    /* Las barras de abajo también crecen tarde: la píldora del saldo del
       acuse de compra trae su moneda por imagen y, al entrar, la barra
       sube y se come el sitio que Clarita creía tener. Se vuelve a medir
       en cuanto cambian de alto; el observador se va con los nodos en el
       siguiente dibujo. */
    if (typeof ResizeObserver !== "undefined") {
      const watch = new ResizeObserver(place);
      root
        .querySelectorAll(
          ".oky-flow-navbar, .oky-flow-cta-bar, .oky-flow-savingbar, .oky-flow-section, .card-organism",
        )
        .forEach((box) => watch.observe(box));
    }
  }

  function bindHeaderScroll(scroll) {
    /* Las dos homes llevan el mismo Discovery Header, así que las dos
       colapsan al bajar y las dos esconden la pista de scroll. */
    if (state.screen !== "home" && state.screen !== "homegua") return;

    scroll.addEventListener(
      "scroll",
      () => {
        const y = scroll.scrollTop;

        /* La pista de scroll cumplió su trabajo en cuanto la persona
           se mueve; no hay razón para seguir insistiendo. */
        const hint = root.querySelector(".oky-flow-scroll-hint");
        if (hint) hint.classList.toggle("is-hidden", y > 24);

        /* Y en el mismo umbral entra la pastilla del saldo: lo que se
           va —la pista de scroll, y con ella Clarita— deja el sitio a
           lo que se queda. Arriba el saldo ya se ve grande dentro del
           contenido; en cuanto ese se va hacia arriba, la pieza chica
           lo recoge. */
        const dock = root.querySelector(".oky-flow-cashdock");
        if (dock) dock.classList.toggle("is-hidden", y <= 24);

        /* Clarita vive arriba: bajando se va y al volver se asoma
           preguntando otra vez. Esconderse es estado y no solo una
           clase, porque cualquier repintado la devolvía a la vista
           aunque siguieras abajo. Bajando basta con la clase, que es
           la que lo anima; subiendo se rehace si volvió sin globo.
           Se va al primer empujón —no a los 24px como la pista—:
           quedarse un momento con la home ya en movimiento la hacía
           parecer pegada a la pantalla. */
        const away = y > 4;
        if (state.guideOn && away !== state.guideAway) {
          state.guideAway = away;
          if (!away) state.guideAsk = true;
          const guide = root.querySelector(".oky-flow-guide:not(.oky-flow-help)");
          if (guide) {
            /* Vuelve el globo antes de destaparla, y sin rehacer al
               personaje: reemplazar el nodo entero mataría la
               transición de vuelta. */
            if (!away && !guide.querySelector(".oky-flow-guide-bubble")) {
              guide.insertAdjacentHTML("afterbegin", guideBubble());
            }
            guide.classList.toggle("is-away", away);
          }
        }

        const next = state.headerCollapsed ? y > 40 : y > 96;
        if (next === state.headerCollapsed) return;

        const host = scroll.querySelector(".discovery-header-organism");
        if (!host) return;

        const before = host.offsetHeight;
        /* Colapsado se va al State 3: fuera wallet, logo y carrito, y
           quedan solo el folder minimizado y el buscador compacto. Eso
           devuelve ~100px de alto al contenido mientras se scrollea. */
        host.insertAdjacentHTML("beforebegin", homeHeader(state, next ? "State 3" : "State 1"));
        host.remove();
        const fresh = scroll.querySelector(".discovery-header-organism");
        state.headerCollapsed = next;

        /* El cambio de alto se anima en vez de darse de golpe: se parte
           del alto viejo y se deja correr la transición hasta el nuevo.
           Al desplegar, además, el header entra desvanecido desde
           arriba, que es de donde vuelve. */
        const after = fresh.offsetHeight;
        if (after !== before) {
          fresh.classList.add("is-swapping");
          fresh.style.height = before + "px";
          /* Forzar reflow para que el navegador tenga dos valores que
             interpolar y no colapse las dos asignaciones en una. */
          void fresh.offsetHeight;
          fresh.style.height = after + "px";
          const settle = (event) => {
            if (event && event.target !== fresh) return;
            fresh.classList.remove("is-swapping");
            fresh.style.height = "";
            fresh.removeEventListener("transitionend", settle);
          };
          fresh.addEventListener("transitionend", settle);
          /* Si la transición no llega a dispararse (prefers-reduced-motion,
             pestaña en segundo plano) el header no puede quedarse con un
             alto fijo encima. */
          setTimeout(settle, 400);
        }
        /* Despegado del top, el buscador ya no tiene detrás el
           degradado del home y necesita su propio fondo. */
        root.querySelector(".oky-flow-frame").classList.toggle("is-header-collapsed", next);
      },
      { passive: true },
    );
  }

  /* La caja de cantidad se recoge sola. Se cierra por el DOM y no por
     render para que la animación de cierre llegue a verse: un render
     cambiaría el nodo de golpe y la caja desaparecería sin encogerse. */
  const QTY_OPEN_MS = 2600;
  const QTY_CLOSE_MS = 200;
  let qtyTimer = null;

  function armQtyClose() {
    clearTimeout(qtyTimer);
    qtyTimer = setTimeout(() => {
      const box = root.querySelector(".oky-flow-cart-qty.is-open");
      if (!box) {
        state.qtyOpen = null;
        return render();
      }
      box.classList.add("is-closing");
      qtyTimer = setTimeout(() => {
        state.qtyOpen = null;
        render();
      }, QTY_CLOSE_MS);
    }, QTY_OPEN_MS);
  }

  /* Abrir un vale lo da por visto a él solo. Antes se guardaba la
     marca, así que comprar un segundo Nike llegaba ya visto —sin punto
     y sin contar— por haber abierto el primero. */
  function seeVoucher(key, unit = 0) {
    const id = unitId(key, unit);
    if (!state.seenVouchers.includes(id)) state.seenVouchers.push(id);
  }

  /* Archivar saca el vale del wallet y devuelve a la lista, que es
     donde se ve el resultado. No hace falta avisar al pie: la hoja de
     confirmación ya explicó a dónde va el vale, y de vuelta en el
     wallet se ve que ya no está. Para recuperarlo está el filtro de
     archivados, con su "Desarchivar". */
  /* Abre un ítem del Historial: el vale tal como está en Mis compras
     (mismo interruptor, mismo compartir) o, si falló y no llegó a Mis
     compras, con su sello de compra fallida. Con photo, además, lanza
     «Mándale foto» sobre el vale abierto. */
  function histOpenItem(ref, { photo = false } = {}) {
    const found = histFind(state, ref);
    if (!found) return;
    const { order, p } = found;
    state.sheet = null;
    state.claritaMuted = false;
    const owned = state.purchases.find((x) => x.id === p.id);
    if (!owned) return go("voucher", { id: p.id, hist: order.num });
    const key = p.productKey;
    const unit = unitOfPurchase(state, owned);
    seeVoucher(key, unit);
    const deck = V3_ROUTE ? (p.forSelf ? "v3mio" : "v3comp") : sectionOfVoucher(key);
    go("voucher", { key, unit, deck });
    if (photo && isAppleCard(key)) return openGiftSheet(unitId(key, unit));
    if (photo) {
      const shot = root.querySelector('[data-action="send-photo"]');
      if (shot) setTimeout(() => shot.click(), 300);
    }
  }

  /* El país de un ítem del Historial: decide en qué carrito cabe. */
  function histMarketOf(p) {
    return (PRODUCTS[p.productKey] || {}).country === "gua" ? "gua" : "usa";
  }

  /* «Agregar al carrito»: lo mismo, con el mismo monto, y abre el
     carrito. La comida y la recarga se arman en su PDP, así que van ahí.
     El carrito ya es de este país (lo revisa hist-act antes). */
  function histAddToCart(p) {
    const product = PRODUCTS[p.productKey];
    if (!product) return;
    if (product.food || p.productKey === "tigo") return histRebuy(p);
    const amount = p.amount;
    const tier = getTier(amount, product, state.promoLive);
    state.amounts[product.key] = product.quetzal ? p.quetzales : amount;
    state.cart = state.cart
      .filter((item) => item.productKey !== product.key)
      .concat({
        productKey: product.key,
        amount,
        cashback: amount * tier.rate,
        ...(p.quetzales != null ? { quetzales: p.quetzales } : {}),
      });
    state.beacon = "cart";
    state.cartOpen = true;
    return render({ keepScroll: true });
  }

  /* «Volver a comprar»: el PDP de lo mismo, con el mismo monto. */
  function histRebuy(p) {
    const product = PRODUCTS[p.productKey] || {};
    if (product.food) return go("foodpdp", { product: p.productKey });
    if (p.productKey === "tigo") {
      if (state.amounts.tigo == null) state.amounts.tigo = TIGO_DEFAULT_AMOUNT;
      return go("tigopdp");
    }
    if (product.quetzal) {
      state.amounts[p.productKey] = p.quetzales != null ? p.quetzales : GUA_VALE_DEFAULT;
      return go("guapdp", { product: p.productKey });
    }
    state.amounts[p.productKey] = p.amount;
    return go("pdp", { product: p.productKey });
  }

  function archiveVoucher(id) {
    if (!state.archivedVouchers.includes(id)) state.archivedVouchers.push(id);

    /* Marcado desde el Historial, la pantalla se queda donde estaba: la
       pastilla del ítem pasa a «Usada» ahí mismo. */
    if (state.screen === "historial") return render({ keepScroll: true });

    /* Archivando desde el detalle de la compra recién pagada, la
       pantalla se queda con el siguiente vale de esa orden: guardar uno
       no cierra la revisión de los demás. Cuando ya no queda ninguno
       sin archivar, no hay orden que enseñar y se sale al wallet, que
       es donde acabaron. */
    if (state.screen === "voucher" && state.params.id) {
      const left = state.lastOrder.filter((p) => {
        const purchase = state.purchases.find((x) => x.id === p.id);
        return purchase && !state.archivedVouchers.includes(unitId(p.productKey, unitOfPurchase(state, purchase)));
      });
      if (left.length) return go("voucher", { id: left[0].id }, { push: false });
    }

    /* Y el wallet abre donde acaba de caer: su pestaña, con Guardados
       desplegado. La hoja prometió que se podría volver a ver; esto lo
       enseña en vez de contarlo. */
    state.walletTab = walletTabOfSection(state, sectionOfVoucher(String(id).split("#")[0]));
    state.walletFilter = "";
    state.openBeforeFilter = null;
    state.openGroups = ["archivados"];
    state.history = [{ screen: homeOfCountry(), params: {} }];
    return go("wallet", {}, { push: false });
  }

  /* Pantallas de después de pagar. Salir de ellas cierra la compra: la
     flecha de atrás vuelve al home y no al recibo, que ya se vio y al
     que nadie quiere volver. */
  const POST_PURCHASE = ["success", "cashwin", "purchases"];

  /* ── Mandale foto ──────────────────────────────────────
     Imita la captura de pantalla del teléfono (iOS 27 o Android, según
     el dispositivo): destello, la pantalla se encoge a la esquina como
     miniatura y, al tocarla, una hoja para compartir con el mensaje ya
     escrito —en tono de chisme de barrio, humo sano— y el enlace al
     vale. La captura es un clon de la pantalla, no una imagen.
     En el teléfono (iOS Safari, Android Chrome) la miniatura abre la hoja
     nativa del sistema con el PNG y el mensaje: el PNG se arma apenas se
     toma la captura, porque navigator.share solo funciona dentro del toque
     y cualquier espera antes de llamarlo lo invalida. En compu, o si algo
     falla, se abre la hoja HTML de abajo. */
  const SHOT_TEASERS = [
    (n, b, l) => `¿Qué onda, ${n}? 👀 No te voy a decir quién, pero en la colonia se anda diciendo que alguien te dejó algo en ${b} y que si no lo abrís hoy…\n\n👉 ${l}`,
    (n, b, l) => `${n}, ¡púchica! 😱 La vecina de la tienda me contó algo de vos y ${b} que no te vas a creer. Resulta que…\n\n👉 ${l}`,
    (n, b, l) => `No es por chismear, ${n}, pero… 🤫 alguien te tiene una sorpresa en ${b} y ya todo el barrio sabe menos vos. Mirá esto antes de que…\n\n👉 ${l}`,
    (n, b, l) => `${n}, ¿ya te contaron? 👀 Dicen que hoy te toca ${b} y que el que manda la foto es…\n\n👉 ${l}`,
  ];

  function shotRecipientName() {
    if (APPLE_ROUTE) return state.recipient && state.recipient !== USA_RECIPIENT.name ? state.recipient : APPLE_RECIPIENT.name;
    const full = state.recipient && state.recipient !== "Para mí" ? state.recipient : GUA_RECIPIENT.name;
    return full.split(" ")[0];
  }

  /* El enlace es universal: con la app instalada abre el vale; sin ella,
     la landing de quien recibe (la de la matriz de MARS). */
  function shotLink(id) {
    /* Código corto y estable por vale, como el de un enlace real. */
    let h = 0;
    for (const ch of String(id || "vale")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const code = h.toString(36).toUpperCase().padStart(6, "0").slice(-6);
    return `https://okyapp.com/v/${code}?ref=foto`;
  }

  function takeVoucherShot({ brand, id, invoice = 0 }) {
    const frame = root.querySelector(".oky-flow-frame");
    if (!frame || frame.querySelector(".oky-shot")) return;
    const android = /Android/i.test(navigator.userAgent);
    const scroll = frame.querySelector(".oky-flow-scroll");
    const scrollTop = scroll ? scroll.scrollTop : 0;

    /* El mensaje se arma igual para la hoja nativa y la HTML. */
    let turn = Math.floor(Math.random() * SHOT_TEASERS.length);
    const name = shotRecipientName();
    /* El recibo no lleva chisme: un mensaje claro con su enlace. */
    const link = invoice ? `https://okyapp.com/recibo/${invoice}` : shotLink(id);
    const compose = () =>
      invoice
        ? `Te comparto el recibo de mi orden #${invoice} en OKY 🧾\n\n👉 ${link}`
        : APPLE_ROUTE
          ? `¡Hola, ${name}! 🎁 Te envié una gift card de ${brand || "OKY"}. Ábrela aquí:\n\n👉 ${link}`
          : SHOT_TEASERS[turn % SHOT_TEASERS.length](name, brand || "OKY", link);

    /* Hoja nativa: solo con pantalla táctil y Web Share con archivos. */
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    const native = coarse && typeof navigator.share === "function" && typeof navigator.canShare === "function";
    let png = null;
    if (native) {
      shotPng(frame)
        .then((file) => {
          if (file && navigator.canShare({ files: [file] })) png = file;
        })
        .catch(() => {});
    }

    /* La captura: un clon inerte de lo que se ve. */
    const snapshot = () => {
      const copy = frame.cloneNode(true);
      copy.querySelectorAll(".oky-shot").forEach((n) => n.remove());
      copy.querySelectorAll("[data-action]").forEach((n) => n.removeAttribute("data-action"));
      copy.classList.add("oky-shot-copy");
      copy.setAttribute("aria-hidden", "true");
      return copy;
    };
    const keepScroll = (copy) => {
      const sc = copy.querySelector(".oky-flow-scroll");
      if (sc) sc.scrollTop = scrollTop;
    };

    const shot = document.createElement("div");
    shot.className = `oky-shot is-${android ? "android" : "ios"}`;
    shot.innerHTML = `
      <div class="oky-shot-flash"></div>
      <button class="oky-shot-thumb is-full" type="button" aria-label="Captura de pantalla. Tocá para compartir"></button>
      ${
        android
          ? `<div class="oky-shot-chips" role="toolbar" aria-label="Captura de pantalla">
              <button type="button" data-shot="share"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Compartir</button>
              <button type="button" disabled><i class="fa-solid fa-pen" aria-hidden="true"></i>Editar</button>
              <button type="button" disabled><i class="fa-solid fa-arrows-up-down" aria-hidden="true"></i>Capturar más</button>
            </div>`
          : ""
      }
    `;
    const thumb = shot.querySelector(".oky-shot-thumb");
    const copy = snapshot();
    thumb.appendChild(copy);
    frame.appendChild(shot);
    keepScroll(copy);

    /* Destello y, enseguida, la pantalla se encoge a la esquina. */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        shot.classList.add("is-flashing");
        setTimeout(() => thumb.classList.remove("is-full"), 260);
        setTimeout(() => shot.classList.add("is-ready"), 620);
      }),
    );

    let idle = setTimeout(() => close(), 7000);
    const close = () => {
      clearTimeout(idle);
      shot.classList.add("is-leaving");
      setTimeout(() => shot.remove(), 220);
    };

    const openSheet = () => {
      clearTimeout(idle);
      if (shot.querySelector(".oky-shot-sheet")) return;
      shot.classList.add("is-sharing");
      const sheet = document.createElement("div");
      sheet.className = "oky-shot-sheet";
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-label", "Compartir captura");
      sheet.innerHTML = `
        <div class="oky-shot-sheet-head">
          <div class="oky-shot-sheet-thumb"></div>
          <div class="oky-shot-sheet-meta">
            <strong>Captura de pantalla</strong>
            <span>${invoice ? `Recibo de la orden #${invoice} + enlace` : `Foto del vale${brand ? ` de ${brand}` : ""} + mensaje`}</span>
          </div>
          <button class="oky-shot-sheet-close" type="button" aria-label="Cerrar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <label class="oky-shot-sheet-label" for="oky-shot-msg">${invoice ? "Mensaje" : `Mensaje para ${name}`}</label>
        <textarea id="oky-shot-msg" class="oky-shot-sheet-msg" rows="5"></textarea>
        ${invoice ? "" : `<button class="oky-shot-reroll" type="button"><i class="fa-solid fa-shuffle" aria-hidden="true"></i>Otro chisme</button>`}
        <div class="oky-shot-apps">
          ${[
            ["wa", "WhatsApp", "fa-brands fa-whatsapp"],
            ["sms", "Mensajes", "fa-solid fa-comment-sms"],
            ["tg", "Telegram", "fa-brands fa-telegram"],
            ["fb", "Messenger", "fa-brands fa-facebook-messenger"],
            ["mail", "Correo", "fa-solid fa-envelope"],
            ["copy", "Copiar", "fa-regular fa-copy"],
            ["more", "Más", "fa-solid fa-ellipsis"],
          ]
            .map(
              ([k, label, icon]) => `
            <button class="oky-shot-app is-${k}" type="button" data-shot-app="${k}">
              <span class="oky-shot-app-icon"><i class="${icon}" aria-hidden="true"></i></span>
              <span class="oky-shot-app-label">${label}</span>
            </button>`,
            )
            .join("")}
        </div>
        <button class="oky-shot-cancel" type="button">Cancelar</button>
      `;
      const mini = snapshot();
      const box = sheet.querySelector(".oky-shot-sheet-thumb");
      box.appendChild(mini);
      /* La miniatura es la pantalla entera reducida a lo ancho del cuadro. */
      const fw = frame.offsetWidth || 360;
      const fh = frame.offsetHeight || 780;
      Object.assign(mini.style, {
        width: `${fw}px`,
        height: `${fh}px`,
        transform: `scale(${56 / fw})`,
      });
      box.style.height = `${Math.round((fh * 56) / fw)}px`;
      shot.appendChild(sheet);
      keepScroll(mini);
      const msg = sheet.querySelector(".oky-shot-sheet-msg");
      msg.value = compose();
      requestAnimationFrame(() => sheet.classList.add("is-open"));

      const reroll = sheet.querySelector(".oky-shot-reroll");
      if (reroll)
        reroll.addEventListener("click", () => {
          turn += 1;
          msg.value = compose();
        });
      sheet.querySelector(".oky-shot-sheet-close").addEventListener("click", close);
      sheet.querySelector(".oky-shot-cancel").addEventListener("click", close);

      const say = (button, text) => {
        const label = button.querySelector(".oky-shot-app-label");
        const before = label.textContent;
        label.textContent = text;
        setTimeout(() => (label.textContent = before), 1500);
      };
      const open = (url) => window.open(url, "_blank", "noopener");

      sheet.querySelectorAll("[data-shot-app]").forEach((button) =>
        button.addEventListener("click", async () => {
          const text = msg.value;
          const enc = encodeURIComponent(text);
          const app = button.dataset.shotApp;
          if (app === "wa") return open(`https://wa.me/?text=${enc}`);
          if (app === "sms") return open(`sms:?&body=${enc}`);
          if (app === "tg")
            return open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text.replace(link, "").trim())}`);
          if (app === "fb") return open(`fb-messenger://share/?link=${encodeURIComponent(link)}`);
          if (app === "mail")
            return open(
              `mailto:?subject=${encodeURIComponent(invoice ? `Recibo OKY · Orden #${invoice}` : `${name}, tenés que ver esto 👀`)}&body=${enc}`,
            );
          if (app === "copy") {
            try {
              await navigator.clipboard.writeText(text);
              say(button, "Copiado");
            } catch (error) {
              say(button, "No se pudo");
            }
            return;
          }
          /* "Más": la hoja del sistema, con la imagen si el navegador
             deja armarla; si no, solo el texto. */
          /* Sin esperas antes de share(): si el PNG no está listo, va
             solo el texto. */
          const payload = { text };
          if (png) payload.files = [png];
          if (navigator.share) {
            navigator.share(payload).catch(() => {});
          } else {
            open(`https://wa.me/?text=${enc}`);
          }
        }),
      );
    };

    /* Teléfono: hoja nativa con la foto. WhatsApp en iOS a veces suelta
       el texto cuando va con imagen, así que el mensaje también queda
       copiado para pegarlo en el chat. */
    const shareNative = () => {
      if (!png) return openSheet();
      clearTimeout(idle);
      shot.classList.add("is-sharing");
      const text = compose();
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      navigator
        .share({ files: [png], text })
        .then(close)
        .catch((error) => (error && error.name === "AbortError" ? close() : openSheet()));
    };
    const onShare = native ? shareNative : openSheet;

    thumb.addEventListener("click", onShare);
    const chip = shot.querySelector('[data-shot="share"]');
    if (chip) chip.addEventListener("click", onShare);
  }

  /* PNG de la pantalla para la hoja nativa. html2canvas se carga solo la
     primera vez que hace falta. */
  let html2canvasReady = null;
  async function shotPng(frame) {
    if (!html2canvasReady) {
      html2canvasReady = new Promise((resolve, reject) => {
        if (window.html2canvas) return resolve(window.html2canvas);
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
        script.onload = () => resolve(window.html2canvas);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    const h2c = await html2canvasReady;
    const target = frame.querySelector(".oky-flow-scroll") || frame;
    const canvas = await h2c(target, { backgroundColor: "#ffffff", scale: 2, useCORS: true, logging: false });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return blob ? new File([blob], ["oky-vale", "png"].join("."), { type: "image/png" }) : null;
  }

  function closeCashNotice(hint) {
    if (!state.cashNotice) return;
    state.cashNotice = false;
    /* Lo marcado en el aviso vale igual que marcarlo en el checkout: la
       casilla de la fila real llega marcada. */
    if (state.cashNoticePick && !state.okyCashEnabled) {
      state.okyCashEnabled = true;
      state.okyCashApplied = cashCap(state);
      dropUnusedPromo(state);
    }
    state.cashNoticePick = false;
    render({ keepScroll: true });
    if (!hint) return;
    const row = root.querySelector(".oky-flow-payrow.is-cash");
    if (!row) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    /* Al mismo tiempo que el scroll y el destello, confeti que cae de
       arriba de la pantalla hasta la mitad. */
    if (!reduce) rainConfetti();
    row.classList.remove("is-hint");
    void row.offsetWidth;
    row.classList.add("is-hint");
    row.addEventListener("animationend", () => row.classList.remove("is-hint"), { once: true });
  }

  function leavePurchase(screen) {
    if (!POST_PURCHASE.includes(state.screen)) return go(screen);
    state.history = [{ screen: homeOfCountry(), params: {} }];
    return go(screen, {}, { push: false });
  }

  /* Portero de marketplace. Cualquier camino que acabe en la tienda
     del otro país —el botón Home, "Seguir comprando", el atrás que
     desanda hasta una home anterior— pasa por aquí: con el carrito
     lleno se pregunta antes, y vacío se cambia de país de verdad. Sin
     esto se podía acabar en la tienda de Guatemala con una gift card
     de USA dentro del carrito, que es un estado que no existe. */
  const HOME_COUNTRY = { home: "usa", homegua: "gua" };
  const homeOfCountry = () => (state.country === "gua" ? "homegua" : "home");

  /* Lo que decide si se cruza de mercado es el carrito, no la bandera
     que lleve marcada el estado: con una gift card de USA dentro, ir a
     la tienda de Guatemala es cruzar, punto. Así ninguna desincronía
     entre lo que se ve y lo que se cree que se está viendo abre la
     puerta de atrás. */
  function crossesMarket(screen) {
    const target = HOME_COUNTRY[screen];
    if (!target) return false;
    return state.cart.length ? orderCountry(state) !== target : target !== state.country;
  }

  function guardMarket(screen) {
    const target = HOME_COUNTRY[screen];
    if (!target) return false;
    if (state.cart.length && orderCountry(state) !== target) {
      state.countrySheet = { to: target };
      render();
      return true;
    }
    if (target !== state.country) {
      goCountry(target);
      return true;
    }
    return false;
  }

  /* Los pagos de servicios no se guardan en el carrito: al salir del
     checkout (y de sus pasos: métodos, contactos…) se borran, y se
     puede agregar cualquier otro producto desde cero. */
  const SVC_FUNNEL = ["checkout", "processing", "methods", "cashsolo", "carddesign", "contacts"];
  function dropSvcCart(screen) {
    if (SVC_FUNNEL.includes(screen) || !state.cart.some((item) => isSvcKey(item.productKey))) return;
    state.cart = state.cart.filter((item) => !isSvcKey(item.productKey));
    state.checkoutIndex = 0;
  }

  function go(screen, params = {}, { push = true, market = true } = {}) {
    dropSvcCart(screen);
    if (market && guardMarket(screen)) return;
    /* Al salir de EEGSA se recuerda dónde estaba, para volver ahí. */
    if (state.screen === "eegsa" && screen !== "eegsa") {
      state.svc.scrollMemo = {
        top: (root.querySelector(".oky-flow-scroll") || {}).scrollTop || 0,
        left: (root.querySelector(".reminder-carousel-viewport") || {}).scrollLeft || 0,
      };
    }
    if (push) state.history.push({ screen: state.screen, params: state.params });
    state.screen = screen;
    state.params = params;
    state.cartOpen = false;
    state.menuOpen = false;
    state.headerCollapsed = false;
    state.payDetail = null;
    /* Primera llegada al checkout con saldo sin usar: se avisa una vez. */
    if (screen === "checkout" && !state.cashNoticeSeen && state.okyCashBalance > 0 && !state.okyCashEnabled) {
      state.cashNoticeSeen = true;
      state.cashNotice = true;
    }
    render();
  }

  /* Al irse "Ganaste" la pastilla de la cabecera —que hizo de ranura—
     se queda en su sitio y con su ancho: pasa del oscuro de la ranura al
     aqua y luego aparecen la moneda y la cifra. El aviso dura un render. */
  function leaveCashWin() {
    /* Solo si se salta con un toque antes de que la pastilla se llene:
       al terminar sola ya está en aqua y con la cifra, y repetir el
       llenado la hacía parpadear. */
    state.pillArrive = Date.now() - winStartedAt < 7000;
    go("purchases", {}, { push: false });
    state.pillArrive = false;
  }

  /* La consulta va a la API de EEGSA y no es instantánea. */
  let svcLoadingTimer = 0;
  let dashTimer = 0;

  /* Pagar: «No cerrar app» y, a los 1.4 s, la poscompra. Con un pago de
     EEGSA en GT (solo /miscompras) la orden queda abierta la ventana del
     Double Dash y se cobra todo junto al cerrarse. */
  function startProcessing() {
    clearInterval(dashTimer);
    /* Siempre que se paga sale el Double Dash, aunque antes se haya
       abortado: por consistencia, cada pago se comporta igual. */
    const mode = dashModeOf(state);
    if (!mode) {
      state.dash = null;
      go("processing", {}, { push: false });
      setTimeout(completePurchase, 1400);
      return;
    }
    state.dash = {
      start: Date.now(),
      base: state.cart.length,
      baseTotal: cartTotal(state),
      mode,
      corrs: mode === "svc" ? dashBillCorrs(state) : [],
      closing: false,
    };
    go("processing", {}, { push: false });
    dashTimer = setInterval(() => {
      if (!state.dash || state.screen !== "processing") return clearInterval(dashTimer);
      if (state.dash.pausedAt) return;
      const left = dashWindow(state.dash) - (Date.now() - state.dash.start);
      if (left <= 0) return closeDash("timeout");
      const time = root.querySelector(".oky-dash-cta-time");
      if (time) time.textContent = dashClock(left);
    }, 250);
  }

  /* «Ir atrás» en el mini, la única salida del Double Dash: se aborta. No se cobra, se quita lo que se
     sumó en el Double Dash y se vuelve al checkout solo con lo original. */
  function dashBack() {
    const dash = state.dash;
    if (!dash || dash.closing) return;
    clearInterval(dashTimer);
    state.cart.splice(dash.base);
    state.checkoutIndex = Math.min(state.checkoutIndex || 0, Math.max(state.cart.length - 1, 0));
    state.dash = null;
    go("checkout", {}, { push: false, market: false });
  }

  /* Al mini: el modal se encoge y el tiempo se pausa. */
  function dashMini() {
    const dash = state.dash;
    if (!dash || dash.closing) return;
    if (!dash.pausedAt) dash.pausedAt = Date.now();
    dash.mini = true;
    render({ keepScroll: true });
  }

  /* Del mini al modal completo: el tiempo vuelve a empezar desde cero,
     porque al volver podía quedar muy poco para decidir. */
  function dashFull() {
    const dash = state.dash;
    if (!dash || dash.closing) return;
    dash.start = Date.now();
    dash.pausedAt = 0;
    dash.mini = false;
    render({ keepScroll: true });
  }

  /* Los gestos de la hoja. En el modal completo, deslizar abajo desde la
     barrita o el título lo encoge al mini. En el mini, abajo vuelve al
     checkout y arriba abre otra vez el completo. */
  let dashDrag = null;
  root.addEventListener("pointerdown", (event) => {
    if (!state.dash || state.dash.closing) return;
    const mini = !!state.dash.mini;
    const grip = mini
      ? !event.target.closest("button:not(.oky-dash-grabber)") && event.target.closest(".oky-flow-wait.is-mini")
      : /* El modal completo ya no se desliza hacia abajo. */ null;
    if (!grip) return;
    const sheet = grip.closest(".oky-flow-wait");
    dashDrag = { y: event.clientY, dy: 0, sheet, moved: false, mini };
    sheet.style.transition = "none";
  });
  window.addEventListener("pointermove", (event) => {
    if (!dashDrag) return;
    const raw = event.clientY - dashDrag.y;
    /* En el mini se mueve con resistencia (arriba vuelve al completo;
       abajo rebota). En el completo, solo hacia abajo. */
    dashDrag.dy = dashDrag.mini ? raw / 3 : Math.max(0, raw);
    if (Math.abs(raw) > 4) dashDrag.moved = true;
    dashDrag.raw = raw;
    dashDrag.sheet.style.transform = `translateY(${dashDrag.dy}px)`;
  });
  ["pointerup", "pointercancel"].forEach((type) =>
    window.addEventListener(type, () => {
      if (!dashDrag) return;
      const { dy, sheet, moved, mini } = dashDrag;
      const raw = dashDrag.raw || 0;
      dashDrag = null;
      /* Un deslizamiento no es además un toque en la barrita. Solo el
         click que llega pegado al soltar; si no llega, no se arrastra al
         siguiente toque (p. ej. «Pagar todos»). */
      if (moved) {
        dashSuppressClick = true;
        setTimeout(() => {
          dashSuppressClick = false;
        }, 0);
      }
      if (mini && raw < -40) return dashFull();
      if (!mini && dy > 90) return dashMini();
      {
      sheet.style.transition = "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)";
      sheet.style.transform = "";
      }
    }),
  );
  let dashSuppressClick = false;
  root.addEventListener(
    "click",
    (event) => {
      if (!dashSuppressClick) return;
      dashSuppressClick = false;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );

  /* Se acabó el tiempo o tocó el botón: el spinner de siempre y un solo
     cobro con todo lo agregado. Se guarda cómo se cerró para que el texto
     del cierre diga lo que pasó (ver dashClosingText). Si se acabó el
     tiempo con algo agregado, el cierre dura un poco más: ese cobro no lo
     pidió con un toque y tiene que alcanzar a leerlo. */
  function closeDash(reason = "button") {
    clearInterval(dashTimer);
    if (!state.dash || state.dash.closing) return;
    state.dash.closing = true;
    state.dash.closedBy = reason;
    const added = dashHas(state, () => true);
    render({ keepScroll: true });
    setTimeout(() => {
      state.dash = null;
      completePurchase();
    }, reason === "timeout" && added ? 1800 : 1000);
  }

  function svcStartPay() {
    const cur = state.svc.current;
    const acc = state.svc.accounts[cur.corr];
    const contact = acc ? contactByName(acc.contact) : null;
    if (contact) {
      state.recipient = contact.name;
      state.recipientPhone = contact.phone;
      state.recipientMarket = "gua";
    }
    /* EEGSA o EMPAGUA: el producto es el del proveedor de la consulta. */
    const svcKey = cur.provider || svcProviderOf(acc);
    state.amounts[svcKey] = cur.q;
    state.cart = state.cart
      .filter((item) => !isSvcKey(item.productKey))
      .concat({
        productKey: svcKey,
        amount: toUsd(cur.q),
        cashback: 0,
        quetzales: cur.q,
        corr: cur.corr,
        /* A quién le llega (notificación y pestaña de Mis compras): el
           dueño de la cuenta, o el elegido por defecto si es nueva. */
        ...(acc ? { to: acc.contact } : {}),
      });
    state.checkoutIndex = state.cart.length - 1;
    /* Número nuevo (desde el input): primero «¿Para quién es?», la
       agenda misma, sin nadie marcado. No se asume a Daniel Paz ni a
       nadie: al elegir, la agenda lleva al checkout con esa persona. */
    if (!acc) {
      state.contactPick = "none";
      return go("contacts");
    }
    /* Un número que ya existe va directo al checkout con el contacto de
       la última vez; desde «¿Para quién es?» se cambia. */
    return go("checkout");
  }

  function goBack() {
    const prev = state.history.pop();
    if (!prev) return go(homeOfCountry(), {}, { push: false });
    dropSvcCart(prev.screen);
    /* Atrás tampoco cruza de mercado en silencio: si el carrito está
       lleno se pregunta y el paso queda deshecho, no a medias. */
    if (crossesMarket(prev.screen)) {
      state.history.push(prev);
      guardMarket(prev.screen);
      return;
    }
    state.screen = prev.screen;
    state.params = prev.params;
    state.cartOpen = false;
    state.menuOpen = false;
    state.headerCollapsed = false;
    render();
  }

  /* Mueve el carrusel de diseños sin rehacer la pantalla: desplaza el
     track, pasa el estado activo y cambia el copy con un fundido. */
  function paintDesignCarousel() {
    const at = wrap(state.cardDesignIndex, CARD_DESIGNS.length);
    const design = CARD_DESIGNS[at];

    const track = root.querySelector(".oky-flow-design-track");
    if (track) track.style.setProperty("--design-at", at);

    root.querySelectorAll(".oky-flow-design-slide").forEach((slide, i) => {
      slide.classList.toggle("is-active", i === at);
      slide.setAttribute("aria-pressed", String(i === at));
    });

    root.querySelectorAll(".oky-flow-design .promo-dot").forEach((dot, i) => {
      dot.classList.toggle("promo-dot-active", i === at);
    });

    const copy = root.querySelector(".oky-flow-design-copy");
    if (!copy) return;
    copy.classList.remove("is-swapping");
    /* Reflow para poder relanzar la animación en el mismo frame. */
    void copy.offsetWidth;
    copy.classList.add("is-swapping");
    copy.querySelector(".oky-flow-design-title").textContent = design.label;
    copy.querySelector(".oky-flow-design-note").textContent = design.note;
  }

  /* Tras el sello de "Compra exitosa" va la animación de cashback;
     si la compra no generó OKY Cash se salta. */
  const nextAfterStamp = () => (state.lastEarned > 0 ? "cashwin" : "purchases");

  function completePurchase() {
    /* Recién comprado, la novedad es la del wallet: el carrito se
       vacía aquí mismo, así que el latido se muda solo, pero queda
       dicho para cuando vuelva a entrar algo al carrito. */
    state.beacon = "wallet";
    state.orderTab = "exitosas";
    /* El acuse abre por el primero de la orden. */
    state.orderIndex = 0;
    const total = cartTotal(state);
    const used = appliedOkyCash(state);
    /* Lo que rebajó el código: el Historial lo enseña al pie de la card
       («Código promocional −$5.00»). Se lee antes de vaciar el carrito. */
    const promoOff = appliedPromo(state);
    /* Solo lo pagado con tarjeta genera cashback. */
    const byCardShare = total > 0 ? (total - used) / total : 0;
    let earned = 0;
    /* La orden se guarda aparte de purchases: "Tus compras" enseña solo
       esto y Mi wallet sigue acumulando. */
    state.lastOrder = [];

    /* Un número por orden, no por vale. */
    state.orderSeq += 1;
    const order = `Orden #${11112440 + state.orderSeq}`;
    /* Lo que necesita la factura, antes de vaciar el carrito. */
    {
      const subtotal = state.cart.reduce((sum, item) => sum + item.amount * (item.qty || 1), 0);
      const card = selectedCardOf(state);
      state.lastReceipt = {
        order: 11112440 + state.orderSeq,
        at: Date.now(),
        subtotal,
        fee: Math.max(total - subtotal, 0),
        used,
        paid: total - used,
        card: card ? `${card.brand} **** ${card.last4}` : "Tarjeta de débito",
        recipient: recipientOf(state).name,
        tx: `70257${String(Date.now()).slice(-6)}`,
      };
    }

    /* Lo que se pagó con saldo también es un movimiento: sin esta
       línea el saldo bajaba y el historial no lo explicaba. */
    if (used > 0) {
      /* El saldo se aplica a la orden entera, pero quien lo mira quiere
         saber en qué se fue: se reparte a prorrata de lo que costó cada
         marca y el redondeo sobrante va a la última, para que el
         desglose sume exactamente lo que bajó del saldo. */
      const base = cartSubtotal(state) || 1;
      /* El saldo no se reparte a prorrata: se empuja al vale más caro y
         lo que sobra baja al siguiente. Descontar unos centavos de cada
         cosa no se nota; tapar el vale grande sí, y es lo que la
         persona esperaría que hiciera su saldo.

         El desglose guarda además qué tajada de ese vale pagó el saldo
         (share); la actividad ya no la muestra. */
      let queda = used;
      const detail = state.cart
        .map((item) => ({ item, total: item.amount * (item.qty || 1) }))
        .sort((a, b) => b.total - a.total)
        .map(({ item, total }) => {
          const parte = Math.min(queda, total);
          queda = Math.round((queda - parte) * 100) / 100;
          return { item, total, parte };
        })
        .filter((l) => l.parte > 0)
        .map(({ item, total, parte }) => ({
          label: (PRODUCTS[item.productKey] || {}).label || "",
          amount: `- ${money(parte)}`,
          /* Cuánto de ese vale pagó el saldo. */
          share: total > 0 ? Math.round((parte / total) * 100) : 0,
        }));
      /* Lo que queda después de los productos es el costo por servicio:
         sin su línea el desglose sumaba menos que el movimiento y
         parecía que faltaban centavos. */
      if (queda > 0) {
        detail.push({ label: "Costo por servicio", amount: `- ${money(queda)}`, share: 0 });
      }

      state.activity.unshift({
        date: stamp(0),
        group: monthGroup(0),
        amount: `- ${money(used)}`,
        order,
        kind: "debit",
        label: "Pagado con OKY Cash",
        value: -used,
        detail,
      });
    }

    state.cart.forEach((item, i) => {
      /* Una línea con tres hamburguesas son tres vales, no uno: cada
         unidad lleva su propio código y se canjea por su cuenta. Se
         guardaba una sola por línea, así que al final de la compra
         aparecía un vale donde tenían que estar los tres. */
      const units = Math.max(item.qty || 1, 1);
      for (let u = 0; u < units; u += 1) {
        const purchase = {
          id: `p-${Date.now()}-${i}-${u}`,
          productKey: item.productKey,
          /* El monto de la línea es el de una: lo que se multiplica
             para enseñar el total del carrito, aquí se reparte. */
          amount: item.amount,
          /* El vale de una marca de Guatemala vale quetzales: los
             dólares son solo lo que costó pagarlo. */
          ...(item.quetzales != null ? { quetzales: item.quetzales } : {}),
          cashback: item.cashback / units,
          /* El saldo se aplicó a la orden entera; cuelga de un vale
             solo para no contarlo tantas veces como vales haya. */
          used: i === 0 && u === 0 ? used : 0,
          date: stamp(0),
          /* Para quién fue: decide la pestaña de la variante 3. */
          forSelf: purchaseIsForSelf(state, item.productKey, item.corr, item.to),
          /* Un pago de servicio guarda su correlativo: de él cuelga el
             recordatorio. */
          ...(item.corr ? { corr: item.corr } : {}),
          /* A quién le llegó (lo elegido en «¿Para quién es?»). */
          ...(item.to ? { to: item.to } : {}),
          ...(item.corr === SVC_FAIL_CORR || item.fail ? { failed: true } : {}),
        };
        /* Un pago fallido no deja vale: se ve en la poscompra y se
           reembolsa, pero no queda en Mis compras. */
        if (!purchase.failed) state.purchases.push(purchase);
        state.lastOrder.push(purchase);
      }

      /* La recarga de Yayo le llega al beneficiario en /yayo, si está
         abierto en este mismo navegador (o la próxima vez que se abra). */
      if (item.productKey === "gua-yayo" && item.quetzales) {
        sendYayoTopup({ amount: item.quetzales * units, phone: GUA_RECIPIENT.phone });
      }

      /* El movimiento del historial sigue siendo uno por marca y orden:
         lo que se ganó con las tres hamburguesas es una sola línea. */
      const itemEarned = item.cashback * byCardShare;
      earned += itemEarned;
      if (itemEarned > 0) {
        state.activity.unshift({
          date: stamp(0),
          group: monthGroup(0),
          amount: `+ ${money(itemEarned)}`,
          order,
          kind: "credit",
          /* Para el desglose por marca dentro de la orden. */
          label: PRODUCTS[item.productKey].label,
          value: itemEarned,
        });
      }
    });

    /* El pago de servicio entra a la actividad de EEGSA. Un número
       nuevo nace con el recordatorio encendido (opt-in al pagar, SRV-01);
       uno que ya existía conserva lo que se haya decidido. */
    state.cart.forEach((item) => {
      if (!item.corr) return;
      const svc = state.svc;
      /* El fallido no se paga: ni actividad ni cambios en la cuenta (el
         recordatorio de Byron se queda apagado). */
      if (item.corr === SVC_FAIL_CORR) {
        svc.current = null;
        svc.corrInput = "";
        return;
      }
      if (!svc.accounts[item.corr]) {
        const who = item.to ? { name: item.to } : recipientOf(state);
        const provider = isSvcKey(item.productKey) ? item.productKey : "eegsa";
        svc.accounts[item.corr] = {
          corr: item.corr,
          provider,
          /* Por número y no por contacto: Daniel Paz ya tiene su cuenta y
             dos «Electricidad de Daniel Paz» no se distinguen. svcRelabel le pone
             el nombre: «Electricidad de» o «Agua de» + el contacto elegido. */
          alias: `${SVC_NOUN[provider]} #${item.corr}`,
          contact: who.name,
          reminder: true,
          nextBill: SVC_NEW_BILL_OF[provider],
        };
        svcStamp(svc, svc.accounts[item.corr], "onAt");
      }
      svc.payments.push({ id: `${item.corr}-${Date.now()}`, corr: item.corr, ago: 0, q: item.quetzales });
      svc.current = null;
      svc.corrInput = "";
    });
    svcRelabel(state.svc);

    /* Lo que falló se devuelve, y un pago mixto se devuelve por método:
       primero vuelve el OKY Cash que se usó y el resto a la tarjeta. Si
       todo falló, también vuelve el costo por servicio. El OKY Cash
       devuelto es un movimiento más («Reembolso», HIS-46). */
    const failedLines = state.lastOrder.filter((p) => p.failed);
    const allFailed = state.lastOrder.length > 0 && failedLines.length === state.lastOrder.length;
    const refund = Math.min(
      failedLines.reduce((sum, p) => sum + p.amount, 0) + (allFailed ? (state.lastReceipt || {}).fee || 0 : 0),
      total,
    );
    const cashRefund = Math.round(Math.min(used, refund) * 100) / 100;
    const cardRefund = Math.round((refund - cashRefund) * 100) / 100;
    if (cashRefund > 0) {
      state.activity.unshift({
        date: stamp(0),
        group: monthGroup(0),
        amount: `+ ${money(cashRefund)}`,
        order,
        kind: "refund",
        label: "Reembolso",
        value: cashRefund,
        detail: failedLines.map((p) => ({ label: payDetailBrandOf(p).label, amount: `+ ${money(Math.min(p.amount, cashRefund))}` })),
      });
    }

    state.okyCashBalance = state.okyCashBalance - used + earned + cashRefund;
    state.lastEarned = earned;
    state.cashUnseen = earned > 0;
    /* La orden entra al Historial tal como quedó: sus ítems (también
       los fallidos, que no llegan a Mis compras), el recibo y lo que
       movió de OKY Cash. La más nueva va primero. */
    state.orders.unshift({
      num: 11112440 + state.orderSeq,
      order,
      at: Date.now(),
      date: stamp(0),
      items: state.lastOrder.map((p) => ({ ...p })),
      receipt: state.lastReceipt ? { ...state.lastReceipt } : null,
      recipient: recipientOf(state).name,
      total,
      used,
      promoOff,
      earned,
      cashRefund,
      cardRefund,
    });
    state.cart = [];
    state.okyCashEnabled = false;
    state.okyCashApplied = 0;
    state.promo = null;
    state.cashOffByPromo = false;
    state.history = [];
    /* Si todo falló (la luz de Byron sola) no hay nada que celebrar: va
       directo a la poscompra fallida. La celebración queda para cuando
       algo sí salió, también en la orden mixta. */
    if (svcFailed(state)) return go("purchases", {}, { push: false });
    go("success", {}, { push: false });
  }

  /* Lluvia de confeti de la compra exitosa: piezas de colores que
     caen girando, generadas en el DOM en vez de un PNG plano. */
  /* El estallido del final del recorrido: las piezas salen del centro
     hacia afuera en todas direcciones, no caen desde arriba. El ángulo
     se reparte en círculo con un poco de desorden, para que no se lea
     como una rueda dentada. */
  function seedTourBurst(host) {
    const colors = ["#09b4b0", "#a8faf5", "#552588", "#ffb400", "#ff6b9d", "#7cf4ef"];
    const COUNT = 34;
    for (let i = 0; i < COUNT; i += 1) {
      const angle = (i / COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const dist = 96 + Math.random() * 130;
      const piece = document.createElement("span");
      piece.className = "oky-flow-burst-piece";
      piece.style.setProperty("--piece-dx", `${Math.cos(angle) * dist}px`);
      piece.style.setProperty("--piece-dy", `${Math.sin(angle) * dist}px`);
      piece.style.setProperty("--piece-color", colors[i % colors.length]);
      piece.style.setProperty("--piece-rot", `${Math.random() * 360}deg`);
      piece.style.setProperty("--piece-spin", `${180 + Math.random() * 540}deg`);
      piece.style.setProperty("--piece-delay", `${Math.random() * 90}ms`);
      piece.style.setProperty("--piece-dur", `${760 + Math.random() * 320}ms`);
      piece.style.setProperty("--piece-w", `${5 + Math.random() * 5}px`);
      piece.style.setProperty("--piece-h", `${9 + Math.random() * 7}px`);
      host.appendChild(piece);
    }
  }

  /* Lluvia corta de confeti en la mitad de arriba de la pantalla: cae
     desde el borde de arriba y se apaga al llegar a la mitad. Vive en
     el marco (no en el scroll) para que no se mueva con el scroll a la
     fila de OKY Cash. */
  function rainConfetti() {
    const frame = root.querySelector(".oky-flow-frame");
    if (!frame) return;
    frame.querySelectorAll(".oky-flow-rain").forEach((n) => n.remove());
    const host = document.createElement("div");
    host.className = "oky-flow-rain";
    host.setAttribute("aria-hidden", "true");
    const colors = ["#09b4b0", "#a8faf5", "#552588", "#ffb400", "#ff6b9d", "#7cf4ef"];
    for (let i = 0; i < 40; i += 1) {
      const piece = document.createElement("span");
      piece.className = "oky-flow-rain-piece";
      piece.style.setProperty("--piece-x", `${Math.random() * 100}%`);
      piece.style.setProperty("--piece-color", colors[i % colors.length]);
      piece.style.setProperty("--piece-rot", `${Math.random() * 360}deg`);
      piece.style.setProperty("--piece-spin", `${240 + Math.random() * 480}deg`);
      piece.style.setProperty("--piece-delay", `${Math.random() * 350}ms`);
      piece.style.setProperty("--piece-dur", `${900 + Math.random() * 500}ms`);
      piece.style.setProperty("--piece-w", `${5 + Math.random() * 5}px`);
      piece.style.setProperty("--piece-h", `${9 + Math.random() * 7}px`);
      piece.style.setProperty("--piece-drift", `${-30 + Math.random() * 60}px`);
      host.appendChild(piece);
    }
    frame.appendChild(host);
    setTimeout(() => host.remove(), 1900);
  }

  /* Ráfaga corta de confeti sobre la fila de OKY Cash al activarla.
     Se limpia sola cuando termina la animación. */
  /* El confeti cae dentro de la fila de OKY Cash, la haya dibujado el
     checkout o la pantalla de métodos de pago: es la misma casilla en
     dos sitios y marcarla se celebra igual en los dos. El aqua ya no se
     pega aquí —lo pone el estado al dibujar— para que no se pierda en
     el siguiente render. */
  function burstConfetti(selector) {
    const row = selector
      ? root.querySelector(selector)
      : root.querySelector(".oky-flow-payrow.is-cash") || root.querySelector(".oky-flow-method-row.is-cash");
    if (!row) return;

    const colors = ["#09b4b0", "#a8faf5", "#552588", "#ffb400"];
    for (let i = 0; i < 14; i += 1) {
      const piece = document.createElement("span");
      piece.className = "oky-flow-confetti-piece";
      piece.style.setProperty("--piece-x", `${8 + Math.random() * 84}%`);
      piece.style.setProperty("--piece-color", colors[i % colors.length]);
      piece.style.setProperty("--piece-rot", `${Math.random() * 360}deg`);
      piece.style.setProperty("--piece-delay", `${Math.random() * 120}ms`);
      piece.style.setProperty("--piece-w", `${4 + Math.random() * 4}px`);
      piece.style.setProperty("--piece-h", `${8 + Math.random() * 6}px`);
      row.appendChild(piece);
    }
    setTimeout(() => row.querySelectorAll(".oky-flow-confetti-piece").forEach((p) => p.remove()), 1100);
  }

  /* Pago de servicios · EEGSA. */
  function openEegsa() {
    /* Viniendo de otro servicio (EMPAGUA), el número tecleado allá no
       es de aquí: el campo empieza vacío. */
    if (state.svc.provider && state.svc.provider !== "eegsa") state.svc.corrInput = "";
    state.svc.provider = "eegsa";
    if (state.svc.corrInput && !SVC_CORR_RE.test(state.svc.corrInput)) state.svc.corrInput = "";
    /* Entrar de nuevo desde la categoría empieza arriba… */
    state.svc.scrollMemo = null;
    /* …y con solo el primer grupo abierto. */
    state.svc.openGroup = null;
    return go("eegsa");
  }

  /* Pago de servicios · EMPAGUA (servicio nuevo, vacío). */
  function openEmpagua() {
    state.svc.provider = "empagua";
    state.svc.corrInput = "";
    state.svc.filter = { period: "", corr: "" };
    state.svc.scrollMemo = null;
    state.svc.openGroup = null;
    return go("empagua");
  }

  root.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const action = el.dataset.action;

    /* /apple es solo USA: la pestaña de Guatemala y el selector de país
       se ven pero no llevan a nada. */
    if (APPLE_ROUTE && (action === "nav:homegua" || action === "open-market")) return;

    if (action === "open-legal") {
      state.sheet = { type: "legal", doc: el.dataset.doc, key: el.dataset.product };
      render({ keepScroll: true });
      const close = root.querySelector(".oky-legal-sheet .modal-sheet-close");
      if (close) close.focus({ preventScroll: true });
      return;
    }
    if (action === "toggle-legal") {
      state.legalOpen = !state.legalOpen;
      render({ keepScroll: true });
      root.querySelector(".oky-apple-voucher-more").focus({ preventScroll: true });
      return;
    }
    if (action === "close-legal") {
      state.sheet = null;
      return render({ keepScroll: true });
    }

    /* Banner «¡Hay más marcas abajo!»: baja hasta las marcas que siguen
       disponibles (Geeky Deals), sin cambiar de pantalla. */
    if (action === "scroll-to-available") {
      const scroll = root.querySelector(".oky-flow-scroll");
      const target = root.querySelector(".oky-flow-deals");
      if (!scroll || !target) return;
      /* La cabecera es sticky y se encoge al bajar: se mide contra su
         borde inferior y, al terminar el scroll, se corrige con la
         altura que quedó. */
      /* Al colapsar, la cabecera vuelve a pintar la pantalla: por eso
         cada medida busca los nodos de nuevo. */
      const gap = () => {
        const sc = root.querySelector(".oky-flow-scroll");
        const tg = root.querySelector(".oky-flow-deals");
        const header = root.querySelector(".oky-flow-home > .discovery-header-organism");
        if (!sc || !tg) return { sc, d: 0 };
        const zoom = sc.getBoundingClientRect().height / sc.offsetHeight || 1;
        const edge = header ? header.getBoundingClientRect().bottom : sc.getBoundingClientRect().top;
        return { sc, d: (tg.getBoundingClientRect().top - edge) / zoom - 8 };
      };
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroll.scrollTo({ top: scroll.scrollTop + gap().d, behavior: reduce ? "auto" : "smooth" });
      [reduce ? 60 : 650, reduce ? 200 : 1000].forEach((ms) =>
        setTimeout(() => {
          const { sc, d } = gap();
          if (sc && Math.abs(d) > 4) sc.scrollTo({ top: sc.scrollTop + d, behavior: "auto" });
        }, ms),
      );
      return;
    }

    if (action === "reset") {
      /* Vuelve a cero: saldo, carrito, compras, historial y el reloj
         de la promo, que arranca de nuevo con sus dos minutos. */
      clearTimeout(celebrationTimer);
      clearTimeout(helpTimer);
      state = createInitialState(userType);
      /* El estado nuevo dice que la promo no ha empezado, pero el
         temporizador que la arranca ya se gastó al montar. Sin
         rearmarlo, "Reiniciar" dejaba el prototipo sin reloj para
         siempre. */
      cancelPromoIdle();
      if (state.screen === "home") {
        state.usaSeen = true;
        armPromoIdle();
      }
      return render();
    }

    if (action === "scroll-more") {
      const scroll = root.querySelector(".oky-flow-scroll");
      return scroll.scrollBy({ top: scroll.clientHeight * 0.8, behavior: "smooth" });
    }

    if (action === "back") return goBack();
    if (action === "nav:country-home") {
      /* Home vuelve a la home del país en el que se está, no siempre a
         la de USA: el folder es el único que cambia de país. */
      return go(state.country === "gua" ? "homegua" : "home");
    }

    if (action === "nav:home" || action === "nav:homegua") {
      const target = action === "nav:home" ? "usa" : "gua";
      /* Con el carrito lleno no se cambia de marketplace en silencio, y
         lo que manda es de dónde salió lo que llevo dentro. */
      if (state.cart.length && orderCountry(state) !== target) {
        state.countrySheet = { to: target };
        return render();
      }
      return goCountry(target);
    }

    if (action === "card-tour") {
      /* Callada, lo primero que hace es volver a ofrecerse: el
         recorrido sale del blurb, no del muñeco a secas. Es el mismo
         trato que en la home. */
      if (state.claritaMuted) {
        state.claritaMuted = false;
        return render();
      }

      /* Qué se está mirando decide qué se explica, y lo dice la card
         que se dibujó: el recorrido viene escrito en la propia Clarita.
         Se puede pedir las veces que haga falta. */
      state.tourDeck = el.dataset.deck || "vale";
      state.tourStep = 0;
      render();
      placeTour();
      return;
    }

    if (action === "guide-tap") {
      /* Preguntando, el toque acepta y abre el recorrido. Callada, lo
         primero que hace es volver a preguntar. */
      if (!state.guideAsk) {
        state.guideAsk = true;
        return render();
      }
      /* Enseñado el recorrido, Clarita se retira: ya hizo su trabajo y
         volver a ofrecerlo sería insistir. */
      state.guideAsk = false;
      state.guideOn = false;
      state.tourDeck = "home";
      state.tourStep = 0;
      /* Abierto el recorrido, el arranque solo sobra: el reloj tiene
         que empezar con el confeti del final, no a media explicación.
         Si ya arrancó, el recorrido termina sin transición, que es lo
         correcto: no se puede empezar dos veces. */
      cancelPromoIdle();
      render();
      placeTour();
      return;
    }

    if (action === "guide-hush") {
      state.guideAsk = false;
      return render();
    }

    if (action === "clarita-close") {
      state.claritaMuted = true;
      return render();
    }

    if (action === "tour-next") {
      const next = (state.tourStep ?? 0) + 1;
      if (next >= tourStepsOf(state).length) return closeTour();
      state.tourStep = next;
      return render();
    }

    if (action === "tour-end") return closeTour();

    if (action === "open-market") {
      state.marketSheet = el.dataset.side === "left" ? "left" : "right";
      return render();
    }

    if (action === "open-menu") {
      state.menuOpen = true;
      return render({ keepScroll: true });
    }

    /* ── Historial ─────────────────────────────────────────
       Desde el Menú abre en la pestaña de la última orden, con todas
       las cards cerradas; desde la poscompra («Ver historial»), además,
       resalta un momento la de esa orden para que se vea cuál es. */
    if (action === "menu:historial" || action === "open-historial") {
      const entry = histEntryOf(state);
      state.hist.tab = entry.tab;
      state.hist.open = [];
      state.hist.flash = action === "open-historial" ? entry.card : null;
      state.sheet = null;
      state.payDetail = null;
      leavePurchase("historial");
      if (state.hist.flash) setTimeout(() => (state.hist.flash = null), 2000);
      return;
    }

    if (action === "hist-tab") {
      const tab = el.dataset.section;
      state.hist.tab = tab;
      state.hist.flash = null;
      /* Cada pestaña abre con todas sus cards cerradas. */
      state.hist.open = [];
      return render();
    }

    if (action === "hist-toggle") {
      const id = el.dataset.id;
      state.hist.flash = null;
      /* Acordeón: una sola card abierta a la vez. */
      state.hist.open = state.hist.open.includes(id) ? [] : [id];
      return render({ keepScroll: true });
    }

    if (action === "hist-menu") {
      state.sheet = { type: "histmenu", ref: el.dataset.ref };
      return render({ keepScroll: true });
    }

    if (action === "hist-item") return histOpenItem(el.dataset.ref);

    if (action === "hist-act") {
      const ref = el.dataset.ref;
      const found = histFind(state, ref);
      if (!found) return;
      const { order, p } = found;
      const what = el.dataset.do;
      if (what === "detail") return histOpenItem(ref);
      if (what === "photo") return histOpenItem(ref, { photo: true });
      if (what === "receipt") {
        /* El recibo de esa orden, en el mismo webview de la poscompra. */
        state.sheet = null;
        state.histOrder = order.num;
        clearTimeout(webviewTimer);
        state.webview = { phase: "loading", fresh: true, kind: "invoice" };
        render({ keepScroll: true });
        webviewTimer = setTimeout(() => {
          if (!state.webview) return;
          state.webview = { phase: navigator.onLine === false ? "error" : "ready", fresh: false, kind: "invoice" };
          render({ keepScroll: true });
        }, 900);
        return;
      }
      if (what === "used") {
        /* El mismo «Marcar como usado» de Mis compras: encenderlo
           pregunta (¿Ya lo usaste?); apagarlo lo devuelve sin preguntar. */
        const owned = state.purchases.find((x) => x.id === p.id);
        if (!owned) return;
        const unit = unitOfPurchase(state, owned);
        const id = unitId(p.productKey, unit);
        if (state.archivedVouchers.includes(id)) {
          state.archivedVouchers = state.archivedVouchers.filter((k) => k !== id);
          return render({ keepScroll: true });
        }
        state.sheet = { type: "archive", key: p.productKey, unit };
        return render({ keepScroll: true });
      }
      if (what === "reminder") {
        const acc = state.svc.accounts[p.corr];
        if (!acc) return;
        if (acc.reminder) {
          state.sheet = { type: "svcoff", key: acc.corr };
          return render({ keepScroll: true });
        }
        acc.reminder = true;
        svcStamp(state.svc, acc, "onAt");
        return render({ keepScroll: true });
      }
      if (what === "what") {
        state.sheet = { type: "svcfail", key: p.corr || "", product: p.corr ? "" : p.productKey || "" };
        return render({ keepScroll: true });
      }
      if (what === "payagain" || (what === "rebuy" && p.corr)) {
        /* De vuelta al pago de ese número, ya escrito. */
        state.sheet = null;
        state.svc.corrInput = p.corr;
        state.svc.scrollMemo = null;
        const home = svcProviderOf(state.svc.accounts[p.corr]);
        state.svc.provider = home;
        return go(home);
      }
      if (what === "rebuy" || what === "cart") {
        state.sheet = null;
        /* Un carrito es de un solo país: si lo que hay dentro es del
           otro, antes de seguir sale el aviso de cambio de país, como
           desde el home. Al cambiar, se vacía y se sigue con esto. */
        const market = histMarketOf(p);
        if (state.cart.length && orderCountry(state) !== market) {
          state.countrySheet = { to: market, hist: { what, ref } };
          return render({ keepScroll: true });
        }
        return what === "rebuy" ? histRebuy(p) : histAddToCart(p);
      }
      return;
    }

    if (action === "menu:wallet") {
      /* Manda lo que esté sin abrir: gift cards primero, después vales
         y servicios. Sin novedades abre en gift cards, que es lo que
         más se guarda. A diferencia del icono del header, aquí no
         decide el país: el menú no es de ninguna tienda. */
      state.walletFilter = "";
      state.openBeforeFilter = null;
      state.walletTab = walletEntryTab(state);
      state.openGroups = walletOpenGroups(state);
      return leavePurchase("wallet");
    }

    if (action === "menu:methods") {
      /* En la 3 los métodos de pago son la mitad derecha de OKY Cash. */
      if (state.walletVer === 3) {
        state.cashSoloTab = "methods";
        return go("cashsolo");
      }
      return go("methods");
    }

    if (action === "open-contacts") {
      /* La agenda abre con el radio puesto en quien ya es destinatario,
         para que se vea de dónde se parte. */
      /* Elegir «Para otros» en la pregunta reinicia la cuenta de «Para mí». */
      if (state.sheet && state.sheet.type === "decision" && !state.sheet.svc) state.selfStreak = 0;
      state.sheet = null;
      const lista = contactsOf(state);
      const svcItem = state.screen === "checkout" ? state.cart[clamp(state.checkoutIndex, 0, Math.max(state.cart.length - 1, 0))] : null;
      const current = svcItem && svcItem.corr ? svcItemRecipient(state, svcItem).name : recipientOf(state).name;
      state.contactPick = (lista.find((c) => c.name === current) || lista[0]).key;
      return go("contacts");
    }

    if (action === "pick-contact") {
      state.contactPick = el.dataset.contact;
      return render({ keepScroll: true });
    }

    if (action === "confirm-contact") {
      const picked = CONTACTS.find((c) => c.key === state.contactPick);
      if (!picked) return;
      /* En un pago de servicio se cambia a quién le llega esa card (la
         que se veía en el checkout); el correlativo que se paga es el
         mismo. Se vuelve a la misma card. */
      const svcAt = clamp(state.checkoutIndex, 0, Math.max(state.cart.length - 1, 0));
      const svcItem = state.cart[svcAt];
      if (svcItem && svcItem.corr) {
        svcItem.to = picked.name;
        /* Y es el destinatario de la orden: lo que se sume en el cross
           (los vales del caso Marisol) va y se clasifica a quien se eligió. */
        state.recipient = picked.name;
        state.recipientPhone = picked.phone;
        state.recipientMarket = "gua";
        state.checkoutIndex = svcAt;
        return go("checkout", {}, { push: false });
      }
      state.recipient = picked.name;
      state.recipientPhone = picked.phone;
      state.recipientMarket = orderCountry(state);
      /* Elegido, se sigue al pago: la agenda es un paso de la compra,
         no un sitio donde quedarse. Desde el menú no hay compra que
         seguir, así que se vuelve por donde se vino. */
      if (state.cart.length) {
        state.checkoutIndex = 0;
        return go("checkout", {}, { push: false });
      }
      return goBack();
    }

    if (action === "close-menu") {
      state.menuOpen = false;
      return render({ keepScroll: true });
    }

    if (action === "close-market") {
      state.marketSheet = null;
      return render();
    }

    if (action === "pick-market") {
      const side = el.dataset.side === "left" ? "left" : "right";
      state.market = { ...state.market, [side]: el.dataset.iso };
      state.marketSheet = null;
      return render();
    }

    if (action === "country-stay") {
      state.countrySheet = null;
      return render();
    }

    if (action === "country-checkout") {
      state.countrySheet = null;
      state.cartOpen = true;
      return render();
    }

    if (action === "country-switch") {
      const target = (state.countrySheet || {}).to === "usa" ? "usa" : "gua";
      const pending = (state.countrySheet || {}).hist;
      state.countrySheet = null;
      state.cart = [];
      state.okyCashEnabled = false;
      state.okyCashApplied = 0;
      state.promo = null;
      state.cashOffByPromo = false;
      /* Desde el Historial no se va al home: se cambia de país y se
         sigue con lo que se pidió (agregar al carrito o volver a
         comprar). */
      const found = pending && histFind(state, pending.ref);
      if (found) {
        state.country = target;
        markCountryInUrl(target);
        return pending.what === "rebuy" ? histRebuy(found.p) : histAddToCart(found.p);
      }
      return goCountry(target);
    }
    if (action === "nav:wallet") {
      /* De dónde se entra decide dónde te deja. Desde una tienda, el
         wallet abre en lo que esa tienda vende —OKY Vales en Guatemala,
         Gift cards en USA— con Activos desplegado: es la visita de
         "¿qué tengo?". Desde el final de una compra abre en lo que
         acabas de comprar, que es lo que vienes a ver. Lo que estuviera
         plegado o desplegado de la visita anterior ya no dice nada de
         lo que hay ahora. */
      /* Y si hay algo sin abrir, manda eso: el punto rojo del icono
         promete llevarte a lo nuevo, así que abre la pestaña y la
         sección donde de verdad está. Antes te dejaba en la de siempre
         y había que ir a buscarlo. */
      const fromPurchase = POST_PURCHASE.includes(state.screen) || hasNewVouchers(state);
      state.walletFilter = "";
      state.openBeforeFilter = null;
      /* La pestaña de la tienda de la que se entra, en la versión que
         esté abierta: en la de siempre es el tipo que esa tienda vende
         y en la 2 es para quién es —de USA, lo de uno; de Guatemala, lo
         que se manda—. Con la clave de la otra versión la pestaña no
         existía y ninguna quedaba marcada. */
      const porTienda =
        state.walletVer === 3
          ? state.country === "gua" || APPLE_ROUTE
            ? "v3comp"
            : "v3mio"
          : state.walletVer === 2
            ? state.country === "gua"
              ? "paracompartir"
              : "parami"
            : state.country === "gua"
              ? "vales"
              : "gift";
      /* Si esa pestaña no existe en la versión abierta, manda la
         primera que sí. */
      const porPais = walletTabsOf(state).some((t) => t.key === porTienda)
        ? porTienda
        : walletSectionsOf(state)[0] || porTienda;
      /* Un botón puede pedir su pestaña: "Tus OKY Vales" del
         estado vacío de OKY Cash abre OKY Vales, se entre desde donde
         se entre. */
      /* El botón pide la pestaña con el nombre de siempre (gift, vales,
         servicios) y aquí se traduce a la de la versión abierta. Sin
         esto, en /miscompras "vales" no existía y caía en Para mí. */
      const ALIAS = {
        2: { gift: "parami", vales: "paracompartir", servicios: "paracompartir" },
        3: { gift: "v3mio", vales: "v3comp", servicios: "v3comp" },
      };
      const pedida = (ALIAS[state.walletVer] || {})[el.dataset.tab] || el.dataset.tab;
      if (pedida && walletTabsOf(state).some((t) => t.key === pedida)) {
        state.walletTab = pedida;
        state.openGroups = walletOpenGroups(state, pedida);
        return leavePurchase("wallet");
      }
      state.walletTab = fromPurchase ? walletEntryTab(state) : porPais;
      state.openGroups = fromPurchase ? walletOpenGroups(state) : ["activos"];
      return leavePurchase("wallet");
    }
    if (action === "nav:okycash") {
      /* Todo lo que dice "OKY Cash" —la moneda de la navbar, las
         píldoras de saldo de los dos homes, la insignia del acuse de
         compra y el CTA de la tarjeta— abre OKY Cash. Dónde vive eso
         depende de la propuesta que se esté mirando, y por eso se
         decide aquí y no en cada botón:

         · En la 1 y la 2 es una pestaña más de Mi wallet.
         · En la 3 esa pestaña no existe: OKY Cash es su propia
           pantalla. Mandar al wallet dejaba la insignia del acuse
           llevando a un sitio distinto del que anunciaba. */
      state.cashUnseen = false;
      if (state.walletVer === 3) {
        /* Se entra siempre por la mitad del saldo. */
        state.cashSoloTab = "cash";
        return leavePurchase("cashsolo");
      }
      state.walletTab = "cash";
      state.walletFilter = "";
      state.openBeforeFilter = null;
      state.openGroups = [];
      return leavePurchase("wallet");
    }

    if (action === "cashsolo-tab") {
      const tab = el.dataset.tab === "methods" ? "methods" : "cash";
      /* Desde los métodos del checkout las dos mitades se miran sin
         salir de la compra: el botón de "Ir a pagar" sigue abajo. */
      if (state.screen === "methods") {
        if ((state.methodsTab || "methods") === tab) return;
        state.methodsTab = tab;
        return render();
      }
      /* Y al revés: si a OKY Cash se llegó desde los métodos del checkout,
         la mitad de métodos es esa misma pantalla, con su "Siguiente".
         Quedarse en la de la billetera dejaba la compra sin salida. */
      const prev = state.history[state.history.length - 1];
      if (tab === "methods" && prev && prev.screen === "methods") return goBack();
      state.cashSoloTab = tab;
      return render();
    }

    if (action === "card-menu") {
      state.sheet = { type: "cardmenu", card: el.dataset.card };
      return render({ keepScroll: true });
    }

    if (action === "card-delete") {
      /* Borrar una tarjeta no se deshace: se pregunta antes. */
      state.sheet = { type: "deletecard", key: el.dataset.card };
      return render({ keepScroll: true });
    }

    if (action === "confirm-card-delete") {
      /* Se va de la lista; si era la de pago o la elegida, pasa a serlo
         la siguiente. Sin ninguna, la pantalla cae en su vacío. */
      const key = el.dataset.key;
      state.savedCards = state.savedCards.filter((k) => k !== key);
      if (state.defaultCard === key) state.defaultCard = state.savedCards[0] || null;
      if (state.selectedCard === key) state.selectedCard = state.defaultCard;
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "card-default") {
      /* Solo una es la de pago: marcar esta deja la otra como secundaria.
         También queda elegida, por si se está pagando. */
      state.defaultCard = el.dataset.card;
      state.selectedCard = el.dataset.card;
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "add-card") {
      /* El prototipo no captura tarjetas: agregar trae la de siempre
         (**2111) si falta, y la deja elegida. Con las dos guardadas el
         botón no hace nada más. */
      const missing = CARDS.find((c) => !state.savedCards.includes(c.key));
      if (!missing) return;
      const firstCard = savedCards(state).length === 0;
      state.savedCards = [...state.savedCards, missing.key];
      state.selectedCard = missing.key;
      /* La primera que se guarda es la de pago; las siguientes llegan
         como secundarias. */
      if (!savedCards(state).some((c) => c.key === state.defaultCard)) state.defaultCard = missing.key;
      /* Primer cobra la primera tarjeta al guardarla: en medio de una
         compra se paga aquí mismo, sin volver al checkout. */
      if (firstCard && state.screen === "methods" && orderDue(state) > 0) {
        return startProcessing();
      }
      return render({ keepScroll: true });
    }

    if (action === "nav:cashsolo") {
      /* Solo desde la tarjeta de "Para mí" de la versión 3. */
      state.cashUnseen = false;
      state.cashSoloTab = "cash";
      return go("cashsolo");
    }

    if (action === "nav:carddesign") {
      /* El selector abre en el diseño que está puesto. */
      state.cardDesignIndex = CARD_DESIGNS.findIndex((d) => d.key === state.cardDesign);
      return go("carddesign");
    }

    if (action === "pick-design") {
      const next = Number(el.dataset.index);
      if (next === state.cardDesignIndex) return;
      state.cardDesignIndex = next;
      /* Se parchea en sitio en vez de re-renderizar: si se rehace el
         DOM, el track nace ya en su posición nueva y la transición no
         llega a correr — ese era el salto. */
      return paintDesignCarousel();
    }

    if (action === "choose-design") {
      state.cardDesign = CARD_DESIGNS[wrap(state.cardDesignIndex, CARD_DESIGNS.length)].key;
      return goBack();
    }
    if (action === "go:purchases") return go("purchases");

    if (action === "open-cart") {
      state.cartOpen = true;
      return render();
    }
    if (action === "close-cart") {
      state.cartOpen = false;
      return render();
    }
    /* El "Seguir comprando" del carrito sale a la home del mercado.
       Antes cerraba el carrito y dejaba a la persona donde estaba
       —normalmente el PDP del que acababa de agregar—, que no es
       seguir comprando sino volver a lo mismo. En la home está todo.

       El de la barra de comida es otro botón y sigue devolviendo a su
       categoría: ahí sí hay una lista a la que volver. */
    if (action === "keep-shopping") {
      state.cartOpen = false;
      return go(orderCountry(state) === "gua" ? "homegua" : "home");
    }
    if (action === "go:checkout") {
      state.checkoutIndex = 0;
      return go("checkout");
    }
    if (action === "go:decision") {
      /* En Guatemala el destinatario lo pone la propia orden, así que
         no hay nada que preguntar: se va derecho al pago y state.recipient
         sigue siendo lo que la persona eligió para sus compras de USA. */
      /* En /apple tampoco se pregunta: va a Para otros (Mamá) y se cambia
         desde «¿Para quién es?» en el checkout. */
      if (APPLE_ROUTE || orderCountry(state) === "gua") {
        state.checkoutIndex = 0;
        return go("checkout");
      }
      /* En USA se pregunta siempre, y se pregunta en una hoja: como
         pantalla entera el toque en "Para mí" no llegaba en el
         teléfono, y así usa la misma máquina que archivar y devolver,
         que ahí sí responde. Cada vez, además: a quién se le regala es
         decisión de esta compra, no de la primera que se hizo. */
      /* A la tercera vez seguida de «Para mí» ya no se pregunta: va
         directo al pago como «Para mí». En el checkout se puede cambiar
         desde los tres puntos de «¿Para quién es?». */
      if (state.selfStreak >= 3) {
        state.recipient = "Para mí";
        state.recipientMarket = "usa";
        return go("checkout");
      }
      state.sheet = { type: "decision" };
      return render();
    }

    /* El monto grande de la card no se escribe: tocarlo lleva al campo
       de abajo, que es donde se teclea. El foco se pide dentro del mismo
       toque para que iOS y Android abran el teclado. */
    if (action === "focus-amount") {
      const input = root.querySelector("#oky-amount");
      if (!input) return;
      input.focus();
      const end = input.value.length;
      try { input.setSelectionRange(end, end); } catch (e) { /* inputmode decimal en algunos Android */ }
      input.classList.remove("is-called");
      void input.offsetWidth;
      input.classList.add("is-called");
      setTimeout(() => input.classList.remove("is-called"), 900);
      watchKeyboard();
      return;
    }

    if (action === "open-pdp") {
      /* La PLP manda el monto de la denominación tocada; desde el
         home se entra con el que ya tenga la marca. */
      const key = el.dataset.product;
      if (el.dataset.amount) state.amounts[key] = Number(el.dataset.amount);
      else if (!state.amounts[key]) state.amounts[key] = Math.max(BRAND_DEFAULT_AMOUNT, (PRODUCTS[key] || {}).min || 0);
      return go("pdp", { product: key });
    }

    if (action === "add-to-cart") {
      const product = PRODUCTS[el.dataset.product];
      const typed = state.amounts[product.key];
      if (!typed) return;
      /* Lo tecleado son quetzales en las marcas de Guatemala; el
         carrito guarda dólares y se queda con el monto original para
         poder volver a abrir el PDP donde estaba. */
      const amount = product.quetzal ? toUsd(typed) : typed;
      const tier = getTier(amount, product, state.promoLive);
      const updating = state.cart.some((item) => item.productKey === product.key);
      /* Con costo por servicio, la promesa del ahorro se cuenta una
         vez: cuando entra lo primero que lo paga. */
      const first = product.service && !cartServiceCount(state);
      /* Lo último que pasó manda sobre el latido. */
      state.beacon = "cart";
      state.cart = state.cart
        .filter((item) => item.productKey !== product.key)
        .concat({
          productKey: product.key,
          amount,
          cashback: amount * tier.rate,
          ...(product.quetzal ? { quetzales: typed } : {}),
        });

      /* Cambiar el monto de algo que ya estaba no es una novedad: abre
         el carrito y ya. Lo que entra por primera vez se confirma con
         el aviso y, al apagarse, el carrito entra desde el lado. */
      if (updating) {
        state.cartOpen = true;
        return render();
      }

      const showSavings = first && !state.savingsSeen;
      if (showSavings) state.savingsSeen = true;

      state.addedToast = true;
      render();
      clearTimeout(addedTimer);
      addedTimer = setTimeout(() => {
        state.addedToast = false;
        if (showSavings) {
          state.savingsSheet = true;
          state.savingsFromPdp = true;
        } else {
          state.cartOpen = true;
        }
        render();
      }, 1200);
      return;
    }

    if (action === "edit-item") {
      /* Vuelve al PDP con el monto que tiene en el carrito; al agregar
         otra vez, esa marca se reemplaza en vez de duplicarse. */
      const key = el.dataset.product;
      const inCart = state.cart.find((item) => item.productKey === key);
      if (inCart) state.amounts[key] = inCart.quetzales != null ? inCart.quetzales : inCart.amount;
      /* Tigo se edita desde su slider, no desde el campo de monto. */
      if (key === "tigo") return go("tigopdp");
      if (isSvcKey(key)) return state.svc.current ? go("svcconsulta") : go(key);
      if ((PRODUCTS[key] || {}).quetzal) return go("guapdp", { product: key });
      return go("pdp", { product: key });
    }

    if (action === "remove-item") {
      /* El mercado se decide por lo que hay en el carrito, así que hay
         que preguntarlo antes de vaciarlo. */
      const market = orderCountry(state);
      /* Con varios recibos de EEGSA se quita solo el tocado (por su
         correlativo), no todos los de la marca. */
      state.cart = el.dataset.corr
        ? state.cart.filter((item) => item.corr !== el.dataset.corr)
        : state.cart.filter((item) => item.productKey !== el.dataset.product);
      state.checkoutIndex = clamp(state.checkoutIndex, 0, Math.max(state.cart.length - 1, 0));
      if (!state.cart.length) {
        /* Sin nada que pagar el checkout no tiene de qué hablar: se
           cierra el carrito y se vuelve a la tienda de ese mercado. */
        state.cartOpen = false;
        state.okyCashEnabled = false;
        state.okyCashApplied = 0;
        state.promo = null;
        state.cashOffByPromo = false;
        if (state.screen === "checkout" || state.screen === "methods") {
          return go(market === "gua" ? "homegua" : "home");
        }
      }
      return render();
    }

    if (action === "open-methods") {
      /* Abrir los métodos de pago era gastar el saldo: entraba con OKY
         Cash ya marcado y de paso borraba el código promocional. Mirar
         no es elegir, y al volver al checkout la persona se encontraba
         con una decisión que no había tomado. */
      state.methodsTab = "methods";
      return go("methods");
    }
    if (action === "open-methods-cash") {
      state.methodsTab = "cash";
      return go("methods");
    }

    if (action === "toggle-okycash") {
      const turningOn = !state.okyCashEnabled;
      /* El código y OKY Cash conviven: marcar OKY Cash no borra el
         código. El saldo va primero y el código cubre lo que quede.
         Marcarla o desmarcarla a mano es decisión de la persona: el
         código ya no la vuelve a marcar al quitarse. */
      state.okyCashEnabled = turningOn;
      state.cashOffByPromo = false;
      state.okyCashApplied = turningOn ? cashCap(state) : 0;
      if (turningOn) dropUnusedPromo(state);
      /* Se queda donde estaba: marcar una casilla y saltar arriba no
         dejaba ver que se había marcado. */
      render({ keepScroll: true });
      if (turningOn) burstConfetti();
      return;
    }

    /* ── Código promocional ─────────────────────────────
       Se abre desde la píldora del carrito y se quita desde su X,
       que es el único camino que tiene el flujo. */
    if (action === "open-promo") {
      if (!TEST_FEATURES.promoCodes) return;
      state.promoOpen = true;
      state.promoDraft = "";
      state.promoError = false;
      return render();
    }

    if (action === "close-promo") {
      state.promoOpen = false;
      state.promoError = false;
      return render();
    }

    if (action === "apply-promo") {
      const code = String(state.promoDraft || "").trim();
      if (!promoValue(code)) {
        state.promoError = true;
        return render();
      }
      state.promo = code.toLowerCase();
      state.promoOpen = false;
      state.promoDraft = "";
      state.promoError = false;
      /* El código no desplaza al OKY Cash: conviven y el saldo se
         consume primero. La excepción es cuando el código solo ya cubre
         todo el total: ahí OKY Cash se desmarca (no tiene nada que
         pagar y el saldo queda intacto) y se recuerda para volver a
         marcarlo si se quita el código. */
      if (state.okyCashEnabled && promoValue(state.promo) >= cartGross(state)) {
        state.okyCashEnabled = false;
        state.okyCashApplied = 0;
        state.cashOffByPromo = true;
      } else if (state.okyCashEnabled) {
        state.okyCashApplied = cashCap(state);
      }
      render();
      burstConfetti(".oky-flow-promo");
      return;
    }

    if (action === "clear-promo") {
      state.promo = null;
      /* Si el código había desmarcado OKY Cash, al quitarlo vuelve. */
      if (state.cashOffByPromo) {
        state.okyCashEnabled = true;
        state.cashOffByPromo = false;
      }
      if (state.okyCashEnabled) state.okyCashApplied = cashCap(state);
      return render();
    }

    /* Los carruseles dan la vuelta: del último se pasa al primero. */
    if (action === "carousel-prev" || action === "carousel-next") {
      const step = action === "carousel-next" ? 1 : -1;
      state.checkoutIndex = wrap(state.checkoutIndex + step, state.cart.length);
      return render();
    }

    if (action === "open-plp") {
      return go("plp", { brand: el.dataset.brand || "mcdonalds" });
    }

    if (action === "open-food") {
      return go("foodpdp", { product: el.dataset.product });
    }

    /* El chip de cantidad manda en la PLP, en el PDP y en el carrito:
       una sola acción para los tres, que es lo que lo hace fiable. */
    if (action === "open-qty") {
      state.qtyOpen = el.dataset.product;
      armQtyClose();
      return render();
    }

    if (action === "food-more" || action === "food-less") {
      const key = el.dataset.product;
      /* Sumando desde la caja abierta se queda abierta —se suele
         añadir de varias en varias— y se le da cuerda otra vez. El "+"
         del carrito con uno solo la abre: pasar a dos es justo cuando
         empieza a haber cantidad que ajustar. */
      if (state.qtyOpen === key || el.dataset.open) {
        state.qtyOpen = key;
        armQtyClose();
      }
      const product = PRODUCTS[key];
      if (!product) return;
      const step = action === "food-more" ? 1 : -1;
      const line = state.cart.find((i) => i.productKey === key);
      const first = !cartServiceCount(state);

      if (!line) {
        if (step < 0) return;
        state.beacon = "cart";
        state.cart = state.cart.concat({ productKey: key, amount: product.price, cashback: 0, qty: 1 });
      } else {
        const next = (line.qty || 1) + step;
        state.cart = next <= 0 ? state.cart.filter((i) => i !== line) : state.cart.map((i) => (i === line ? { ...i, qty: next } : i));
        /* Con uno solo la caja no tiene pasos que ofrecer y vuelve a
           ser el "+"; dejarla abierta enseñaría un menos que borraría
           la línea sin decirlo, que es lo que hace el tacho. */
        if (next <= 1 && state.qtyOpen === key) state.qtyOpen = null;
      }

      /* El saldo aplicado se recalcula: el total acaba de moverse. */
      if (state.okyCashEnabled) state.okyCashApplied = cashCap(state);

      /* La promesa del ahorro se cuenta una vez, cuando empieza a
         valer: al entrar el primer producto. */
      const showSavings = first && step > 0 && !state.savingsSeen;
      if (showSavings) state.savingsSeen = true;

      /* Desde el PDP del producto, agregar se confirma como en el
         resto del prototipo: el aviso centrado y, al apagarse, el
         carrito entra desde el lado. En la lista no, que ahí se sigue
         eligiendo y abrir el carrito en cada toque estorbaría. */
      if (state.screen === "foodpdp" && !state.cartOpen && step > 0) {
        state.addedToast = true;
        render();
        clearTimeout(addedTimer);
        addedTimer = setTimeout(() => {
          state.addedToast = false;
          if (showSavings) {
            state.savingsSheet = true;
            state.savingsFromPdp = true;
          } else {
            state.cartOpen = true;
          }
          render();
        }, 1200);
        return;
      }

      if (showSavings) state.savingsSheet = true;

      /* Agregar desde la lista no puede devolver al principio: se está
         eligiendo a media página y volver arriba obliga a buscar otra
         vez dónde se estaba. */
      const before = root.querySelector(".oky-flow-scroll");
      const y = before ? before.scrollTop : 0;
      render();
      const after = root.querySelector(".oky-flow-scroll");
      if (after && y) after.scrollTop = y;

      /* Sumar uno más sube el ahorro: la franja lo celebra, que es de
         lo que va la promesa de llenar el carrito. */
      if (step > 0 && cartSavings(state) > 0) burstConfetti(".oky-flow-foodbar-save");
      return;
    }

    if (action === "notice-pick-cash") {
      /* Marcar la casilla es la decisión: se ve el check y el confeti un
         instante y la hoja se cierra sola al checkout, con la fila real
         marcada y destellando. */
      if (state.cashNoticePick) return;
      state.cashNoticePick = true;
      const row = root.querySelector(".oky-flow-cashnote-preview .oky-flow-payrow");
      if (row) {
        row.classList.add("is-checked");
        row.setAttribute("aria-checked", "true");
        const box = row.querySelector(".oky-flow-check");
        if (box) box.classList.add("is-checked");
      }
      burstConfetti(".oky-flow-cashnote-preview .oky-flow-payrow");
      setTimeout(() => closeCashNotice(true), 520);
      return;
    }

    if (action === "close-cash-notice") {
      /* La X lleva igual al checkout y hace destellar la fila, sin
         marcar. El fondo atenuado solo cierra. */
      return closeCashNotice(el.dataset.hint === "cash");
    }

    if (action === "close-savings") {
      state.savingsSheet = false;
      /* Si el aviso vino de agregar desde el PDP, al cerrarlo sigue lo
         que tocaba: el carrito. */
      if (state.savingsFromPdp) {
        state.savingsFromPdp = false;
        state.cartOpen = true;
      }
      /* Cerrar el aviso tampoco devuelve al principio de la lista. */
      const before = root.querySelector(".oky-flow-scroll");
      const y = before ? before.scrollTop : 0;
      render();
      const after = root.querySelector(".oky-flow-scroll");
      if (after && y) after.scrollTop = y;
      return;
    }

    if (action === "open-search") {
      /* Cada búsqueda empieza en blanco, con las novedades. */
      state.searchQuery = "";
      return go("search");
    }

    if (action === "close-search") {
      state.searchQuery = "";
      return go(state.country === "gua" ? "homegua" : "home");
    }

    if (action === "clear-search") {
      state.searchQuery = "";
      paintSearch();
      const input = root.querySelector("#oky-search");
      if (input) {
        input.value = "";
        input.focus();
      }
      return;
    }

    /* Los pagos de servicios no conviven con el carrito: con productos
       dentro, se pregunta al tocar el proveedor (EEGSA, EMPAGUA), no al
       entrar a la categoría. En Pagos también hay vales con carrito
       (yayo) y no tiene sentido pedir borrar un yayo para ver otro. */
    if ((action === "open-eegsa" || action === "open-empagua") && state.cart.some((item) => !isSvcKey(item.productKey))) {
      state.svcCartGate = { next: action === "open-eegsa" ? "eegsa" : "empagua" };
      return render({ keepScroll: true });
    }

    /* ── Pago de servicios · EEGSA y EMPAGUA ── */
    if (action === "open-eegsa") return openEegsa();
    if (action === "open-empagua") return openEmpagua();

    if (action === "menu:reminders" || action === "svc-open-reminders") {
      state.sheet = null;
      return leavePurchase("svcreminders");
    }

    /* Tocar un recordatorio, un pago hecho o «Consultar saldo» consulta
       solo. Con factura nueva se ve el saldo; si todavía no toca,
       «¡Estás al día!». */
    if (action === "svc-consult" || action === "svc-consult-typed") {
      if (state.svcLoading) return;
      const corr = action === "svc-consult" ? el.dataset.corr : state.svc.corrInput.trim();
      if (!SVC_CORR_RE.test(corr || "")) return;
      /* De qué proveedor es: el de la cuenta guardada o, con un número
         nuevo, el de la pantalla donde se tecleó (EEGSA o EMPAGUA). */
      const provider = state.svc.accounts[corr] ? svcProviderOf(state.svc.accounts[corr]) : el.dataset.provider || state.svc.provider || "eegsa";
      state.sheet = null;
      state.svcLoading = { corr, provider };
      render({ keepScroll: true });
      clearTimeout(svcLoadingTimer);
      svcLoadingTimer = setTimeout(() => {
        state.svcLoading = null;
        const acc = state.svc.accounts[corr];
        if (acc && svcStatus(state, corr).kind === "aldia") {
          state.sheet = { type: "svcaldia", key: corr };
          return render({ keepScroll: true });
        }
        state.svc.current = { corr, q: acc ? acc.nextBill : SVC_NEW_BILL_OF[provider], isNew: !acc, provider };
        go("svcconsulta");
      }, SVC_LOADING_MS);
      return;
    }

    /* De la consulta al checkout de siempre, con el contacto al que se
       le pagó la última vez. Con otros productos en el carrito, primero
       el modal morado. */
    if (action === "svc-pay") {
      if (!state.svc.current) return;
      if (state.cart.some((item) => !isSvcKey(item.productKey))) {
        state.svcCartGate = { next: "pay" };
        return render({ keepScroll: true });
      }
      return svcStartPay();
    }

    if (action === "svccart-stay") {
      state.svcCartGate = null;
      return render({ keepScroll: true });
    }

    if (action === "svccart-checkout") {
      state.svcCartGate = null;
      state.cart = state.cart.filter((item) => !isSvcKey(item.productKey));
      state.checkoutIndex = 0;
      return go("checkout");
    }

    if (action === "svccart-clear") {
      const next = (state.svcCartGate || {}).next;
      state.svcCartGate = null;
      state.cart = [];
      state.savingsSheet = false;
      state.okyCashEnabled = false;
      state.okyCashApplied = 0;
      state.promo = null;
      state.cashOffByPromo = false;
      if (next === "pay") return svcStartPay();
      if (next === "eegsa") return openEegsa();
      if (next === "empagua") return openEmpagua();
      return go("category", { category: "servicios" });
    }

    if (action === "svc-toggle" || action === "svc-ask-off") {
      const acc = state.svc.accounts[el.dataset.corr];
      if (!acc) return;
      if (acc.reminder) {
        state.sheet = { type: "svcoff", key: acc.corr };
        return render({ keepScroll: true });
      }
      acc.reminder = true;
      svcStamp(state.svc, acc, "onAt");
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "svc-on") {
      const acc = state.svc.accounts[el.dataset.corr];
      if (acc) {
        acc.reminder = true;
        svcStamp(state.svc, acc, "onAt");
        state.svc.flash = acc.corr;
      }
      state.sheet = null;
      render({ keepScroll: true });
      /* Baja (o sube) hasta la card encendida y deja la aureola un momento. */
      const lit = root.querySelector(".reminder-card-molecule.is-flash");
      if (lit) {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        lit.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
      }
      const corr = state.svc.flash;
      setTimeout(() => {
        if (state.svc.flash === corr) state.svc.flash = null;
        root.querySelectorAll(".reminder-card-molecule.is-flash").forEach((c) => c.classList.remove("is-flash"));
      }, 2400);
      return;
    }

    if (action === "svc-off-confirm") {
      const acc = state.svc.accounts[(state.sheet || {}).key];
      if (acc) {
        acc.reminder = false;
        svcStamp(state.svc, acc, "offAt");
      }
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "contact-menu") {
      state.sheet = { type: "contactmenu", key: el.dataset.contact };
      return render({ keepScroll: true });
    }

    if (action === "contact-fav" || action === "contact-mute") {
      const listKey = action === "contact-fav" ? "favContacts" : "mutedContacts";
      const list = state[listKey] || [];
      const key = el.dataset.contact;
      state[listKey] = list.includes(key) ? list.filter((k) => k !== key) : list.concat(key);
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "svc-menu") {
      state.sheet = { type: "svcmenu", key: el.dataset.corr };
      return render({ keepScroll: true });
    }

    if (action === "svc-see-payments") {
      const corr = el.dataset.corr || (state.sheet || {}).key;
      state.sheet = null;
      state.svc.filter = { period: "", corr };
      state.svc.openGroup = null;
      /* A la pantalla del proveedor de esa cuenta (EEGSA o EMPAGUA). */
      const home = svcProviderOf(state.svc.accounts[corr]);
      state.svc.provider = home;
      if (state.screen !== home) return go(home);
      return render({ keepScroll: true });
    }

    if (action === "svc-dot") {
      const carousel = el.closest(".reminder-carousel");
      const viewport = carousel && carousel.querySelector(".reminder-carousel-viewport");
      const cards = carousel ? [...carousel.querySelectorAll(".reminder-card-molecule")] : [];
      const index = Number(el.dataset.index) || 0;
      if (!viewport || !cards[index]) return;
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      viewport.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
      svcPaintDots(carousel, index);
      return;
    }

    if (action === "svc-toggle-group") {
      const group = el.dataset.group;
      const firstHead = root.querySelector("[data-action='svc-toggle-group']");
      const current =
        state.svc.openGroup == null ? (state.svc.filter.corr && firstHead ? [firstHead.dataset.group] : []) : state.svc.openGroup;
      /* Uno abierto a la vez: abrir un grupo cierra el que estaba abierto. */
      state.svc.openGroup = current.includes(group) ? [] : [group];
      return render({ keepScroll: true });
    }

    if (action === "svc-more") {
      const group = el.dataset.group;
      state.svc.shown = { ...state.svc.shown, [group]: "all" };
      /* Solo los recién llegados entran con fundido, y una sola vez. */
      state.svc.justOpened = group;
      render({ keepScroll: true });
      state.svc.justOpened = null;
      /* El foco va al primero de los nuevos: con teclado o lector se
         sigue leyendo donde se quedó. */
      const heads = [...root.querySelectorAll("[data-action='svc-toggle-group']")];
      const head = heads.find((h) => h.dataset.group === group);
      const rows = head ? head.closest(".oky-flow-svc-group").querySelectorAll(".oky-flow-svc-pay") : [];
      if (rows[SVC_PEEK]) rows[SVC_PEEK].focus({ preventScroll: true });
      return;
    }

    if (action === "svc-less") {
      const group = el.dataset.group;
      const { [group]: _drop, ...rest } = state.svc.shown;
      state.svc.shown = rest;
      render({ keepScroll: true });
      /* Al plegarse la lista, la cabecera del grupo queda a la vista. */
      const head = [...root.querySelectorAll("[data-action='svc-toggle-group']")].find((h) => h.dataset.group === group);
      if (head) {
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        head.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        head.focus({ preventScroll: true });
      }
      return;
    }

    if (action === "svc-open-filter") {
      state.sheet = { type: "svcfilter" };
      return render({ keepScroll: true });
    }

    /* Elegir cierra la hoja, como el filtro de Mis compras: si se queda
       abierta, cada repintado la vuelve a animar y parece que se abre
       otra vez. */
    if (action === "svc-pick-filter") {
      state.svc.filter = { ...state.svc.filter, period: el.dataset.value || "" };
      state.svc.openGroup = null;
      state.sheet = null;
      return render({ keepScroll: true });
    }

    if (action === "svc-clear-filter") {
      state.svc.filter = { period: "", corr: "" };
      state.svc.openGroup = null;
      return render({ keepScroll: true });
    }

    if (action === "open-category") {
      /* Entrar a Pagos no pregunta nada: el aviso del carrito sale al
         tocar un proveedor de servicios. */
      return go("category", { category: el.dataset.category || "recargas" });
    }

    if (action === "open-guapdp") {
      const key = el.dataset.product;
      if (!PRODUCTS[key]) return;
      /* La primera visita abre en el monto de arranque; después, en lo
         último que se tecleó. */
      if (state.amounts[key] == null) state.amounts[key] = GUA_VALE_DEFAULT;
      return go("guapdp", { product: key });
    }

    if (action === "open-tigo") {
      if (state.amounts.tigo == null) state.amounts.tigo = TIGO_DEFAULT_AMOUNT;
      return go("tigopdp");
    }

    if (action === "open-filter") {
      state.sheet = { type: "filter" };
      return render();
    }

    if (action === "pick-filter") {
      /* Elegir cierra: una sola decisión, sin botón de aplicar. */
      return setWalletFilter(el.dataset.cat || "");
    }

    if (action === "clear-filter") {
      return setWalletFilter("");
    }

    if (action === "toggle-shared") {
      /* Quitar la marca es lo único que puede confundir —el vale ya se
         mandó— así que eso sí se pregunta. Ponerla es compartirlo: se
         abre la hoja del sistema y la marca la pone el envío, no el
         interruptor, porque cancelar no comparte nada. */
      const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
      if (!state.sharedVouchers.includes(id)) return shareFrom(el);
      state.sheet = { type: "unshare", key: el.dataset.key, unit: Number(el.dataset.unit) || 0 };
      return render();
    }

    if (action === "confirm-unshare") {
      const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
      state.sharedVouchers = state.sharedVouchers.filter((k) => k !== id);
      state.sheet = null;
      return render();
    }

    if (action === "toggle-archived") {
      /* Encenderlo es archivar, y eso se pregunta: saca la tarjeta de su
         sección y conviene decir a dónde va. Apagarlo la devuelve sin
         preguntar, que es deshacer y no decidir. */
      const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
      if (!state.archivedVouchers.includes(id)) {
        state.sheet = { type: "archive", key: el.dataset.key, unit: Number(el.dataset.unit) || 0 };
        return render();
      }
      state.archivedVouchers = state.archivedVouchers.filter((k) => k !== id);
      const scroll = root.querySelector(".oky-flow-scroll");
      const y = scroll ? scroll.scrollTop : 0;
      render();
      const fresh = root.querySelector(".oky-flow-scroll");
      if (fresh) fresh.scrollTop = y;
      return;
    }

    if (action === "ask-archive") {
      /* El aviso sale cada vez que se pulsa Archivar, sea el vale que
         sea: archivar saca la tarjeta de su sección y conviene decir a
         dónde va antes de hacerlo. */
      state.sheet = { type: "archive", key: el.dataset.key, unit: Number(el.dataset.unit) || 0 };
      return render();
    }

    if (action === "confirm-archive") {
      const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
      state.sheet = null;
      return archiveVoucher(id);
    }

    if (action === "unarchive") {
      const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
      state.archivedVouchers = state.archivedVouchers.filter((k) => k !== id);
      const scroll = root.querySelector(".oky-flow-scroll");
      const y = scroll ? scroll.scrollTop : 0;
      render();
      const fresh = root.querySelector(".oky-flow-scroll");
      if (fresh) fresh.scrollTop = y;
      return;
    }

    if (action === "close-sheet") {
      state.sheet = null;
      return render();
    }

    if (action === "wallet-version") {
      /* Cada interruptor es su propuesta: encender una apaga la otra, y
         apagar la encendida devuelve la de casa, que es la 1 —la de
         siempre, por tipo de vale—. */
      const pedida = Number(el.dataset.ver) || 1;
      state.walletVer = state.walletVer === pedida ? 1 : pedida;
      /* Las pestañas de una versión no existen en la otra: si la
         abierta no está en la nueva lista, se cae a la primera que sí
         —OKY Cash se queda, que está en las dos—. Y el filtro se
         suelta, porque las categorías se cuentan sobre otra lista. */
      state.walletFilter = "";
      state.openBeforeFilter = null;
      if (!walletTabsOf(state).some((t) => t.key === state.walletTab)) {
        state.walletTab = walletSectionsOf(state)[0] || "gift";
      }
      state.openGroups = ["activos"];
      state.walletShown = {};
      return render({ keepScroll: true });
    }

    if (action === "wallet-more") {
      /* Se añade la siguiente tanda al final de la pila en vez de
         re-renderizar: así no se pierde el scroll ni parpadea lo que ya
         estaba dibujado. */
      const slot = el.dataset.section;
      const [section, group] = slot.split(":");
      const items = walletGroupDeck(state, section, group);
      const from = state.walletShown[slot] || WALLET_PAGE;
      const to = from + WALLET_PAGE;
      state.walletShown[slot] = to;

      const list = root.querySelector(`[data-stack="${slot}"]`);
      if (list)
        list.insertAdjacentHTML(
          "beforeend",
          items.slice(from, to).map((v) => walletVoucherButton(v, section, group, state)).join(""),
        );
      if (items.length <= to) el.parentElement.remove();
      return;
    }

    if (action === "category-sub") {
      /* Pagos: como en staging, la subcategoría no filtra; marca su
         chip y baja hasta su card, que queda arriba. */
      const key = el.dataset.sub;
      state.params = { ...state.params, sub: key };
      render({ keepScroll: true });
      const target = root.querySelector(`[data-cat-sec="${key}"]`);
      if (target) {
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      }
      return;
    }

    if (action === "wallet-tab") {
      /* El plateu es la navegación principal: cambia de tipo de vale,
         no salta dentro de una lista larga. El filtro se queda atrás
         porque las categorías son de la pestaña que se deja. */
      const key = el.dataset.section;
      if (key === state.walletTab) return;
      state.walletTab = key;
      state.walletFilter = "";
      state.openBeforeFilter = null;
      state.openGroups = key === "cash" ? [] : walletOpenGroups(state, key);
      render();
      const scroll = root.querySelector(".oky-flow-scroll");
      if (scroll) scroll.scrollTop = 0;
      return;
    }

    if (action === "toggle-section") {
      /* Solo una sección abierta a la vez: con dos abiertas hay que
         recorrer una lista entera para llegar a la siguiente cabecera,
         y las tres secciones son la navegación de la pestaña.
         Se pliega en sitio, sin re-renderizar: así la animación corre y
         no se pierde el scroll. */
      const key = el.dataset.section;
      const open = state.openGroups.includes(key);
      state.openGroups = open ? [] : [key];
      root.querySelectorAll('[data-action="toggle-section"]').forEach((head) => {
        const on = state.openGroups.includes(head.dataset.section);
        head.setAttribute("aria-expanded", String(on));
        const panel = head.nextElementSibling;
        if (panel) panel.classList.toggle("is-collapsed", !on);
      });
      return;
    }

    if (action === "copy-code") {
      /* El código no sirve de nada si hay que transcribirlo a mano. */
      const line = el.closest(".prime-card-bottom-line");
      const mark = () => {
        if (!line || line.classList.contains("is-copied")) return;
        line.classList.add("is-copied");
        /* El check suelto no existe en la cara que carga el archivo
           standalone y salía como caja; el circle-check sí, y además
           dice mejor "listo". */
        const glyph = el.querySelector("i");
        const had = glyph && glyph.className;
        if (glyph) glyph.className = "fa-solid fa-circle-check";
        el.style.color = "var(--success-main)";
        /* El verde del número va por estilo directo: la card hereda su
           morado de un contenedor y la hoja tiene varias reglas para
           este valor según la variante de la molécula. */
        const value = line.querySelector(".prime-card-bottom-line-value");
        if (value) value.style.color = "var(--success-main)";
        setTimeout(() => {
          line.classList.remove("is-copied");
          if (glyph && had) glyph.className = had;
          el.style.color = "";
          if (value) value.style.color = "";
        }, 1500);
      };

      const value = el.dataset.value || "";

      /* La API asíncrona falla en cuanto el documento no tiene el foco
         —pasa en WebViews y en pestañas embebidas—, así que hay un plan
         B con el textarea de toda la vida. */
      const legacy = () => {
        const pad = document.createElement("textarea");
        pad.value = value;
        pad.setAttribute("readonly", "");
        pad.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
        document.body.appendChild(pad);
        pad.select();
        pad.setSelectionRange(0, value.length);
        try {
          document.execCommand("copy");
        } catch (error) {
          /* Sin portapapeles no hay nada que confirmar. */
        }
        pad.remove();
        mark();
      };

      if (navigator.clipboard) navigator.clipboard.writeText(value).then(mark, legacy);
      else legacy();
      return;
    }

    if (action === "share") return shareFrom(el);

    /* Compartir: lo piden el interruptor de la card y cualquier botón
       de compartir. Hoja nativa: en iOS y Android abre la del sistema
       —WhatsApp, Mensajes, AirDrop— que es lo que la prueba necesita
       ver. */
    function shareFrom(el) {
      const label = el.dataset.label || "Gift Card";
      const amount = Number(el.dataset.amount) || 0;
      const payload = {
        title: `Gift Card de ${label}`,
        text: `Te comparto una Gift Card de ${label} por ${money(amount)} — OKY`,
        url: location.href,
      };

      /* Solo cuenta como compartido si la hoja llegó a abrirse o si el
         enlace acabó en el portapapeles. Cancelar no comparte nada. */
      const markShared = () => {
        if (!el.dataset.key) return;
        const id = unitId(el.dataset.key, Number(el.dataset.unit) || 0);
        if (state.sharedVouchers.includes(id)) return;
        state.sharedVouchers.push(id);
        const scroll = root.querySelector(".oky-flow-scroll");
        const y = scroll ? scroll.scrollTop : 0;
        render();
        const fresh = root.querySelector(".oky-flow-scroll");
        if (fresh) fresh.scrollTop = y;
      };

      /* El aviso se escribe dentro del botón, así que en el
         interruptor no cabe: ahí el propio interruptor encendiéndose
         ya dice que se compartió. */
      const say = (text, icon = "fa-circle-check") => {
        if (el.classList.contains("oky-flow-switch")) return;
        const before = el.innerHTML;
        el.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>&nbsp;${text}`;
        setTimeout(() => {
          el.innerHTML = before;
        }, 1600);
      };

      /* Plan B cuando no hay hoja nativa: el enlace al portapapeles. */
      const copy = () => {
        const text = `${payload.text} ${payload.url}`;
        const legacy = () => {
          const pad = document.createElement("textarea");
          pad.value = text;
          pad.setAttribute("readonly", "");
          pad.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
          document.body.appendChild(pad);
          pad.select();
          pad.setSelectionRange(0, text.length);
          try {
            document.execCommand("copy");
            say("Copiado");
            pad.remove();
            markShared();
            return;
          } catch (error) {
            say("No se pudo compartir", "fa-circle-exclamation");
          }
          pad.remove();
        };
        if (navigator.clipboard)
          navigator.clipboard.writeText(text).then(() => {
            say("Copiado");
            markShared();
          }, legacy);
        else legacy();
      };

      if (navigator.share) {
        /* Dos fallos distintos: si la persona cierra la hoja no pasa
           nada —AbortError—, pero si el navegador la niega (dentro de un
           iframe sin permiso web-share, por ejemplo) hay que dar salida
           igual en vez de dejar el botón muerto, que es lo que se veía. */
        Promise.resolve()
          .then(() => navigator.share(payload))
          .then(markShared)
          .catch((error) => {
            if (error && error.name === "AbortError") return;
            copy();
          });
        return;
      }

      copy();
      return;
    }

    if (action === "voucher-prev" || action === "voucher-next") {
      const step = action === "voucher-next" ? 1 : -1;
      /* En el acuse la pantalla no cambia —se sigue en "Tus compras"—,
         así que lo que se mueve es el índice de la orden. */
      if (state.screen === "purchases") {
        const order = state.lastOrder;
        const at = clamp(state.orderIndex || 0, 0, Math.max(order.length - 1, 0));
        state.orderIndex = wrap(at + step, order.length);
        return render({ keepScroll: true });
      }
      /* Mismo mazo que pinta la pantalla: la orden si se entró por id,
         el wallet entero si se entró por marca. */
      if (state.params.id) {
        const list = state.lastOrder;
        const at = list.findIndex((p) => p.id === state.params.id);
        const next = list[wrap((at < 0 ? 0 : at) + step, list.length)];
        return go("voucher", { id: next.id }, { push: false });
      }
      const section = state.params.deck || "gift";
      const unit = state.params.unit || 0;
      const list = voucherCarousel(state, section, state.params.key, unit);
      const at = list.findIndex((v) => v.key === state.params.key && v.unit === unit);
      const next = list[wrap((at < 0 ? 0 : at) + step, list.length)];
      /* Abrirlo por el carrusel también lo da por visto. */
      seeVoucher(next.key, next.unit);
      /* En el cajón compartido de usados cada vale lleva la pestaña de
         quien lo compró. */
      const nextDeck =
        V3_ROUTE && section in V3_SELF_TAB && unitGroup(state, next.key, next.unit) === "archivados"
          ? v3DeckOf(state, next.key, next.unit)
          : section;
      return go("voucher", { key: next.key, unit: next.unit, deck: nextDeck }, { push: false });
    }

    if (action === "select-card") {
      state.selectedCard = el.dataset.card;
      return render();
    }

    if (action === "confirm-methods") return goBack();

    if (action === "open-webview" || action === "reload-webview" || action === "open-invoice") {
      clearTimeout(webviewTimer);
      /* La factura usa el mismo webview; recargar no cambia de página. */
      if (action === "open-invoice") {
        const order = el.dataset.order || (state.payDetail && state.detailOrder);
        if (order) state.histOrder = Number(order);
      }
      const kind = action === "open-invoice" ? "invoice" : action === "reload-webview" ? (state.webview || {}).kind : "";
      state.webview = { phase: "loading", fresh: action !== "reload-webview" && !state.webview, kind };
      render({ keepScroll: true });
      /* Un respiro de carga, como una página de verdad. Sin conexión,
         el error. */
      webviewTimer = setTimeout(() => {
        if (!state.webview) return;
        state.webview = { phase: navigator.onLine === false ? "error" : "ready", fresh: false, kind: state.webview.kind };
        render({ keepScroll: true });
      }, 900);
      return;
    }

    if (action === "close-webview") {
      clearTimeout(webviewTimer);
      state.webview = null;
      state.histOrder = null;
      return render({ keepScroll: true });
    }

    if (action === "pay") {
      /* Un segundo toque mientras corre el procesamiento duplicaría
         la compra. */
      if (state.screen === "processing") return;
      return startProcessing();
    }

    /* Double Dash: el recibo por pagar entra y sale de la orden con un
       toque; lo mismo cada producto. Lo agregado va detrás de lo que ya
       se estaba pagando (state.dash.base). */
    if (action === "dash-bill" || action === "dash-pick") {
      const dash = state.dash;
      if (!dash || dash.closing) return;
      const extra = (test) => state.cart.findIndex((item, i) => i >= dash.base && test(item));
      if (action === "dash-bill") {
        const acc = dash.corrs.includes(el.dataset.corr) ? state.svc.accounts[el.dataset.corr] : null;
        if (!acc) return;
        const at = extra((item) => item.corr === acc.corr);
        if (at >= 0) state.cart.splice(at, 1);
        else
          state.cart.push({ productKey: "eegsa", amount: toUsd(acc.nextBill), cashback: 0, quetzales: acc.nextBill, corr: acc.corr, to: acc.contact });
        dash.justAdded = at >= 0 ? null : acc.corr;
      } else {
        const pick = DASH_PICKS.find((p) => p.key === el.dataset.product);
        if (!pick) return;
        const at = extra((item) => item.productKey === pick.key);
        if (at >= 0) state.cart.splice(at, 1);
        else
          state.cart.push(
            pick.q
              ? {
                  productKey: pick.key,
                  amount: toUsd(pick.q),
                  cashback: 0,
                  quetzales: pick.q,
                  /* Demo del pago fallido en el cross: el vale de Domino's
                     sumado aquí falla, y la orden queda mixta (Exitosas /
                     Fallidas), como pasaba con la luz de Byron. */
                  ...(pick.key === DASH_FAIL_PICK ? { fail: true } : {}),
                }
              : { productKey: pick.key, amount: PRODUCTS[pick.key].price, cashback: 0, qty: 1 },
          );
        dash.justAdded = at >= 0 ? null : pick.key;
      }
      render({ keepScroll: true });
      /* Solo el recién llegado entra con fundido, y a la vista. */
      const fresh = root.querySelector(".oky-flow-timeline-row.is-new");
      if (fresh) fresh.scrollIntoView({ block: "nearest" });
      dash.justAdded = null;
      return;
    }

    if (action === "dash-done") return closeDash("button");

    /* Demo del pago fallido (Byron): el modal, corregir y el detalle. */
    if (action === "svc-what") {
      /* Desde el Historial, el ítem que se está mirando; si no, el que
         falló en la última orden. */
      const histP = state.screen === "voucher" && state.params.hist != null ? histFind(state, `${state.params.hist}:${(state.orders.find((o) => o.num === state.params.hist) || { items: [] }).items.findIndex((p) => p.id === state.params.id)}`) : null;
      const failedP = (histP && histP.p) || state.lastOrder.find((p) => p.failed) || {};
      state.sheet = { type: "svcfail", key: failedP.corr || "", product: failedP.corr ? "" : failedP.productKey || "" };
      return render({ keepScroll: true });
    }
    if (action === "svc-fix") {
      const corr = (state.sheet || {}).key || "";
      const product = (state.sheet || {}).product || "";
      state.sheet = null;
      /* Un vale que falló (el Domino's del cross) se corrige en su PDP. */
      if (product && PRODUCTS[product]) {
        if (state.amounts[product] == null) state.amounts[product] = GUA_VALE_DEFAULT;
        return go("guapdp", { product });
      }
      /* De vuelta al campo del número, con el que falló ya escrito para
         corregirlo. */
      state.svc.corrInput = corr;
      state.svc.scrollMemo = null;
      const home = svcProviderOf(state.svc.accounts[corr]);
      state.svc.provider = home;
      return go(home);
    }
    if (action === "svc-pay-detail") {
      state.detailOrder = el.dataset.order ? Number(el.dataset.order) : null;
      state.payDetail = { closing: false, fresh: true };
      render({ keepScroll: true });
      state.payDetail.fresh = false;
      return;
    }
    if (action === "paydetail-back") {
      if (!state.payDetail || state.payDetail.closing) return;
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        state.payDetail = null;
        return render({ keepScroll: true });
      }
      state.payDetail.closing = true;
      render({ keepScroll: true });
      setTimeout(() => {
        state.payDetail = null;
        render({ keepScroll: true });
      }, 260);
      return;
    }
    if (action === "order-tab") {
      state.orderTab = el.dataset.tab === "fallidas" ? "fallidas" : "exitosas";
      return render({ keepScroll: true });
    }

    /* Pausa/play del Double Dash: al pausar se congela el reloj y la
       barra; al reanudar, el inicio se corre lo que duró la pausa. */
    if (action === "dash-pause") {
      const dash = state.dash;
      if (!dash || dash.closing) return;
      if (dash.pausedAt) {
        dash.start += Date.now() - dash.pausedAt;
        dash.pausedAt = 0;
      } else {
        dash.pausedAt = Date.now();
      }
      /* Sin repintar: la barra se congela justo donde va. En pausa queda
         fija en --dash-p; al reanudar, la animación arranca desde ese
         mismo punto (--dash-at), así que no salta ni vuelve al inicio. */
      const paused = Boolean(dash.pausedAt);
      const elapsed = dashElapsed(dash);
      const cta = root.querySelector(".oky-dash-cta");
      if (cta) {
        cta.style.setProperty("--dash-at", `-${elapsed}ms`);
        cta.style.setProperty("--dash-p", String(elapsed / dashWindow(dash)));
      }
      el.closest(".oky-dash-cta-wrap")?.classList.toggle("is-paused", paused);
      const behind = root.querySelector(".oky-dash-behind");
      if (behind) behind.innerHTML = dashBehind(state);
      el.setAttribute("aria-label", paused ? "Reanudar el tiempo" : "Pausar el tiempo");
      el.innerHTML = `<i class="fa-solid ${paused ? "fa-play" : "fa-pause"}" aria-hidden="true"></i>`;
      return;
    }

    /* «Ir atrás» del mini: se aborta y se vuelve al checkout solo con
       lo original (dashBack quita lo agregado). */
    if (action === "dash-back") return dashBack();
    if (action === "dash-mini") return dashMini();
    if (action === "dash-full") return dashFull();
    if (action === "dash-pay-one") {
      const dash = state.dash;
      if (!dash || dash.closing) return;
      /* «Siguiente»: fuera lo que se sumó (todo deseleccionado) y de
         vuelta al modal completo, con una vuelta más corta de 20 s. Se
         paga al terminar el tiempo o con «No, gracias». */
      state.cart.splice(dash.base);
      dash.mini = false;
      dash.windowMs = DASH_RETRY_MS;
      dash.start = Date.now();
      dash.pausedAt = 0;
      return render({ keepScroll: true });
    }

    if (action === "dismiss-celebration") {
      clearTimeout(celebrationTimer);
      go(nextAfterStamp(), {}, { push: false });
      return startAppleGuide();
    }
    if (action === "dismiss-cashwin") return leaveCashWin();
    if (action === "cash-jump") {
      /* El primer movimiento del primer mes es el más reciente. */
      const row = root.querySelector(".oky-flow-history-group > :not(.oky-flow-history-label)");
      if (!row) return;
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      row.classList.remove("is-jump-hint");
      void row.offsetWidth;
      row.classList.add("is-jump-hint");
      row.addEventListener("animationend", () => row.classList.remove("is-jump-hint"), { once: true });
      return;
    }
    if (action === "toggle-order") {
      /* Un movimiento abierto a la vez: con varios acumulados, abrir
         uno cierra el que estaba abierto, igual que las cards del
         Historial. */
      const id = el.dataset.order;
      state.openOrders = state.openOrders.includes(id) ? [] : [id];

      /* render() rehace el contenedor que scrollea, y con él el scroll
         se iba al principio: abrir una orden de agosto devolvía a la
         cabecera. Se guarda la posición y se restaura sobre el nodo
         nuevo, que es otro objeto. */
      const before = root.querySelector(".oky-flow-scroll");
      const y = before ? before.scrollTop : 0;
      render();
      const after = root.querySelector(".oky-flow-scroll");
      if (after) after.scrollTop = y;
      return;
    }

    if (action === "open-redeem") {
      const link = el.closest(".prime-card-bottom-line").querySelector("[data-value]");
      window.open(link.dataset.value, "_blank", "noopener");
      return;
    }
    if (action === "gift-sheet") return openGiftSheet(el.dataset.id);
    if (action === "send-gift") {
      const { id, phone, name } = state.sheet;
      if (!giftPhoneOk(phone)) return;
      state.sentGifts[id] = { phone, name };
      state.sheet = null;
      return go("giftreceived", { unit: Number(id.split("#")[1]) || 0 });
    }
    if (action === "open-gift") {
      state.legalOpen = false;
      return go("voucher", { key: "apple", unit: Number(el.dataset.unit) || 0, deck: "v3comp", received: true });
    }
    if (action === "send-photo") {
      return takeVoucherShot({ brand: el.dataset.label || "", id: el.dataset.id || "" });
    }
    /* Compartir el recibo: la misma captura y hoja de compartir del
       vale, con su propio mensaje y el enlace al recibo. */
    if (action === "share-invoice") {
      const receipt = orderView(state).lastReceipt;
      if (!receipt) return;
      return takeVoucherShot({ invoice: receipt.order });
    }
    if (action === "close-order-voucher") {
      /* La X vuelve a la pila de la orden sin repetir la celebración. */
      return go("purchases", {}, { push: false });
    }
    if (action === "open-purchase") {
      /* Callarla vale para el vale que estabas mirando, no para el
         resto: en uno nuevo vuelve a ofrecerse. */
      state.claritaMuted = false;
      go("voucher", { id: el.dataset.id });
      return startAppleGuide();
    }
    if (action === "open-voucher") {
      const key = el.dataset.key;
      const unit = Number(el.dataset.unit) || 0;
      state.claritaMuted = false;
      seeVoucher(key, unit);
      state.legalOpen = false;
      return go("voucher", { key, unit, deck: el.dataset.deck || "gift" });
    }

    if (action === "decision-self") {
      const svcSheet = Boolean(state.sheet && state.sheet.svc);
      state.sheet = null;
      /* La racha de «Para mí» es de las compras de USA: pagarse la luz
         no la mueve. */
      if (!svcSheet) state.selfStreak = (state.selfStreak || 0) + 1;
      state.recipient = "Para mí";
      state.recipientMarket = svcSheet ? "gua" : "usa";
      /* push:false deja el modal fuera del historial: "atrás" desde el
         checkout vuelve al PDP, no al modal. */
      return go("checkout", {}, { push: false });
    }
  });

  /* Mientras el dedo está sobre el slider se enciende la burbuja con el
     monto en vivo y la aureola del grip; al soltar, se apagan. */
  root.addEventListener("pointerdown", (event) => {
    const slider = event.target.closest(".slider-range");
    if (!slider) return;
    const atom = slider.closest(".slider-atom");
    if (atom) atom.classList.add("is-dragging");
  });

  ["pointerup", "pointercancel"].forEach((type) => {
    window.addEventListener(type, () => {
      root.querySelectorAll(".slider-atom.is-dragging").forEach((atom) => atom.classList.remove("is-dragging"));
    });
  });

  /* Aviso de cambio de tramo en la PDP. Cuando el monto tecleado entra
     o sale de la banda del 20%, la barra lo dice un momento —como el
     "Promo terminada" del reloj— y luego vuelve a la cifra: el ribbon
     ya cambió de color, pero lo que hace falta saber es por qué. */
  const TIER_HINT_WAIT_MS = 450;
  const TIER_HINT_MS = 2400;
  const tierHint = { from: null, wait: null, restore: null };

  function clearTierHint() {
    clearTimeout(tierHint.wait);
    clearTimeout(tierHint.restore);
    tierHint.wait = null;
    tierHint.restore = null;
    root.querySelectorAll(".saving-bar.is-hinting").forEach((el) => el.classList.remove("is-hinting"));
  }

  function showTierHint(bar, tier, cashback) {
    const copy = bar.querySelector(".saving-bar-copy span");
    const chip = bar.querySelector(".saving-bar-timer");
    if (!copy) return;
    const promo = tier.bar === "is-tier-promo";
    /* La banda sale de getTier: más de $50 y hasta $200. */
    copy.innerHTML = promo
      ? `<i class="fa-solid fa-arrow-trend-up" aria-hidden="true"></i>&nbsp;Con este monto ganas <strong>20%</strong>`
      : `El <strong>20%</strong> es de <strong>$51 a $200</strong>`;
    if (chip) chip.hidden = true;
    bar.classList.remove("is-hinting");
    void bar.offsetWidth;
    bar.classList.add("is-hinting");
    tierHint.restore = setTimeout(() => {
      tierHint.restore = null;
      copy.innerHTML = `Gana <strong>${money(cashback)}</strong> de <strong>OKY Cash</strong>`;
      if (chip) chip.hidden = !promo;
      bar.classList.remove("is-hinting");
      void bar.offsetWidth;
      bar.classList.add("is-hinting");
      setTimeout(() => bar.classList.remove("is-hinting"), 520);
    }, TIER_HINT_MS);
  }

  /* Monto del PDP: se parchean solo los nodos afectados para no
     perder el foco del input en cada tecla. */
  /* Repinta solo lo que cambia al escribir en el buscador: el campo se
     queda donde está, con su foco y su borde morado. */
  function paintSearch() {
    const results = root.querySelector("[data-role='search-results']");
    if (results) results.innerHTML = searchResults(state);
    const input = root.querySelector("#oky-search");
    const has = Boolean(state.searchQuery);
    if (input) {
      input.classList.toggle("search-input-hasvalue", has);
      input.classList.toggle("search-input-empty", !has);
    }
    const clear = root.querySelector(".oky-flow-search-clear");
    if (clear) clear.hidden = !has;
  }

  /* Enter en el correlativo consulta, igual que la flecha del campo. */
  /* Los enlaces legales son texto con role=button: Enter y espacio los
     abren, y Escape cierra el modal. */
  if (APPLE_ROUTE) {
    root.addEventListener("input", (event) => {
      const input = event.target.closest("[data-action='input-gift']");
      if (!input || !state.sheet || state.sheet.type !== "gift") return;
      state.sheet[input.dataset.field] = input.value;
      root.querySelector(".oky-gift-send").disabled = !giftPhoneOk(state.sheet.phone);
    });
    root.addEventListener("keydown", (event) => {
      const link = event.target.closest && event.target.closest("[data-action='open-legal']");
      if (link && link.tagName !== "BUTTON" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        link.click();
      } else if (event.key === "Escape" && state.sheet && ["legal", "gift"].includes(state.sheet.type)) {
        state.sheet = null;
        render({ keepScroll: true });
      }
    });
  }

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !event.target.closest || !event.target.closest("[data-action='input-corr']")) return;
    const go = root.querySelector("[data-role='corr-cta']");
    if (go && !go.disabled) {
      event.preventDefault();
      go.click();
    }
  });

  /* Al deslizar el carrusel de recordatorios, el punto sigue a la card. */
  root.addEventListener(
    "scroll",
    (event) => {
      const viewport = event.target;
      if (!viewport.classList || !viewport.classList.contains("reminder-carousel-viewport")) return;
      const cards = viewport.querySelectorAll(".reminder-card-molecule");
      if (cards.length < 2) return;
      const step = cards[1].offsetLeft - cards[0].offsetLeft || 1;
      const max = viewport.scrollWidth - viewport.clientWidth;
      /* Al tope derecho manda la última, aunque no llegue a alinearse. */
      const index = viewport.scrollLeft >= max - 2 ? cards.length - 1 : Math.round(viewport.scrollLeft / step);
      svcPaintDots(viewport.closest(".reminder-carousel"), Math.min(index, cards.length - 1));
    },
    true,
  );

  root.addEventListener("input", (event) => {
    /* El correlativo se repinta a mano, como el código promo: un render
       completo recrearía el input y se perdería el foco. */
    const corrInput = event.target.closest("[data-action='input-corr']");
    if (corrInput) {
      const digits = corrInput.value.replace(/\D/g, "").slice(0, 10);
      if (digits !== corrInput.value) corrInput.value = digits;
      state.svc.corrInput = digits;
      const has = digits.length > 0;
      corrInput.classList.toggle("input-dinamic-hasvalue", has);
      corrInput.classList.toggle("input-dinamic-empty", !has);
      const label = root.querySelector("#oky-corr-label");
      if (label) {
        label.classList.toggle("is-floating", has);
        /* Vacío invita a escribir; flotando, nombra el dato. */
        label.textContent = has ? corrInput.dataset.labelFull || "Número correlativo" : corrInput.dataset.labelEmpty || "Ingresar número correlativo";
      }
      const cta = root.querySelector("[data-role='corr-cta']");
      if (cta) cta.disabled = !SVC_CORR_RE.test(digits);
      return;
    }

    const searchInput = event.target.closest("[data-action='input-search']");
    if (searchInput) {
      state.searchQuery = searchInput.value;
      paintSearch();
      return;
    }

    /* El campo del código se repinta a mano: un render completo
       recrearía el input y se perdería el foco a la primera letra. */
    const promoInput = event.target.closest("[data-action='input-promo']");
    if (promoInput) {
      state.promoDraft = promoInput.value;
      state.promoError = false;
      const has = promoInput.value.trim().length > 0;
      promoInput.classList.toggle("input-dinamic-hasvalue", has);
      promoInput.classList.toggle("input-dinamic-empty", !has);
      const label = root.querySelector("#oky-promo-label");
      if (label) label.classList.toggle("is-floating", has);
      const error = root.querySelector(".oky-flow-promosheet-error");
      if (error) error.classList.add("is-hidden");
      const cta = root.querySelector("[data-action='apply-promo']");
      if (cta) cta.disabled = !has;
      return;
    }

    /* El slider de Tigo va por el listener de input, no por el de
       click: se arrastra. */
    const slider = event.target.closest("[data-action='tigo-amount']");
    if (slider) {
      const value = Number(slider.value) || TIGO_DEFAULT_AMOUNT;
      state.amounts.tigo = value;
      const atom = slider.closest(".slider-atom");
      if (atom) {
        const pct = ((value - PRODUCTS.tigo.min) / (PRODUCTS.tigo.max - PRODUCTS.tigo.min)) * 100;
        atom.style.setProperty("--slider-progress", `${pct}%`);
        atom.style.setProperty("--slider-frac", String(pct / 100));
        const bubble = atom.querySelector("[data-role='tigo-bubble']");
        if (bubble) bubble.textContent = `$ ${value}`;
      }
      const big = root.querySelector(".oky-flow-gua-pdp .middle-card-amount");
      if (big) big.textContent = String(value);
      const sub = root.querySelector("[data-role='tigo-subtotal']");
      if (sub) sub.textContent = money(value);

      /* Editando desde el carrito: en cuanto el monto deja de ser el
         guardado, "Ver carrito" pasa a "Actualizar". */
      const ctaRow = root.querySelector(".oky-flow-dock .summary-cta-row");
      const saved = state.cart.find((item) => item.productKey === "tigo");
      if (ctaRow && saved) {
        ctaRow.innerHTML =
          saved.amount === value
            ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
            : `<button class="btn btn-primary summary-btn" data-action="add-to-cart" data-product="tigo"
                 type="button">Actualizar</button>`;
      }
      return;
    }

    const amountInput = event.target.closest("[data-action='input-amount']");
    if (amountInput) {
      const product = PRODUCTS[amountInput.dataset.product];

      /* Campo de moneda: solo dígitos y como mucho dos decimales.
         El valor se reescribe únicamente si el saneo cambió algo,
         para no mover el cursor mientras se teclea. */
      const clean = String(amountInput.value)
        .replace(/[^\d.]/g, "")
        .replace(/\.(?=.*\.)/g, "")
        .replace(/^(\d*\.\d{0,2}).*$/, "$1");
      if (clean !== amountInput.value) amountInput.value = clean;

      const amount = clamp(Number(clean) || 0, 0, product.max);
      state.amounts[product.key] = amount;

      const tier = getTier(amount, product, state.promoLive);
      const cashback = amount * tier.rate;

      const bigEl = root.querySelector(".middle-card-amount");
      if (bigEl) bigEl.textContent = product.quetzal ? bigQuetzal(amount) : bigAmount(amount);

      /* Cualquier tecla corta el aviso que estuviera puesto: lo que
         manda es el monto nuevo. */
      clearTierHint();

      const ribbon = root.querySelector(".oky-flow-ribbon-slot .discount-ribbon-wrap");
      const prevRibbon = ribbon && ribbon.classList.contains("is-tier-promo") ? "is-tier-promo" : "is-tier-base";
      const retier = TEST_FEATURES.tierHint && Boolean(ribbon && tier.ribbon && tier.ribbon !== prevRibbon);
      if (ribbon) {
        /* Si el monto cruza de tramo, el ribbon hace el mismo relevo
           que cuando arranca o vence la promo: el viejo se disuelve
           encima y el nuevo da un salto. Cambiar el color a secas no se
           notaba con la vista puesta en el campo. */
        if (retier) {
          const leaving = ribbon.cloneNode(true);
          leaving.classList.remove("is-bumped");
          leaving.classList.add("is-leaving");
          leaving.setAttribute("aria-hidden", "true");
          ribbon.parentNode.appendChild(leaving);
          setTimeout(() => leaving.remove(), PROMO_CROSS_MS);
          ribbon.classList.remove("is-bumped");
          void ribbon.offsetWidth;
          ribbon.classList.add("is-bumped");
          setTimeout(() => ribbon.classList.remove("is-bumped"), PROMO_BUMP_DELAY_MS + PROMO_BUMP_MS);
        }
        ribbon.classList.remove("is-tier-base", "is-tier-promo");
        ribbon.classList.add(tier.ribbon);
        ribbon.querySelector(".discount-ribbon-text").textContent = `Gana ${Math.round(tier.rate * 100)}%`;
      }

      /* Con estatus de campaña de muestra («Ya enviaste 5 de 5» o
         «¡Quedan pocas!») la barra no cuenta el cashback: no se toca. */
      const campaignBar = CAMPAIGN_DEMO.used.has(product.key) || CAMPAIGN_DEMO.fewLeft.has(product.key);
      const bar = campaignBar ? null : root.querySelector(".saving-bar");
      if (bar) {
        const promoTier = tier.bar === "is-tier-promo";
        if (retier) {
          /* La barra pasa de un color al otro en vez de saltar, igual
             que al asentarse después de "Promo terminada". */
          bar.style.setProperty("--retier-from", getComputedStyle(bar).backgroundColor);
          bar.classList.remove("is-retier");
          void bar.offsetWidth;
          bar.classList.add("is-retier");
          setTimeout(() => bar.classList.remove("is-retier"), 600);
          if (tierHint.from == null) tierHint.from = prevRibbon;
        }
        bar.classList.toggle("is-tier-promo", promoTier);
        bar.querySelector(".saving-bar-copy span").innerHTML =
          `Gana <strong>${money(cashback)}</strong> de <strong>OKY Cash</strong>`;
        /* El aviso sale cuando se deja de teclear: escribiendo "40"
           sobre "51" el tramo cambia en la primera tecla y no tiene
           sentido avisar a cada una. Si se vuelve al tramo de antes,
           no hay nada que contar. */
        if (tierHint.from != null) {
          tierHint.wait = setTimeout(() => {
            const from = tierHint.from;
            tierHint.from = null;
            if (from === tier.ribbon) return;
            showTierHint(bar, tier, cashback);
          }, TIER_HINT_WAIT_MS);
        }
        /* El reloj solo vale para el 20%, que es el tier que se cae
           cuando se acaba el tiempo. Tecleando por encima del tramo la
           barra volvía al aqua pero el reloj se quedaba puesto: aquí no
           se vuelve a dibujar la pantalla, se parchea, y a nadie le
           tocaba quitarlo. */
        const chip = bar.querySelector(".saving-bar-timer");
        if (chip) chip.hidden = !promoTier;
      }

      const subtotal = root.querySelector("[data-role='pdp-subtotal']");
      if (subtotal) subtotal.textContent = money(product.quetzal ? toUsd(amount) : amount);

      /* El CTA se reescribe solo: si el vale ya está en el carrito y el
         monto cambió, pasa de "Ver carrito" a "Actualizar". Se toca
         nada más esa fila para no perder el foco del campo. */
      const ctaRow = root.querySelector(".summary-cta-row");
      const inCartNow = state.cart.find((item) => item.productKey === product.key);
      if (ctaRow && inCartNow) {
        /* En las marcas de Guatemala lo que se compara es lo tecleado,
           que son quetzales; el carrito guarda su equivalente en
           dólares. */
        const inCartValue = product.quetzal ? inCartNow.quetzales : inCartNow.amount;
        ctaRow.innerHTML =
          inCartValue === amount
            ? `<button class="btn btn-primary summary-btn" data-action="open-cart" type="button">Ver carrito</button>`
            : `<button class="btn btn-primary summary-btn" data-action="add-to-cart" data-product="${product.key}"
                 type="button" ${amountOk(product, amount) ? "" : "disabled"}>Actualizar</button>`;
      } else {
        const addBtn = root.querySelector("[data-action='add-to-cart']");
        if (addBtn) addBtn.disabled = !amountOk(product, amount);
      }
      return;
    }

  });

  /* Reloj de la promo. Cada segundo solo se reescribe el texto del
     ribbon —re-renderizar entero robaría el foco del campo de monto—
     y al llegar a cero se hace un render completo para que ribbons,
     saving bars y el carrito recalculen con el 5%. */
  let promoTick = Date.now();
  /* El último segundo en el que se sacudió, para no repetirlo si el
     intervalo cae dos veces dentro del mismo segundo. */
  let promoShakeAt = null;
  setInterval(() => {
    const now = Date.now();
    const elapsed = now - promoTick;
    promoTick = now;

    if (!state.promoLive) return;

    /* En pausa el vencimiento se corre hacia adelante lo mismo que
       avanzó el reloj, así que lo que queda no se mueve. */
    if (promoPaused(state)) {
      state.promoEndsAt += elapsed;
      return;
    }

    const left = state.promoEndsAt - now;
    if (left > 0) {
      /* El reloj ya no está solo en el home: el PDP lleva su versión
         mínima. Cada uno declara cómo quiere el texto. */
      /* Cada medio minuto el reloj se sacude: bajando en silencio no
         se hace notar, y la prueba quiere ver qué hace la persona con
         el tiempo encima. El aviso se salta el último tramo, que ya va
         a vencer de todas formas. */
      const secs = Math.ceil(left / 1000);
      const shake = secs > 0 && secs % 30 === 0 && secs !== promoShakeAt;
      if (shake) promoShakeAt = secs;

      root.querySelectorAll("[data-role='promo-countdown']").forEach((label) => {
        label.textContent =
          label.dataset.format === "short"
            ? countdownLabel(left)
            : `Termina en ${countdownLabel(left)}`;
        if (!shake) return;
        const ribbon = label.closest(".super-ribbon") || label;
        ribbon.classList.remove("is-shaking");
        /* Releer el layout reinicia la animación si ya estaba puesta. */
        void ribbon.offsetWidth;
        ribbon.classList.add("is-shaking");
        setTimeout(() => ribbon.classList.remove("is-shaking"), 720);
      });
      return;
    }

    state.promoLive = false;

    /* Nike y Lyft arrancan en $51 porque ese monto entra en la banda
       del 20%; sin promo esa banda ya no existe y el PDP tiene que
       abrir en los mismos $5 que el resto de marcas. Solo se cambia si
       el monto sigue siendo el de fábrica: si la persona escribió otro,
       es suyo y no se le toca. */
    PROMO_PRODUCTS.forEach((key) => {
      if (state.amounts[key] === PROMO_DEFAULT_AMOUNT) state.amounts[key] = BRAND_DEFAULT_AMOUNT;
    });

    /* Lo que ya está en el carrito también pierde el 20%: es
       justamente lo que la prueba quiere ver. */
    state.cart = state.cart.map((item) => ({
      ...item,
      cashback: item.amount * getTier(item.amount, PRODUCTS[item.productKey], false).rate,
    }));

    /* El aviso dura lo que tarda en leerse; después el strip se asienta
       en su ribbon normal. promoEnded es solo ese aviso y se apaga con
       él; que la promo ya se gastó lo recuerda promoSpent, que no se
       apaga nunca. */
    state.promoSpent = true;
    state.promoEnded = true;
    render({ keepScroll: true });
    setTimeout(() => {
      state.promoEnded = false;
      /* Marca la pasada en la que el aqua entra desde el rojo; se apaga
         enseguida para que un render posterior no repita la animación. */
      state.promoSettling = true;
      render({ keepScroll: true });
      setTimeout(() => {
        state.promoSettling = false;
      }, 600);
    }, 2400);
  }, 1000);

  /* Quien entra por el enlace directo de USA no pasa por la
     presentación, así que nadie pondría el reloj en marcha: se arranca
     al rato de montar. Entrando por el folder manda la presentación,
     que lo arranca al final. */
  if (state.screen === "home") {
    /* Abriendo directamente en USA, USA ya se enseñó: volver por el
       folder no vuelve a presentarla. */
    state.usaSeen = true;
    armPromoIdle();
  }

  render();
}
