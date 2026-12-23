import { readFile, writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";

const source = await readFile(
    new URL("../public/icon.svg", import.meta.url),
    "utf8",
);

for (const size of [180, 192, 512]) {
    const png = new Resvg(source, { fitTo: { mode: "width", value: size } })
        .render()
        .asPng();
    await writeFile(
        new URL(`../public/icon-${size}.png`, import.meta.url),
        png,
    );
}
