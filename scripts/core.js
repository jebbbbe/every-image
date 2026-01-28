import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import { shim } from "./shim.js"
import { bijectionOptions, fileTypes, channelFormats } from "../src/constants.js"
import * as imageCodec from "../src/utils/imageCodec.js"
import * as transportCodec from "../src/utils/transportCodec.js"
import * as bijections from "../src/utils/bijection.js"
import { settingsManager } from "../src/constants.js"
import { SelectedImagesManager } from "../src/imageGen/selectedImages.js"
import { ImageGenerator } from "../src/imageGen/imageGenerator.js"

//constants init
const constants = new settingsManager()
bijections.setConstantRef(constants)

// paths
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const locations = {
    sampleDir: path.join(__dirname, "../public/samples"),
    resizedDir: path.join(__dirname, "../public/json/resized"),
    scrollDir: path.join(__dirname, "../public/json/scroll"),
    renderedDir: path.join(__dirname, "../public/rendered"),
    manifestFile: path.join(__dirname, "../src/static/scrollManifest.json"),
    defaultCopySrc: path.join(__dirname, "../public/json/scroll/" + constants.defaultScrollFile),
    defaultCopyDst: path.join(__dirname, "../src/static/defaultScroll.json"),
    previs: path.join(__dirname, "../public/previs"),
}
fs.mkdirSync(locations.sampleDir, { recursive: true })
fs.mkdirSync(locations.resizedDir, { recursive: true })
fs.mkdirSync(locations.scrollDir, { recursive: true })
fs.mkdirSync(locations.renderedDir, { recursive: true })
fs.mkdirSync(locations.previs, { recursive: true })
fs.mkdirSync(path.join(__dirname, "../src/static"), { recursive: true })
export { locations }

// shared ctx setup
constants.scrollBasePath = locations.scrollDir + "/"
const selectedImages = new SelectedImagesManager(constants)
const imageGenerator = new ImageGenerator(constants)
// overwrite this method to use fs instead of fetch, so we can get files in same format with node
selectedImages._getData = function (url) {
    url = this.constants.scrollBasePath + url
    const jsonText = fs.readFileSync(url, "utf8")
    const obj = JSON.parse(jsonText, constants.transportBigIntRead)
    return obj
}
await selectedImages.genBigInts()
const share = { constants, bijectionOptions, fileTypes, channelFormats, imageCodec, transportCodec, bijections, imageGenerator }
export { share }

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
    const manifest = constants.renderManifest
    const formats = constants.renderFormats
    const bijectionArr = constants.renderBijecitons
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

export async function updateConstant(w, h, f, b, runGenBigInts = true) {
    constants.imageWidth = w
    constants.imageHeight = h
    constants.channelFormat = f
    constants.updateBijection(b)
    constants.updateSettings()
    if (!runGenBigInts) return
    return await selectedImages.genBigInts()
}
