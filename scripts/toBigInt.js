import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import sharp from "sharp"
import { constants, bijectionOptions, fileTypes, channelFormats } from "../src/constants.js"
import { saveJSON } from "./saveAsset.js"
import { updateView } from "./manifest.js"
import * as decoders from "../src/imageGen/decoder.js"
import * as bijections from "../src/imageGen/bijection.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const readPath = path.join(__dirname, "../public/samples")
const savePath = path.join(__dirname, "../public/json")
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

main()
export async function main() {
    const files = readAllFiles(readPath)
    console.log(files)
    renderJsonManifest(["mountain.jpg"])
    return

    const file = path.join(readPath, assets.mountain.file)
    const width = 32
    const height = 32
    let buffer = await pathToUintArray(file, width, height)
    const data = buffer.data

    console.log(typeof data)
    console.log(data)
    // console.log("")
    // const decodedBInt = uIntToBigInt(buffer.data, width, height)
    let saveloc = path.join(readPath, "test")
    // fs.mkdirSync(saveloc, { recursive: true })
    saveloc = path.join(saveloc, "M.png")
    console.log(saveloc)
    console.log(saveloc)
    console.log(saveloc)
    console.log(saveloc)
    await saveUIntArray({
        pixeldata: data, //decodedBInt,
        width,
        height,
        saveFile: saveloc,
        fileType: "png",
        verbose: true,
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

function uIntToBigInt(uIntArr, w = 2, h = 2) {
    let decodedBInt = decoders.imageDataToRGBA(uIntArr)
    let tmpArr = decoders.rgbaToImageData(decodedBInt, w, h)
    let cBint = decoders.imageDataToRGBA(tmpArr)
    console.log(decodedBInt)
    console.log(cBint)
    console.log(cBint === decodedBInt)
    return decodedBInt
}

async function renderJsonManifest(assetsToRender) {
    const paths = new Array(assetsToRender.length)
    const titles = new Array(assetsToRender.length)
    for (let i = 0; i < assetsToRender.length; i++) {
        paths[i] = path.join(readPath, assetsToRender[i])
        titles[i] = assetsToRender[i].split(".")[0] // remove ext
    }
    const manifest = [{ w: 32, h: 32 }] //constants.renderManifest
    const formats = constants.renderFormats
    const bijectionArr = [bijectionOptions.none] //constants.renderBijecitons
    for (let k = 0; k < bijectionArr.length; k++) {
        for (let i = 0; i < formats.length; i++) {
            for (let j = 0; j < manifest.length; j++) {
                const sizes = manifest[j]
                const format = formats[i]
                const bij = bijectionArr[k]
                const bInts = updateView(sizes.w, sizes.h, format, bij, false)
                await renderJsonSlice({
                    pathArray: paths,
                    titles: titles,
                    width: sizes.w,
                    height: sizes.h,
                    formatFunction: decoders[formatMap[constants.channelFormat]],
                    biject: bijections[bijecitonMap[constants.bijectionType]],
                    verbose: true,
                })
            }
        }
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
    let saveFile = constants.imagePathSegment.replaceAll("/", "_") + ".json"
    saveFile = path.join(savePath, saveFile)
    await saveJSON({ obj: bIntFiles, saveFile, verbose })
}

export function readAllFiles(dirPath) {
    try {
        return fs.readdirSync(dirPath).filter((file) => fs.statSync(path.join(dirPath, file)).isFile())
    } catch (err) {
        console.error(`Failed to read directory ${dirPath}:`, err)
        return []
    }
}
