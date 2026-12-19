// Copies the browser build of GSAP from node_modules into assets/vendor/, where the sequence page
// loads it. GSAP is installed from npm under its own license (https://gsap.com/standard-license)
// and is not redistributed with this template. Runs on `pnpm install` (postinstall).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

const from = "node_modules/gsap/dist/gsap.min.js";
if (!existsSync(from)) {
  console.error(`vendor: ${from} not found; run pnpm install first`);
  process.exit(1);
}
mkdirSync("assets/vendor", { recursive: true });
copyFileSync(from, "assets/vendor/gsap.min.js");
console.log("vendor: assets/vendor/gsap.min.js ready");
