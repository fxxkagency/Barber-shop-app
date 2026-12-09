import type { BusinessSettings } from "./content/types";

export const fullAddress = (s: BusinessSettings) => {
  const a = s.address.value;
  return [a.street, a.city, a.postalCode ? `PR ${a.postalCode}` : "Puerto Rico"].filter(Boolean).join(", ");
};
export const telHref = (s: BusinessSettings) => `tel:${s.phone.value.e164}`;
export const mapsLinks = (s: BusinessSettings) => {
  const q = encodeURIComponent(`${s.name.value}, ${fullAddress(s)}`);
  const addr = encodeURIComponent(fullAddress(s));
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    apple: `https://maps.apple.com/?daddr=${addr}`,
    waze: `https://waze.com/ul?q=${addr}&navigate=yes`,
    embed: `https://www.google.com/maps?q=${addr}&output=embed`,
  };
};
export const whatsappHref = (s: BusinessSettings) =>
  s.whatsapp.enabled && s.whatsapp.confirmed && s.whatsapp.e164 ? `https://wa.me/${s.whatsapp.e164.replace(/\D/g, "")}` : null;
