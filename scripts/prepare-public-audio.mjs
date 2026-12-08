import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(projectRoot, "src", "assets", "music", "music.mp3");
const destination = resolve(projectRoot, "public", "assets", "music.mp3");

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
