import type { BusinessSettings, PortfolioItem, Service, SiteContent } from "./types";

/**
 * Seed content. Everything here is PROPOSED and must be confirmed with the
 * business owner before launch (see LAUNCH_CHECKLIST.md). Service copy is
 * intentionally generic: no materials, finishes, minimums, prices or
 * production times are stated.
 */

export const defaultSettings: BusinessSettings = {
  name: { value: "Impresos de Puerto Rico", confirmed: false },
  address: {
    value: { street: "621 Calle del Parque", city: "San Juan", region: "PR", postalCode: "", country: "US" },
    confirmed: false,
  },
  phone: { value: { display: "787-727-0680", e164: "+17877270680" }, confirmed: false },
  email: { value: "", confirmed: false },
  whatsapp: { enabled: false, confirmed: false, e164: "" },
  hours: {
    confirmed: false,
    days: (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const).map((day) => ({ day, closed: false, open: "", close: "" })),
    note: { es: "", en: "" },
  },
  pickup: { es: "", en: "" },
  about: {
    intro: {
      es: "Impresos de Puerto Rico es una imprenta en San Juan. Trabajamos contigo para convertir tus ideas y archivos en piezas impresas para tu negocio, tu evento o tu proyecto personal.",
      en: "Impresos de Puerto Rico is a print shop in San Juan. We work with you to turn your ideas and files into printed pieces for your business, your event or your personal project.",
    },
    story: { es: "", en: "" },
    storyPublished: false,
  },
  social: { instagram: "", facebook: "" },
  policies: { faqs: [] },
};

type S = Omit<Service, "order" | "status" | "specs">;

const proposed: S[] = [
  {
    id: "business-cards",
    slug: { es: "tarjetas-de-presentacion", en: "business-cards" },
    name: { es: "Tarjetas de presentación", en: "Business cards" },
    summary: {
      es: "Tu nombre, tu marca y tus datos, listos para entregar en mano.",
      en: "Your name, your brand and your details, ready to hand over.",
    },
    description: {
      es: "Tarjetas con tu información de contacto y la identidad de tu negocio. Puedes traer tu diseño listo o contarnos lo que necesitas y te orientamos.",
      en: "Cards with your contact information and your business identity. Bring a finished design, or tell us what you need and we'll guide you.",
    },
    uses: {
      es: ["Reuniones y citas con clientes", "Ferias, eventos y networking", "Acompañar entregas y pedidos"],
      en: ["Client meetings and appointments", "Fairs, events and networking", "Including with orders and deliveries"],
    },
    art: "business-cards",
  },
  {
    id: "flyers-brochures",
    slug: { es: "flyers-y-brochures", en: "flyers-and-brochures" },
    name: { es: "Flyers y brochures", en: "Flyers & brochures" },
    summary: {
      es: "Para anunciar, informar y repartir: tu mensaje en una hoja.",
      en: "To announce, inform and hand out: your message on a sheet.",
    },
    description: {
      es: "Hojas sueltas y brochures para promociones, eventos, menús de servicios o información de tu negocio.",
      en: "Single sheets and brochures for promotions, events, service lists or information about your business.",
    },
    uses: {
      es: ["Promociones y ofertas", "Eventos y actividades", "Información de servicios"],
      en: ["Promotions and offers", "Events and activities", "Service information"],
    },
    art: "flyers",
  },
  {
    id: "posters",
    slug: { es: "afiches", en: "posters" },
    name: { es: "Afiches", en: "Posters" },
    summary: {
      es: "Formato grande para que tu anuncio se vea de lejos.",
      en: "Large format so your announcement is seen from afar.",
    },
    description: {
      es: "Afiches para vitrinas, eventos, exhibiciones o decoración. Cuéntanos el tamaño y el uso, y te ayudamos con el resto.",
      en: "Posters for storefronts, events, exhibitions or décor. Tell us the size and purpose, and we'll help with the rest.",
    },
    uses: {
      es: ["Vitrinas y escaparates", "Conciertos y eventos", "Exhibiciones y arte"],
      en: ["Storefront windows", "Concerts and events", "Exhibitions and art"],
    },
    art: "posters",
  },
  {
    id: "menus",
    slug: { es: "menus", en: "menus" },
    name: { es: "Menús", en: "Menus" },
    summary: {
      es: "Para restaurantes, cafés, food trucks y eventos.",
      en: "For restaurants, cafés, food trucks and events.",
    },
    description: {
      es: "Menús para mesa, mostrador o para llevar. Trae tu arte o tu lista de platos y precios y conversamos sobre el formato.",
      en: "Table, counter and takeout menus. Bring your artwork or your list of dishes and prices, and we'll talk through the format.",
    },
    uses: {
      es: ["Menús de mesa", "Menús para llevar", "Eventos y catering"],
      en: ["Table menus", "Takeout menus", "Events and catering"],
    },
    art: "menus",
  },
  {
    id: "stickers-labels",
    slug: { es: "stickers-y-etiquetas", en: "stickers-and-labels" },
    name: { es: "Stickers y etiquetas", en: "Stickers & labels" },
    summary: {
      es: "Para tus productos, empaques y tu marca.",
      en: "For your products, packaging and brand.",
    },
    description: {
      es: "Stickers y etiquetas para identificar productos, sellar empaques o promocionar tu marca.",
      en: "Stickers and labels to identify products, seal packaging or promote your brand.",
    },
    uses: {
      es: ["Etiquetas de producto", "Empaques y bolsas", "Promoción de marca"],
      en: ["Product labels", "Packaging and bags", "Brand promotion"],
    },
    art: "stickers",
  },
  {
    id: "stationery",
    slug: { es: "papeleria-comercial", en: "business-stationery" },
    name: { es: "Papelería comercial", en: "Business stationery" },
    summary: {
      es: "Cartas, sobres y formularios con la imagen de tu negocio.",
      en: "Letterhead, envelopes and forms with your business identity.",
    },
    description: {
      es: "Papelería para el día a día de tu negocio: papel timbrado, sobres, facturas, recibos y otros formularios.",
      en: "Everyday business stationery: letterhead, envelopes, invoices, receipts and other forms.",
    },
    uses: {
      es: ["Papel timbrado y sobres", "Facturas y recibos", "Formularios de oficina"],
      en: ["Letterhead and envelopes", "Invoices and receipts", "Office forms"],
    },
    art: "stationery",
  },
  {
    id: "invitations",
    slug: { es: "invitaciones", en: "invitations" },
    name: { es: "Invitaciones", en: "Invitations" },
    summary: {
      es: "Bodas, cumpleaños, bautizos y celebraciones.",
      en: "Weddings, birthdays, baptisms and celebrations.",
    },
    description: {
      es: "Invitaciones y piezas para tus celebraciones. Comparte tu idea, tu arte o tu inspiración y te ayudamos a llevarla al papel.",
      en: "Invitations and pieces for your celebrations. Share your idea, artwork or inspiration and we'll help bring it to paper.",
    },
    uses: {
      es: ["Bodas y quinceañeros", "Cumpleaños y baby showers", "Bautizos y graduaciones"],
      en: ["Weddings and quinceañeras", "Birthdays and baby showers", "Baptisms and graduations"],
    },
    art: "invitations",
  },
  {
    id: "signs-banners",
    slug: { es: "rotulos-y-banners", en: "signs-and-banners" },
    name: { es: "Rótulos y banners", en: "Signs & banners" },
    summary: {
      es: "Para tu local, tu evento o tu próxima apertura.",
      en: "For your storefront, your event or your next opening.",
    },
    description: {
      es: "Rótulos y banners para identificar tu negocio, anunciar una apertura o acompañar un evento.",
      en: "Signs and banners to identify your business, announce an opening or accompany an event.",
    },
    uses: {
      es: ["Fachadas y locales", "Aperturas y ventas especiales", "Ferias y eventos"],
      en: ["Storefronts", "Openings and special sales", "Fairs and events"],
    },
    art: "signs",
  },
];

export const defaultServices: Service[] = proposed.map((s, i) => ({ ...s, status: "proposed", specs: [], order: i + 1 }));

const ill = (
  id: string,
  serviceId: string,
  art: PortfolioItem["art"],
  title: PortfolioItem["title"],
  description: PortfolioItem["description"],
  alt: PortfolioItem["alt"],
  order: number,
): PortfolioItem => ({ id, kind: "illustrative", serviceId, art, title, description, alt, permissionConfirmed: false, published: true, order });

/** Illustrative mockups only. These are NOT customer work and are labeled as such everywhere. */
export const defaultPortfolio: PortfolioItem[] = [
  ill("ill-cards", "business-cards", "business-cards",
    { es: "Tarjetas — composición tipográfica", en: "Cards — typographic study" },
    { es: "Ilustración de muestra de una tarjeta de presentación a dos caras.", en: "Sample illustration of a two-sided business card." },
    { es: "Ilustración de dos tarjetas de presentación superpuestas con tipografía negra y un acento azul.", en: "Illustration of two overlapping business cards with black type and a blue accent." }, 1),
  ill("ill-poster", "posters", "posters",
    { es: "Afiche — tipografía a gran escala", en: "Poster — large-scale type" },
    { es: "Ilustración de muestra de un afiche con tipografía de gran formato.", en: "Sample illustration of a poster with large-format type." },
    { es: "Ilustración de un afiche vertical con un número grande y líneas finas.", en: "Illustration of a vertical poster with a large numeral and fine rules." }, 2),
  ill("ill-menu", "menus", "menus",
    { es: "Menú — café", en: "Menu — café" },
    { es: "Ilustración de muestra de un menú de una página.", en: "Sample illustration of a single-page menu." },
    { es: "Ilustración de un menú impreso con títulos en serif y líneas de platos.", en: "Illustration of a printed menu with serif headings and lines of dishes." }, 3),
  ill("ill-stickers", "stickers-labels", "stickers",
    { es: "Hoja de stickers", en: "Sticker sheet" },
    { es: "Ilustración de muestra de una hoja de stickers con cortes.", en: "Sample illustration of a sticker sheet with cut lines." },
    { es: "Ilustración de una hoja con stickers redondos y rectangulares marcados con líneas de corte.", en: "Illustration of a sheet of round and rectangular stickers marked with cut lines." }, 4),
  ill("ill-invite", "invitations", "invitations",
    { es: "Invitación y sobre", en: "Invitation & envelope" },
    { es: "Ilustración de muestra de una invitación con su sobre.", en: "Sample illustration of an invitation with its envelope." },
    { es: "Ilustración de una invitación color papel sobre un sobre con forro azul.", en: "Illustration of a paper-colored invitation on an envelope with a blue liner." }, 5),
  ill("ill-flyer", "flyers-brochures", "flyers",
    { es: "Flyer y brochure", en: "Flyer & brochure" },
    { es: "Ilustración de muestra de un flyer y un brochure doblado.", en: "Sample illustration of a flyer and a folded brochure." },
    { es: "Ilustración de un flyer junto a un brochure de tres paneles.", en: "Illustration of a flyer next to a three-panel brochure." }, 6),
  ill("ill-stationery", "stationery", "stationery",
    { es: "Papel timbrado y sobre", en: "Letterhead & envelope" },
    { es: "Ilustración de muestra de papelería comercial.", en: "Sample illustration of business stationery." },
    { es: "Ilustración de una hoja de papel timbrado y un sobre.", en: "Illustration of a letterhead sheet and an envelope." }, 7),
  ill("ill-banner", "signs-banners", "signs",
    { es: "Banner — apertura", en: "Banner — opening" },
    { es: "Ilustración de muestra de un banner horizontal.", en: "Sample illustration of a horizontal banner." },
    { es: "Ilustración de un banner horizontal con ojales y tipografía grande.", en: "Illustration of a horizontal banner with grommets and large type." }, 8),
];

export const defaultContent: SiteContent = {
  settings: defaultSettings,
  services: defaultServices,
  portfolio: defaultPortfolio,
};
