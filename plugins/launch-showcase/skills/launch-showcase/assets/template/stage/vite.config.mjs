// Builds the stage: the product's real React components rendered into a static DOM that the
// HyperFrames composition seeks frame by frame. Output: assets/showcase/stage/stage.js (an IIFE,
// global ShowcaseStage) and stage.css, so the render needs no dev server and no network.
//
// Where the components come from is set in stage/ui.config.json:
//   { "mode": "npm" }                       the library is a dependency of this project (default)
//   { "mode": "source", "root": "../my-ui", "packages": { "@acme/ui": "packages/react" },
//     "toolchain": "packages/react" }       the library is resolved from the source of a checkout:
//     each package name maps to a folder whose package.json `exports` point at source files, and
//     React, React DOM and the other bare imports of the stage come from the `toolchain` package's
//     node_modules, so the stage and the library share one React.
// UI_ROOT overrides `root` (handy when the checkout lives in another place on each machine).
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/vite";

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, "ui.config.json"), "utf8"));
const source = config.mode === "source";
const ROOT = source ? resolve(here, process.env.UI_ROOT ?? config.root ?? "") : "";
if (source && !existsSync(ROOT)) throw new Error(`ui.config.json: library checkout not found at ${ROOT}`);
const TOOLCHAIN = source ? join(ROOT, config.toolchain ?? "") : "";

/** Maps a package of the library (and its subpaths) to the source file its package.json exports. */
function fromSource() {
  const names = Object.keys(config.packages ?? {}).sort((a, b) => b.length - a.length);
  return {
    name: "ui-from-source",
    enforce: "pre",
    resolveId(id) {
      const name = names.find((n) => id === n || id.startsWith(`${n}/`));
      if (!name) return null;
      const dir = join(ROOT, config.packages[name]);
      const exports = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).exports ?? {};
      const key = `.${id.slice(name.length)}`;
      let target = exports[key];
      if (target && typeof target === "object") target = target.source ?? target.import ?? target.default;
      if (typeof target !== "string") throw new Error(`no export ${key} in ${name}`);
      return join(dir, target);
    },
  };
}

/** Bare imports written in the stage resolve as if the stage were a file of the toolchain package. */
function fromToolchain() {
  const names = Object.keys(config.packages ?? {});
  return {
    name: "stage-deps-from-toolchain",
    async resolveId(id, importer, options) {
      if (!importer || !importer.startsWith(here) || /^[./\0]/.test(id) || id.includes("?")) return null;
      if (names.some((n) => id === n || id.startsWith(`${n}/`))) return null;
      return this.resolve(id, join(TOOLCHAIN, "package.json"), { ...options, skipSelf: true });
    },
  };
}

const mod = (name) => realpathSync(join(TOOLCHAIN, "node_modules", name));
const alias = source
  ? [
      { find: /^react$/, replacement: join(mod("react"), "index.js") },
      { find: /^react\/(.*)$/, replacement: `${mod("react")}/$1` },
      { find: /^react-dom$/, replacement: join(mod("react-dom"), "index.js") },
      { find: /^react-dom\/(.*)$/, replacement: `${mod("react-dom")}/$1` },
      ...Object.entries(config.alias ?? {}).map(([from, to]) => ({
        find: new RegExp(`^${from.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(.*)$`),
        replacement: `${isAbsolute(to) ? to : join(ROOT, to)}$1`,
      })),
    ]
  : [];

export default {
  root: here,
  plugins: [...(source ? [fromSource(), fromToolchain()] : []), tailwind()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  resolve: { alias, dedupe: ["react", "react-dom"] },
  build: {
    outDir: resolve(here, "../assets/showcase/stage"),
    emptyOutDir: true,
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      // "use client" at the top of a library's files means nothing here, and there can be hundreds.
      onwarn(warning, warn) {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
    lib: { entry: resolve(here, "src/main.tsx"), formats: ["iife"], name: "ShowcaseStage", fileName: () => "stage.js", cssFileName: "stage" },
  },
};
