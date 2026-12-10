// Prepares the source tree for `STATIC_EXPORT=1 next build` (GitHub Pages preview).
// A static site has no server: the API routes, the locale-negotiating proxy and the
// catch-all 404 route are removed (CI works on a throwaway checkout, never commit this).
import { rmSync } from "node:fs";
for (const p of ["src/app/api", "src/proxy.ts", "src/app/[locale]/[...rest]"]) rmSync(p, { recursive: true, force: true });
console.log("static export: removed API routes, proxy and catch-all route");
