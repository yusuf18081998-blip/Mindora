/**
 * Ilova (APK) uchun statik build.
 *
 * Muammo: Next.js "output: export" bilan app/api papkasini qabul qilmaydi,
 * chunki API lar serverda ishlaydi. Shuning uchun build vaqtida app/api ni
 * vaqtincha chetga suramiz, build tugagach joyiga qaytaramiz.
 *
 * Ishga tushirish:  node scripts/build-static.mjs
 */

import { execSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const apiDir = join(root, "app", "api");
const apiHidden = join(root, "app", "_api_server_only");
const outDir = join(root, "out");

function move(from, to) {
  if (existsSync(from)) renameSync(from, to);
}

// 1) Eski natijani tozalaymiz
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });

// 2) API ni chetga suramiz
move(apiDir, apiHidden);

let failed = false;
try {
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, STATIC_BUILD: "1" },
  });
} catch {
  failed = true;
} finally {
  // 3) API ni joyiga qaytaramiz (har holatda!)
  move(apiHidden, apiDir);
}

if (failed) {
  console.error("\nBuild xato bilan tugadi.");
  process.exit(1);
}

console.log("\nTayyor: out/ papkasi ilova (APK) uchun yig'ildi.");
