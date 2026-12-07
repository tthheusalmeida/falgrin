/**
 * Barra o deploy se o `dist/` tiver placeholder `*_DEFAULT` visível ou o SITE_URL pendente.
 * Diferente de `company:check`, olha só o que realmente vai ao ar (links pendentes ficam escondidos).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { PLACEHOLDER_SUFFIX } from "../src/lib/placeholder.ts";

const DIST = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const found = [];

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(html|xml|txt)$/.test(name)) {
      const hits = new Set(readFileSync(path, "utf8").match(new RegExp("[A-Z0-9_]*" + PLACEHOLDER_SUFFIX, "g")) ?? []);
      for (const hit of hits) found.push(`${path.slice(DIST.length)} = ${hit}`);
    }
  }
};
walk(DIST);

if (found.length) {
  console.log(`Placeholders no dist/ (${found.length}):`);
  for (const item of found) console.log(`  - ${item}`);
  process.exit(1);
}
console.log("dist/ sem placeholders.");
