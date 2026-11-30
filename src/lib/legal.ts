/**
 * The facts only the app's owner knows. Unset values show as a loud marker on
 * the privacy and terms pages, so they can't ship unnoticed.
 */
export const legal = {
  appName: "Secret Santa",
  entity: "Leon van Zyl" as string | null, // the person or company that runs it
  contactEmail: null as string | null, // where privacy requests go
  jurisdiction: null as string | null, // whose law governs the terms
  lastUpdated: "30 November 2026",
};
