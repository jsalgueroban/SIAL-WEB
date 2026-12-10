import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const root = fileURLToPath(new URL(".", import.meta.url));
if (!process.env.SIAL_WEB_PRODUCT_ROOT) throw new Error("Define SIAL_WEB_PRODUCT_ROOT para usar el compilador Tailwind instalado en el producto.");
const productRequire = createRequire(resolve(process.env.SIAL_WEB_PRODUCT_ROOT, "package.json"));
const tailwind = productRequire("@tailwindcss/postcss");
const tailwindRoot = resolve(productRequire.resolve("tailwindcss/package.json"), "..");
const postcss = productRequire("postcss");
const host = "[data-sial-returns-view]";
const isolateDevUtilities = {
  postcssPlugin: "sial-dev-traceability-scope",
  OnceExit(css, { result }) {
    if (!result.opts.from?.endsWith("materials-dev-utilities.css")) return;
    const sourcePath = resolve(root, "src/web/materials-dev-source/globals.source.css");
    const source = postcss.parse(readFileSync(sourcePath, "utf8"), { from: sourcePath });
    const theme = source.nodes.find((node) => node.type === "atrule" && node.name === "layer" && node.params === "theme");
    css.append(theme.nodes.map((node) => node.clone()));
    css.append(source.nodes.filter((node) => node.type === "rule" && node.selector.startsWith(":root[data-theme=")).map((node) => node.clone()));
    css.walkAtRules("layer", (rule) => rule.nodes ? rule.replaceWith(rule.nodes) : rule.remove());
    css.walkRules((rule) => {
      let parent = rule.parent;
      while (parent) { if (parent.type === "atrule" && /keyframes$/.test(parent.name)) return; parent = parent.parent; }
      rule.selectors = rule.selectors.map((selector) => {
        if (selector.startsWith(":root[data-theme=")) return selector.replace(":root", "html") + " " + host;
        if (selector === ":root" || selector === ":host") return host;
        return `${host} ${selector}`;
      });
    });
    css.prepend(postcss.parse(`${host} { font-size: 1rem; line-height: 1.5; } ${host} .grid { grid-template-columns: none; gap: 0; }`, { from: result.opts.from }).nodes);
  },
};
export default defineConfig({
  root,
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: [
    { find: /^@banasandev\/banasan-ui$/, replacement: resolve(root, "node_modules/banasan-ui-errors/dist/banasan-ui.js") },
    { find: "@features/supplies/material-traceability", replacement: resolve(root, "src/web/materials-dev-adapter.js") },
    { find: "@hooks/useQueryParams", replacement: resolve(root, "src/web/materials-dev-query.js") },
    { find: "@utils/helpers", replacement: resolve(root, "src/web/materials-dev-format.js") },
    { find: "tailwindcss", replacement: tailwindRoot },
  ], dedupe: ["react", "react-dom"] },
  css: { postcss: { plugins: [tailwind({ base: resolve(root, "src/web/materials-dev-source") }), isolateDevUtilities] } },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: resolve(root, "shared/vendor"), emptyOutDir: false, sourcemap: false,
    lib: { entry: resolve(root, "src/web/materials-dev-entry.jsx"), name: "SIALMaterialsReturns", formats: ["iife"], fileName: () => "materials-returns.js", cssFileName: "materials-returns" },
    rollupOptions: { onwarn(warning, handler) { if (warning.code !== "MODULE_LEVEL_DIRECTIVE") handler(warning); } },
  },
});
