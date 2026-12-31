import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serverer et PROJEKT-repo under https://<bruger-eller-org>.github.io/<repo-navn>/
// — derfor SKAL "base" matche repo-navnet nøjagtigt (skråstreg foran og bagved), ellers
// indlæses alle JS/CSS-filer fra forkert sti og siden bliver blank.
//
// UNDTAGELSE: hedder repoet præcis "<bruger-eller-org>.github.io" (en bruger-/organisationsside
// serveret fra roden), skal "base" i stedet være "/".
//
// >>> RET "REPLACE_WITH_REPO_NAME" til dit faktiske repo-navn. <<<
export default defineConfig({
  plugins: [react()],
  base: "/REPLACE_WITH_REPO_NAME/",
  build: { outDir: "dist" },
});
