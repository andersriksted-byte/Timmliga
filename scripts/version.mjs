// Skriver et build-id til både den indbyggede version (src) og den serverede (public),
// så en åben app kan opdage, at der er udgivet en nyere version.
import { writeFileSync, mkdirSync } from "node:fs";
const v = new Date().toISOString();
mkdirSync("public", { recursive: true });
writeFileSync("public/version.json", JSON.stringify({ v }) + "\n");
writeFileSync("src/buildVersion.json", JSON.stringify({ v }) + "\n");
console.log("build version:", v);
