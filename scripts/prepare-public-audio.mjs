import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = resolve(projectRoot, "src", "assets", "music");
const destDir = resolve(projectRoot, "public", "assets", "music");
const legacyFile = resolve(projectRoot, "public", "assets", "music.mp3");

const ALLOWED_EXT = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac"]);

await rm(legacyFile, { force: true });
await mkdir(destDir, { recursive: true });

const sourceFiles = (await readdir(sourceDir)).filter((name) =>
  ALLOWED_EXT.has(extname(name).toLowerCase()),
);

const existingDest = await readdir(destDir);
for (const oldName of existingDest) {
  if (!sourceFiles.includes(oldName)) {
    await rm(resolve(destDir, oldName), { force: true });
  }
}

for (const fileName of sourceFiles) {
  await copyFile(resolve(sourceDir, fileName), resolve(destDir, fileName));
}
