/**
 * Lê a última tag de versão (vX.Y.Z) dos repositórios dos produtos e grava src/data/versions.ts.
 * A tag é a fonte da verdade: o package.json pode estar desatualizado.
 *
 * Roda antes de todo `npm run build`. Se um repositório não for encontrado ou ainda não tiver tags,
 * mantém o valor anterior (ou o padrão de data/products.ts), sem quebrar o build.
 * Caminhos podem ser trocados por variável de ambiente: HOMELAB_REPO, MENTE_COLETIVA_REPO.
 */
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUTPUT = fileURLToPath(new URL("../src/data/versions.ts", import.meta.url));
const SEMVER_TAG = /^v?(\d+\.\d+\.\d+)$/;

const REPOS = {
  homelab: process.env.HOMELAB_REPO ?? "D:/homelab",
  "mente-coletiva": process.env.MENTE_COLETIVA_REPO ?? "D:/code/project/mente-coletiva",
};

function compare(a, b) {
  const [x, y] = [a, b].map((version) => version.split(".").map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

function latestTag(repo) {
  if (!existsSync(repo)) return { error: "repositório não encontrado" };
  try {
    const tags = execFileSync("git", ["-C", repo, "tag", "--list"], { encoding: "utf8" })
      .split("\n")
      .map((tag) => SEMVER_TAG.exec(tag.trim())?.[1])
      .filter(Boolean);
    return tags.length ? { version: tags.sort(compare).at(-1) } : { error: "sem tags de versão" };
  } catch (error) {
    return { error: error.message.split("\n")[0] };
  }
}

/** Valores já gravados (para manter quando a leitura falhar). */
async function previous() {
  try {
    return (await import(`${new URL(`file:///${OUTPUT.replace(/\\/g, "/")}`).href}?t=${Date.now()}`)).VERSIONS;
  } catch {
    return {};
  }
}

const before = await previous();
const versions = {};
for (const [slug, repo] of Object.entries(REPOS)) {
  const result = latestTag(repo);
  if (result.version) {
    versions[slug] = result.version;
    console.log(`  ${slug}: v${result.version} (tag)`);
  } else {
    versions[slug] = before[slug] ?? null;
    console.log(`  ${slug}: ${result.error}; mantido ${versions[slug] ? `v${versions[slug]}` : "o padrão de products.ts"}`);
  }
}

const body = Object.entries(versions)
  .map(([slug, version]) => `  "${slug}": ${version ? `"${version}"` : "null"},`)
  .join("\n");
writeFileSync(
  OUTPUT,
  `/** GERADO por tools/sync-versions.mjs a partir das tags dos repositórios. Não edite à mão. */\nexport const VERSIONS: Record<string, string | null> = {\n${body}\n};\n`,
);
