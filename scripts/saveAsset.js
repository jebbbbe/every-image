import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { createCanvas, ImageData } from "canvas"
import sharp from "sharp"
import * as transportCodec from "../src/utils/transportCodec.js"

export const fileTypes = {
    png: "png",
    webp: "webp",
    upscaledPng: "upscaledPng",
}

export async function saveUIntArray({
    pixeldata,
    width,
    height,
    saveFile,
    fileType = fileTypes.webp,
    upscaleWidth = 256,
    upscaleHeight = 256,
    verbose = true,
    oneLine = false,
}) {
    if (!Object.keys(fileTypes).includes(fileType)) {
        fileType = fileTypes.webp
    }
    // Use canvas only to create ImageData
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext("2d")

    const imageData = new ImageData(pixeldata, width, height)
    ctx.putImageData(imageData, 0, 0)

    if (fileType === fileTypes.png) {
        // Save as PNG
        const buffer = canvas.toBuffer("image/png")
        fs.writeFileSync(saveFile, buffer)
    } else if (fileType === fileTypes.webp) {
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
    } else if (fileType === fileTypes.upscaledPng) {
        // Upscaled pixelated PNG via sharp (nearest-neighbor)
        const rgba = ctx.getImageData(0, 0, width, height).data // Uint8ClampedArray
        await sharp(Buffer.from(rgba), {
            raw: {
                width,
                height,
                channels: 4,
                premultiplied: true, // canvas pixels are premultiplied RGBA
            },
        })
            .resize(upscaleWidth, upscaleHeight, {
                kernel: sharp.kernel.nearest, // 🔥 no interpolation, stays pixelated
            })
            .toColorspace("srgb")
            .png({
                compressionLevel: 9,
                adaptiveFiltering: false,
                force: true,
            })
            .toFile(saveFile)
    }

    if (verbose && oneLine) {
        process.stdout.write(`\rSaving: ${saveFile}`)
    } else if (verbose) {
        verbose && console.log(`Saving: ` + saveFile)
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
