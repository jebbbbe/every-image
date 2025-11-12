import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import { updateConstant } from "./manifest.js"

import { shim } from "./shim.js"
import { constants, bijectionOptions, fileTypes, channelFormats } from "../src/constants.js"
import * as imageCodec from "../src/utils/imageCodec.js"
import * as transportCodec from "../src/utils/transportCodec.js"
import * as bijections from "../src/utils/bijection.js"

const share = { constants, bijectionOptions, fileTypes, channelFormats, imageCodec, transportCodec, bijections }
export { share }

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const locaitons = {
    sampleDir: path.join(__dirname, "../public/samples"),
    resizedDir: path.join(__dirname, "../public/json/resized"),
    scrollDir: path.join(__dirname, "../public/json/scroll"),
    renderedDir: path.join(__dirname, "../public/rendered"),
    manifestFile: path.join(__dirname, "../src/static/scrollManifest.json"),
    defaultCopySrc: path.join(__dirname, "../public/json/scroll/" + constants.defaultScrollFile),
    defaultCopyDst: path.join(__dirname, "../src/static/defaultScroll.json"),
}
fs.mkdirSync(locaitons.sampleDir, { recursive: true })
fs.mkdirSync(locaitons.resizedDir, { recursive: true })
fs.mkdirSync(locaitons.scrollDir, { recursive: true })
fs.mkdirSync(locaitons.renderedDir, { recursive: true })
fs.mkdirSync(path.join(__dirname, "../src/static"), { recursive: true })

export { locaitons }

const formatMap = {
    r: "imageDataToR",
    // g: "g",
    // b: "b",
    // rg: "rg",
    // gb: "gb",
    // rb: "rb",s
    rgb: "imageDataToRGB",
    rgba: "imageDataToRGBA",
}
const bijecitonMap = {
    none: "none",
    reverse: "reverse",
}

export async function renderFromCallback(callback, args = {}) {
    // const manifest = constants.renderManifest
    // const formats = constants.renderFormats
    // const bijectionArr = constants.renderBijecitons
    const manifest = [
        { w: 32, h: 32 },
        { w: 64, h: 64 },
    ]
    const formats = ["r", "rgb"]
    const bijectionArr = [bijectionOptions.none, bijectionOptions.reverse]
    for (let i = 0; i < bijectionArr.length; i++) {
        for (let j = 0; j < formats.length; j++) {
            for (let k = 0; k < manifest.length; k++) {
                const bij = bijectionArr[i]
                const format = formats[j]
                const sizes = manifest[k]
                const bInts = await updateConstant(sizes.w, sizes.h, format, bij)
                try {
                    await callback({
                        width: sizes.w,
                        height: sizes.h,
                        channelFormat: constants.channelFormat,
                        formatFunction: imageCodec[formatMap[constants.channelFormat]],
                        bijectionType: constants.bijectionType,
                        bijectFunction: bijections[bijecitonMap[constants.bijectionType]],
                        bigIntArray: bInts,
                        verbose: true,
                        ...args,
                    })
                } catch (e) {
                    console.log(e)
                    return
                }
            }
        }
    }
}
