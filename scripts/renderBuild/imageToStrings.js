import * as fs from "node:fs/promises"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import manifest from "../../src/static/scrollManifest.json" with { type: "json" }
import * as imageCodec from "../../src/utils/imageCodec.js"
import { stringifyBigIntToJsonBase64 } from "../../src/utils/transportCodec.js"
import { inversePixelOnlyBijection, updatePixelOnlyBijection } from "../../src/utils/bijections/pixelOnlyBijection.js"


// const targetImage = "public/samples/street.jpg"
const targetImage = "public/samples/Cornell_box.png"

const root = fileURLToPath(new URL("../../", import.meta.url))
const encoders = {
    r: imageCodec.imageDataToR,
    rgb: imageCodec.imageDataToRGB,
    rgba: imageCodec.imageDataToRGBA,
}
const pixelBits = { r: 8, rgb: 24, rgba: 32 }

// Generate affine offsets independently of core.js and generated scroll pegs.
// Interleave applies a pixel transform after a*x+b, so b must contain the
// inverse-pixel-transformed image for interleave(0) to display the source.
export async function main({
    source = path.join(root, targetImage),
    exportDir = path.join(root, "public/generated/strings"),
    verbose = true,
} = {}) {
    const targets = new Map()
    for (const filename of manifest) {
        const match = /^.+_([^_]+)_(\d+)_(\d+)\.json$/.exec(filename)
        if (!match) throw new Error(`Invalid scroll manifest filename: ${filename}`)
        const [, format, w, h] = match
        if (!encoders[format]) throw new Error(`Unsupported channel format: ${format}`)
        targets.set(`pixelOnlyBijection_${format}_${w}_${h}.json`, { format, width: Number(w), height: Number(h) })
    }

    await fs.access(source)
    await fs.mkdir(exportDir, { recursive: true })
    for (const [filename, { format, width, height }] of targets) {
        const data = await sharp(source)
            .resize({ width, height, fit: "cover" })
            .ensureAlpha()
            .raw()
            .toBuffer()
        const image = encoders[format](data)
        const state = updatePixelOnlyBijection({
            formatData: { bits: pixelBits[format] },
            imageWidth: width,
            imageHeight: height,
        }, {})
        const value = inversePixelOnlyBijection(image, state)
        const saveFile = path.join(exportDir, filename)
        await fs.writeFile(saveFile, JSON.stringify(value, stringifyBigIntToJsonBase64, 2) + "\n")
        if (verbose) console.log(`Saving: ${saveFile}`)
    }
}
