import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";

const LIC = ["", "Public domain", "Internet Archive", "CC BY-SA 4.0", "CC BY-SA 3.0", "CC0", "CC BY 4.0"];

const chunkFiles = fs
  .readdirSync("chunks")
  .filter(f => f.endsWith(".bin"))
  .sort();
const br = Buffer.concat(chunkFiles.map(f => fs.readFileSync(path.join("chunks", f))));
const bundle = JSON.parse(zlib.brotliDecompressSync(br).toString("utf8"));

const out = {};
for (const [c, [flag, rows]] of Object.entries(bundle.pack)) {
  out[c] = {
    flag,
    pages: rows.map(r => {
      const kind = r[0];
      const y = r[1];
      const lic = typeof r[r.length - 1] === "number" ? LIC[r[r.length - 1]] : r[r.length - 1];
      if (kind === 1) {
        const [, , id, t] = r;
        return {
          y,
          img: `https://archive.org/download/${id}/page/n0_w1100.jpg`,
          url: `https://archive.org/details/${id}`,
          t,
          lic,
        };
      }
      if (kind === 2 || kind === 3) {
        const fnEnc = r[2];
        const fn = decodeURIComponent(fnEnc).replace(/ /g, "_");
        const md5 = crypto.createHash("md5").update(fn, "utf8").digest("hex");
        const hp = `${md5[0]}/${md5.slice(0, 2)}/${fnEnc}`;
        const defT = decodeURIComponent(fnEnc).replace(/_/g, " ").replace(/\.[^.]+$/, "").slice(0, 110);
        if (kind === 2) {
          const t = r[3] === 0 ? defT : r[3];
          return {
            y,
            img: `https://upload.wikimedia.org/wikipedia/commons/${hp}`,
            url: `https://commons.wikimedia.org/wiki/File:${fnEnc}`,
            t,
            lic,
          };
        }
        const suf = r[3].replace("$", fnEnc);
        const t = r[4] === 0 ? defT : r[4];
        return {
          y,
          img: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${hp}/${suf}`,
          url: `https://commons.wikimedia.org/wiki/File:${fnEnc}`,
          t,
          lic,
        };
      }
      const [, , img, url, t] = r;
      return { y, img, url, t, lic };
    }),
  };
}

fs.mkdirSync("dist/data", { recursive: true });
for (const [name, content] of Object.entries(bundle.files)) {
  fs.writeFileSync(path.join("dist", name), content, "utf8");
}
fs.writeFileSync(
  "dist/data/pages.js",
  "// Generated for Fréttaleikur World Edition\nwindow.PAGES = " + JSON.stringify(out) + ";\n",
  "utf8"
);
console.log("Built dist/ with", Object.keys(out).length, "countries");
