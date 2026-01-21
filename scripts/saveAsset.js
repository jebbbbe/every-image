import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { createCanvas, ImageData } from "canvas"
import sharp from "sharp"
import * as transportCodec from "../src/utils/transportCodec.js"

export const fileTypes = {
    png: "png",
    webp: "webp",
}

export async function saveUIntArray({ pixeldata, width, height, saveFile, fileType = "webp", savePath, i, j, verbose = true, oneLine = false }) {
    // Use canvas only to create ImageData
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext("2d")

    const imageData = new ImageData(pixeldata, width, height)
    ctx.putImageData(imageData, 0, 0)

    if (fileType === fileTypes.png) {
        // Save as PNG
        const buffer = canvas.toBuffer("image/png")
        fs.writeFileSync(saveFile, buffer)
        verbose && console.log(`Saving: ` + saveFile)
    } else {
        const rgba = ctx.getImageData(0, 0, width, height).data // Uint8ClampedArray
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
        if (verbose && oneLine) {
            process.stdout.write(`\rSaving: ${saveFile}`)
        } else if (verbose) {
            console.log(`Saving: ` + saveFile + "\r")
        }
    }
}

export async function saveJSON({ obj, saveFile, verbose = true, codex = transportCodec.stringifyBigIntToJson }) {
    const jsonData = JSON.stringify(obj, codex, 2)
    fs.writeFileSync(saveFile, jsonData, "utf-8")
    verbose && console.log(`Saving: ${saveFile}`)
}

export function readAllFiles(dirPath) {
    try {
        return fs.readdirSync(dirPath).filter((file) => fs.statSync(path.join(dirPath, file)).isFile())
    } catch (err) {
        console.error(`Failed to read directory ${dirPath}:`, err)
        return []
    }
}
