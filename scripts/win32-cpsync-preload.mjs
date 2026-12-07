import fs from "node:fs";
import path from "node:path";

/**
 * En Node.js 22 sobre Windows, la implementación nativa de `fs.cpSync` falla
 * cuando la ruta contiene caracteres no-ASCII (ej. tildes como `Programación`).
 * Este preload reemplaza `fs.cpSync` en Windows por una copia recursiva basada
 * en `readdirSync` / `copyFileSync` / `mkdirSync`, que maneja UTF-16 nativo de
 * Windows correctamente.
 */
if (process.platform === "win32") {
  function safeCopyRecursiveSync(src, dest, options = {}) {
    const filter = options.filter;
    if (filter && !filter(src, dest)) {
      return;
    }

    const stat = options.dereference ? fs.statSync(src) : fs.lstatSync(src);

    if (stat.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      for (const entry of fs.readdirSync(src)) {
        safeCopyRecursiveSync(
          path.join(src, entry),
          path.join(dest, entry),
          options
        );
      }
    } else if (stat.isSymbolicLink()) {
      const target = fs.readlinkSync(src);
      try {
        if (fs.existsSync(dest)) {
          fs.rmSync(dest, { recursive: true, force: true });
        }
        fs.symlinkSync(target, dest);
      } catch {
        fs.copyFileSync(src, dest);
      }
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const force = options.force !== false;
      if (!force && fs.existsSync(dest)) {
        if (options.errorOnExist) {
          throw new Error(`Destination already exists: ${dest}`);
        }
        return;
      }
      fs.copyFileSync(src, dest);
    }
  }

  fs.cpSync = safeCopyRecursiveSync;
}
