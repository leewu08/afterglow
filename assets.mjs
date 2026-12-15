import { readFileSync } from "node:fs";
const read = (path) =>
  readFileSync(new URL("./src/" + path, import.meta.url), "utf8");
export function buildLibrary() {
  const manifest = JSON.parse(read("assets/manifest.json")),
    presets = JSON.parse(read("data/interiors.json"));
  const catalog = {},
    images = {};
  function svg(path) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+\.svg$/.test(path))
      throw Error("잘못된 경로 " + path);
    const source = read("assets/" + path);
    if (
      !source.includes("<svg") ||
      /<script|on\w+=|<foreignObject|href=["']https?:/i.test(source)
    )
      throw Error(path);
    return source;
  }
  for (const item of manifest) {
    const { file, width, height } = item;
    if (catalog[file] || !width || !height || !item.name) throw Error(file);
    catalog[file] = item;
    images[file] = svg(file);
    if (["walls", "floors", "ceilings"].includes(item.category))
      images[file] = images[file].replace(
        "<svg ",
        '<svg preserveAspectRatio="none" ',
      );
    if (item.layers) {
      for (const layer of item.layers)
        if (layer !== "items") images[layer] = svg(layer);
    } else if (item.storage) {
      const glass = images[file].match(
        /<rect x="19" y="20"[^>]+\/><path [^>]+\/>/,
      );
      if (glass) {
        images[file + "#base"] = images[file].replace(glass[0], "");
        images[file + "#glass"] =
          images[file].match(/<svg[^>]*>/)[0] + glass[0] + "</svg>";
        item.layers = [file + "#base", "items", file + "#glass"];
      }
    }
  }
  for (const p of presets)
    for (const file of [
      ...Object.values(p.space),
      ...p.objects.map((o) => o.asset),
    ])
      if (!catalog[file]) throw Error(file);
  return { catalog, images, presets };
}
