import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

test("theme colors use Tina's native hexadecimal picker and retain validation", () => {
  const scratch = mkdtempSync(path.join(tmpdir(), "theme-editor-"));
  try {
    const outfile = path.join(scratch, "schema.cjs");
    buildSync({
      entryPoints: ["tina/collections/editorial.ts"],
      bundle: true,
      platform: "node",
      format: "cjs",
      outfile,
      logLevel: "silent",
    });
    const { themeCollection } = createRequire(import.meta.url)(outfile);
    const colorNames = [
      "brand", "accent", "background", "surface", "text", "secondaryText",
    ];
    for (const name of colorNames) {
      const field = themeCollection.fields.find((item) => item.name === name);
      assert.equal(field.type, "string", name);
      assert.equal(field.required, true, name);
      assert.equal(field.ui.component, "color", name);
      assert.equal(field.ui.colorFormat, "hex", name);
      assert.equal(field.ui.widget, "sketch", name);
      for (const value of ["#123456", "#aAbBcC"]) {
        assert.equal(field.ui.validate(value), undefined, `${name}: ${value}`);
      }
      for (const value of [undefined, "", "#fff", "red", "rgb(1, 2, 3)"]) {
        assert.equal(typeof field.ui.validate(value), "string", `${name}: ${value}`);
      }
    }
    assert.equal(
      themeCollection.fields.filter((field) => field.ui?.component === "color").length,
      colorNames.length,
    );
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
