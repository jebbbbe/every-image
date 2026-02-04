import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import { shim } from "./shim.js"
import { bijectionOptions, fileTypes, channelFormats } from "../src/imageGen/options.js"
import * as imageCodec from "../src/utils/imageCodec.js"
import * as transportCodec from "../src/utils/transportCodec.js"
import * as bijections from "../src/utils/bijections/main.js"
import { SettingsManager } from "../src/imageGen/SettingsManager.js"
import { SelectedImagesManager } from "../src/imageGen/SelectedImagesManager.js"
import { ImageGenerator } from "../src/imageGen/ImageGenerator.js"

//constants init
const constants = new SettingsManager()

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

export async function renderFromCallback(callback, args = {}, extraTargets = false) {
    if (extraTargets !== false) swapRenderTargetArr(constants, extraTargets)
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
    if (extraTargets !== false) swapRenderTargetArr(constants, extraTargets)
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

// add additional targets for previz of image samples
const defaultExtraTargets = {
    renderManifest: [
        // //1:1
        { w: 8, h: 8 },
        { w: 12, h: 12 },
        { w: 128, h: 128 },
        { w: 256, h: 256 },
        { w: 512, h: 512 },
        // //2:1
        // { w: 32, h: 16 },
        // //16:9
        // { w: 32, h: 18 },
        // //3:4
        // { w: 32, h: 24 },
        // // 4:3
        // { w: 24, h: 32 },
        // //9:16
        // { w: 18, h: 32 },
        // //1:2
        // { w: 16, h: 32 },
    ],
    renderFormats: ["rgb"], //[ 'r', 'rgb' ]
    renderBijecitons: ["none"], //[ 'none', 'reverse', 'custom' ]
}

function swapRenderTargetArr(constants, extraTargets) {
    if (typeof extraTargets !== "object") {
        extraTargets = defaultExtraTargets
    }
    // can editing the props here cause an error when we try to load in josn data or validate prerendered content?
    ;[constants.renderManifest, extraTargets.renderManifest] = [extraTargets.renderManifest, constants.renderManifest]
    ;[constants.renderFormats, extraTargets.renderFormats] = [extraTargets.renderFormats, constants.renderFormats]
    ;[constants.renderBijecitons, extraTargets.renderBijecitons] = [extraTargets.renderBijecitons, constants.renderManifest]
}
