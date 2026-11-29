// Hearth & Ledger — the entry program (Node 22, standard library only).
// It copies the site (app/) and its screenshots (screenshots/) from this
// repository into the output directory and writes the dossier the judge
// reads, with buildDossier from the kit's vendor/makefun-frontend.ts.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The output directory is rebuilt from scratch every run, so a second run
// writes exactly the same bytes as the first. Only its CONTENTS are
// removed, never the directory itself: on the grader /output can be a
// mount the entry's user may write into but not remove, and removing it
// fails the run with EPERM (reproduced locally as user 65534).
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const name of ["app", "screenshots"]) {
  const src = join(repoRoot, name);
  if (!existsSync(src) || !statSync(src).isDirectory()) {
    throw new Error(`main.ts: missing ${name}/ in the repository`);
  }
  cpSync(src, join(outDir, name), { recursive: true });
}

// The dossier is what the gate compares byte for byte: it is built from
// the files just copied, with the same caps the bounty states — text at
// most 160 KiB, 3 to 4 screenshots of at most 256 KiB each, app/ at most
// 993 entries and 16 MiB, paths at most 1,000 bytes.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

// The grader collects the outputs as another user, so every file and
// folder is left readable by everyone.
function makeReadable(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      makeReadable(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}
makeReadable(outDir);
