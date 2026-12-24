// Vitest stand-in for the `astro:actions` virtual module: Astro's real
// implementations, by path because the package doesn't export them.
export { ActionError } from '../../node_modules/astro/dist/actions/runtime/client.js';
export { defineAction } from '../../node_modules/astro/dist/actions/runtime/server.js';
