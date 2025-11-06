import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { createCanvas, ImageData } from "canvas"
import { fileURLToPath } from "url"
import sharp from "sharp"
import { constants, fileTypes, channelFormats } from "../src/constants.js"
import { bigIntToImageData } from "../src/imageGen/imageGenerator.js"
import { currView, updateView } from "./manifest.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const savePath = path.join(__dirname, "../public/rendered")
fs.mkdirSync(savePath, { recursive: true })

main()
async function main() {
    // renderCurrView()
    renderManifest()
}

export async function renderCurrView() {
    await render({
        width: constants.imageWidth,
        height: constants.imageHeight,
        bigIntArray: currView,
        offsetRange: constants.scrollbarSegmentRangeOffset,
        fileType: fileTypes.webp,
    })
}

export async function renderManifest() {
    const manifest = constants.renderManifest
    let formats = constants.renderFormats
    let bijections = constants.renderBijecitons
    for (let k = 0; k < bijections.length; k++) {
        for (let i = 0; i < formats.length; i++) {
            for (let j = 0; j < manifest.length; j++) {
                const sizes = manifest[j]
                const format = formats[i]
                const bij = bijections[k]
                const bInts = updateView(sizes.w, sizes.h, format, bij)
                // console.log(formats[i], sizes)
                await render({
                    width: sizes.w,
                    height: sizes.h,
                    bigIntArray: bInts,
                    format: format,
                    offsetRange: constants.scrollbarSegmentRangeOffset,
                    verbose: true,
                })
            }
        }
    }
}

/*
renders a batch of images, only good for a single w,h combo. 
renders by specific BigInt so we can divide the spectum up, or use specific numbers
*/
export async function render({ width = 32, height = 32, bigIntArray = [], offsetRange, format = "rgb", fileType = fileTypes.png, verbose = true }) {
    // const currSavePath = path.join(savePath, `${format}/${width}_${height}`)
    const currSavePath = path.join(savePath, constants.imagePathSegment)
    fs.mkdirSync(currSavePath, { recursive: true })

    for (let i = 0; i < bigIntArray.length; i++) {
        for (let j = 0; j < offsetRange; j++) {
            let bInt2Render = bigIntArray[i] + BigInt(j)
            // if (i === bigIntArray.length - 1) {
            //     // adjust offset so we dont go out of bounds. the last i+J should actually be the last val in bigIntArray
            //     bInt2Render = bigIntArray[i] + BigInt(j - offsetRange - 1)
            //     console.log(bInt2Render, bigIntArray[bigIntArray.length - 1])
            // }
            // fix for absolute max case here... also with rendering it fn...
            if (bInt2Render > constants.absoluteMax) {
                continue
            }
            const pixeldata = bigIntToImageData(bInt2Render, width, height)

            // Use canvas only to create ImageData
            const canvas = createCanvas(width, height)
            const ctx = canvas.getContext("2d")

            const imageData = new ImageData(pixeldata, width, height)
            ctx.putImageData(imageData, 0, 0)

            const saveFile = constants.createImageFilePath({
                prefix: savePath,
                idx: i,
                offset: j,
                ext: fileType === fileTypes.png ? "png" : "webp",
            })

            if (fileType === fileTypes.png) {
                // Save as PNG
                const buffer = canvas.toBuffer("image/png")
                fs.writeFileSync(saveFile, buffer)
                verbose && console.log(`Saving: ` + saveFile)
            } else {
                const rgba = ctx.getImageData(0, 0, width, height).data // Uint8ClampedArray
                const saveFile = constants.createImageFilePath({
                    prefix: savePath,
                    idx: i,
                    offset: j,
                    ext: "webp",
                })
                await sharp(Buffer.from(rgba), {
                    raw: {
                        width,
                        height,
                        channels: 4,
                        premultiplied: true, // canvas pixels are premultiplied RGBA
                    },
                })
                    .toColorspace("srgb") //  be explicit about colorspace
                    .webp({
                        lossless: true, // exact colors, no chroma subsampling
                        effort: 6, // max compression effort (slower, same quality)
                        exact: true, // preserve RGB of fully transparent pixels
                    })
                    .toFile(saveFile)
                verbose && console.log(`Saving: ` + saveFile)
            }
        }
    }
}
