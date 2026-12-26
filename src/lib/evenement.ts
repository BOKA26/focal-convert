/** « samedi 26 juin 2027 à 20h » — l'heure affichée est toujours celle d'Abidjan. */
export const dateLisible = (iso?: string | null) => {
  if (!iso) return "Date à confirmer";
  const d = new Date(iso);
  const jour = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Abidjan" });
  const heure = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" }).replace(":", "h").replace(/h00$/, "h");
  return `${jour} à ${heure}`;
};
