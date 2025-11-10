import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import sharp from "sharp"
import { constants, bijectionOptions, fileTypes, channelFormats } from "../src/constants.js"
import { saveJSON } from "./saveAsset.js"
import { updateConstant } from "./manifest.js"
import * as imageCodec from "../src/utils/imageCodec.js"
import * as bijections from "../src/utils/bijection.js"
import * as core from "./core.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const readPath = path.join(__dirname, "../public/samples")
const savePath = path.join(__dirname, "../public/json/resized")
fs.mkdirSync(readPath, { recursive: true })
fs.mkdirSync(savePath, { recursive: true })
const assets = {
    mountain: {
        file: "mountain.jpg",
    },
}

// read a image and generate a big int.
// will have to worry about aspect and resolution of render manifest....
// prob best to make json and load in the background...?
/* 
output in json
save with same file format, bijeciton/format/W+H/Index+offset
{
    "mountain" : "bigIntStuff"
}
*/

const formatMap = {
    r: "imageDataToR",
    // g: "g",
    // b: "b",
    // rg: "rg",
    // gb: "gb",
    // rb: "rb",
    rgb: "imageDataToRGB",
    rgba: "imageDataToRGBA",
}
const bijecitonMap = {
    none: "none",
    reverse: "reverse",
}

export async function main({ verbose = true }) {
    const assetsToRender = core.readAllFiles(readPath)
    const paths = new Array(assetsToRender.length)
    const titles = new Array(assetsToRender.length)
    for (let i = 0; i < assetsToRender.length; i++) {
        paths[i] = path.join(readPath, assetsToRender[i])
        titles[i] = assetsToRender[i].split(".")[0] // remove ext
    }

    await core.renderFromCallback(renderJsonSlice, {
        pathArray: paths,
        titles: titles,
        verbose: verbose,
    })
}

async function pathToUintArray(filePath, width, height, fit = "cover") {
    const pipeline = sharp(filePath)
        .resize({ width, height, fit })
        .ensureAlpha() // ensures 4 channels (RGBA)
        // .toColorspace("rgb")
        .raw()
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true })
    const uint = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength)
    return {
        data: uint,
        width: info.width,
        height: info.height,
        channels: 4,
        stride: info.width * 4,
    }
}

async function renderJsonSlice({ pathArray = [], titles = [], width = 32, height = 32, formatFunction, biject, verbose = true }) {
    let bIntFiles = {}
    for (let i = 0; i < pathArray.length; i++) {
        const file = pathArray[i]
        const buffer = await pathToUintArray(file, width, height)
        let bInt = formatFunction(buffer.data)
        bInt = biject(bInt)
        bIntFiles[titles[i]] = bInt
    }
    let saveFile = constants.getJsonFilePath()
    saveFile = path.join(savePath, saveFile)
    await saveJSON({ obj: bIntFiles, saveFile, verbose })
}
