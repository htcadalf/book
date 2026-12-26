import { execFileSync } from "node:child_process";
import { dirname, join, relative, sep } from "node:path";
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync } from "node:fs";

// Only files used by the clean reader. No repository contents, deployment
// scripts, review files, or credentials are served from the project root.
const output = "_production";
const shell = new Set([
  "index.html", "style.css", "serial.css", "chapters.css",
  "chapter-files.js", "chapter-notes.js", "chapters.js", "citations.js",
  "evidence.js", "grades.js", "history.js", "library.js", "pages.js",
  "public.js", "serial.js", "site-revision.js"
]);
const paths = execFileSync("git", ["ls-files", "-z"], {encoding: "utf8"}).split("\0");
const files = new Set(paths.filter(p => shell.has(p) ||
  /^(?:art|proof)\/.+\.(?:png|jpg|webp|svg)$/.test(p) ||
  /^(?:editions|versions)\/.+\.(?:pdf|html)$/.test(p)));
if (![...shell].every(p => files.has(p))) throw Error("Missing reader files");
if (existsSync(output)) {
  if (!lstatSync(output).isDirectory()) throw Error("Expected a staging directory");
  for (const entry of readdirSync(output, {recursive: true, withFileTypes: true})) {
    if (entry.isDirectory()) continue;
    const name = relative(output, join(entry.parentPath, entry.name)).split(sep).join("/");
    if (!entry.isFile() || !files.has(name)) {
      throw Error("Unexpected file in _production. Start with a clean checkout.");
    }
  }
}
for (const file of files) {
  const info = lstatSync(file);
  if (!info.isFile() || info.size > 25 * 1024 * 1024) throw Error("Invalid asset: " + file);
  const dest = join(output, file);
  mkdirSync(dirname(dest), {recursive: true});
  copyFileSync(file, dest);
}
console.log("Prepared", files.size, "reader files.");
