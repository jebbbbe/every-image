import { shim } from "./shim.js"
import { constants, fileTypes } from "../src/constants.js"
import { bigIntToImageData } from "../src/imageGen/imageGenerator.js"
import { imgs } from "./manifest.js"
import { createCanvas, ImageData } from "canvas"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import sharp from "sharp" // <-- added sharp

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const savePath = path.join(__dirname, "../public/rendered")
fs.mkdirSync(savePath, { recursive: true })

render({
    width: constants.imageWidth,
    height: constants.imageHeight,
    bigIntArray: imgs,
    offsetRange: constants.scrollbarSegmentRangeOffset,
})

export async function render({
    width = 32,
    height = 32,
    bigIntArray = [],
    offsetRange,
    fileType = fileTypes.webp,
    verbose = true,
}) {
    const currSavePath = path.join(savePath, `${width}/${height}`)
    fs.mkdirSync(currSavePath, { recursive: true })

    for (let i = 0; i < bigIntArray.length; i++) {
        for (let j = 0; j < offsetRange; j++) {
            const pixeldata = bigIntToImageData(imgs[i] + BigInt(j))

            // Use canvas only to create ImageData
            const canvas = createCanvas(width, height)
            const ctx = canvas.getContext("2d")

            const imageData = new ImageData(pixeldata, width, height)
            ctx.putImageData(imageData, 0, 0)

            if (fileType === fileTypes.png) {
                // Save as PNG
                const buffer = canvas.toBuffer("image/png")
                fs.writeFileSync(
                    path.join(currSavePath, `${i}_${j}.png`),
                    buffer
                )
                verbose && console.log(`Saving:`, `${i}_${j}.png`)
            } else {
                // Get raw RGBA buffer from canvas
                const buffer = ctx.getImageData(0, 0, width, height).data

                // Use sharp to save as WebP
                await sharp(buffer, {
                    raw: {
                        width,
                        height,
                        channels: 4,
                    },
                })
                    .rotate()
                    .webp({ quality: 100 })
                    .toFile(path.join(currSavePath, `${i}_${j}.webp`))
                verbose && console.log(`Saving:`, `${i}_${j}.webp`)
            }
        }
    }
}
