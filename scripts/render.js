import { shim } from "./shim.js"
import { constants } from "../src/constants.js"
import { bigIntToImageData } from "../src/imageGen/imageGenerator.js"
import { imgs } from "./manifest.js"
import { createCanvas, ImageData } from "canvas"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const savePath = path.join(__dirname, "../public/rendered")
fs.mkdirSync(savePath, { recursive: true })

render(imgs, true, constants.scrollbarSegmentRangeOffset)

export function render(bigIntArray = [], verbose = true, offsetRange) {
    const width = constants.imageWidth
    const height = constants.imageHeight
    for (let i = 0; i < bigIntArray.length; i++) {
        for (let j = 0; j < offsetRange; j++) {
            const pixeldata = bigIntToImageData(imgs[i] + BigInt(j))

            const canvas = createCanvas(width, height)
            const ctx = canvas.getContext("2d")

            const imageData = new ImageData(pixeldata, width, height)
            ctx.putImageData(imageData, 0, 0)

            // Save as PNG
            const buffer = canvas.toBuffer("image/png")
            fs.writeFileSync(path.join(savePath, `output_${i}_${j}.png`), buffer)
            verbose && console.log(`Saving:`, `output_${i}_${j}.png`)
        }
    }
}
