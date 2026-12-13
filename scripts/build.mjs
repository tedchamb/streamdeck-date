import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import opentype from "opentype.js";

const output = "io.github.tedchamb.date.sdPlugin/bin";
await mkdir(output, { recursive: true });

const digitalFont = {
  name: "clock-digits",
  setup(builder) {
    builder.onLoad({ filter: /\.woff$/ }, async ({ path }) => {
      const bytes = await readFile(path);
      const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      const glyphs = { height: -font.charToGlyph("0").getPath(0, 0, 100).getBoundingBox().y1 };
      for (const character of "0123456789: ") {
        const glyph = font.charToGlyph(character);
        const box = glyph.getPath(0, 0, 100).getBoundingBox();
        const width = character === ":" ? 28 : character === " " ? 20 : 66;
        const left = (width - box.x2 - box.x1) / 2;
        glyphs[character] = { width, path: glyph.getPath(left, 0, 100).toPathData(1) };
      }
      return { contents: JSON.stringify(glyphs), loader: "json" };
    });
  },
};

await build({
  entryPoints: ["src/plugin.ts"],
  outfile: `${output}/plugin.cjs`,
  bundle: true,
  platform: "node",
  target: "node24",
  format: "cjs",
  external: ["bufferutil", "utf-8-validate"],
  plugins: [digitalFont],
});
await build({
  entryPoints: ["src/inspector.ts", "src/clock-inspector.ts"],
  outdir: output,
  entryNames: "[name]",
  bundle: true,
  platform: "browser",
  target: "es2022",
});
await writeFile(`${output}/package.json`, '{"type":"commonjs"}\n');

const packages = [
  "@fontsource/aldrich",
  "@elgato/streamdeck",
  "@elgato/utils",
  "@streamdeck/core",
  "ws",
  "zod",
];
const notices = await Promise.all(packages.map(async (name) =>
  `${name}\n\n${await readFile(`node_modules/${name}/LICENSE`, "utf8")}`
));
await writeFile(`${output}/third-party-licenses.txt`, notices.join("\n\n"));
