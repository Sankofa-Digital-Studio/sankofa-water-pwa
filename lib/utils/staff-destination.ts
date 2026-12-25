// Same allowlist for password sign-in, session redirects and email callbacks.
export function staffDestination(requested?: string | null) {
  return requested && /^\/(field|dossiers|dashboard|map)(\/[a-zA-Z0-9_-]+)*$/.test(requested)
    ? requested : '/field';
}
