import type { Dict } from "./es";

/** English (in progress). Missing keys fall back to Spanish. */
export const en: Partial<{ [K in keyof Dict]: Partial<Dict[K]> }> = {
  nav: {
    dashboard: "Dashboard",
    motorcycles: "Bikes",
    setups: "Suspension",
    geometry: "Geometry",
    tires: "Tyres",
    trackdays: "Trackdays",
    circuits: "Circuits",
    laps: "Lap times",
    compare: "Compare",
    reports: "Reports",
    assistant: "Assistant",
    profile: "Profile",
    admin: "Admin",
    more: "More",
    logout: "Log out",
  },
  common: { save: "Save", cancel: "Cancel", delete: "Delete", edit: "Edit", create: "Create", add: "Add", back: "Back" },
};
