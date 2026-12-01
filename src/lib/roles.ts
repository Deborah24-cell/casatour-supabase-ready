export type Role = "voyageur" | "professionnel" | "moderateur" | "administrateur";

export const roles: Record<Role, { label: string }> = {
  voyageur: { label: "Voyageur" },
  professionnel: { label: "Professionnel" },
  moderateur: { label: "Modérateur" },
  administrateur: { label: "Administrateur" },
};

export function normaliserRole(raw: string | null | undefined): Role {
  const value = (raw ?? "").toLowerCase().trim();
  if (value === "professionnel" || value === "professional") return "professionnel";
  if (value === "moderateur" || value === "moderator") return "moderateur";
  if (
    value === "administrateur" ||
    value === "admin" ||
    value === "administrator"
  )
    return "administrateur";
  return "voyageur";
}

export function espacePourRole(role: Role): string {
  switch (role) {
    case "professionnel":
      return "/espace/professionnel";
    case "moderateur":
      return "/espace/moderateur";
    case "administrateur":
      return "/admin";
    default:
      return "/espace/voyageur";
  }
}