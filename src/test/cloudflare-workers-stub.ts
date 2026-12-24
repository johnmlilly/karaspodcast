// Vitest stand-in for the `cloudflare:workers` virtual module, which only
// exists inside workerd. Tests fill in the bindings they need.
export const env: Record<string, unknown> = {};
