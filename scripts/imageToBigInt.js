import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import sharp from "sharp"
import * as core from "./core.js"
import { saveJSON, readAllFiles } from "./saveAsset.js"

const share = core.share
const constants = share.constants
const locations = core.locations
const bijections = share.bijections

export async function main({ verbose = true, renderPreVis = false }) {
    verbose && console.log("")
    verbose && console.log("Converting custom images to json")
    constants.useCustomScrollImages = false // turn off
    const assetsToRender = readAllFiles(locations.sampleDir)
    const pathArray = new Array(assetsToRender.length)
    const titles = new Array(assetsToRender.length)
    for (let i = 0; i < assetsToRender.length; i++) {
        pathArray[i] = path.join(locations.sampleDir, assetsToRender[i])
        titles[i] = assetsToRender[i].split(".")[0] // remove ext
    }
    if (renderPreVis !== false) setupPreVis(constants, renderPreVis)
    await core.renderFromCallback(renderJsonSlice, {
        pathArray: pathArray,
        titles: titles,
        verbose: verbose,
    })
    if (renderPreVis !== false) unSetPreVis(constants, renderPreVis)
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

async function renderJsonSlice({
    pathArray = [],
    titles = [],
    width = 32,
    height = 32,
    formatFunction,
    bijectFunction,
    bijectionType,
    verbose = true,
    renderTest = false,
}) {
    let bIntFiles = {}
    let bijInv = bijections.inverseMap.get(bijectionType)
    if (bijectionType === undefined) {
        console.error("couldnt find Inverse Bijeciton")
        bijInv = bijections.none
    }

    for (let i = 0; i < pathArray.length; i++) {
        const file = pathArray[i]
        const buffer = await pathToUintArray(file, width, height)
        let bInt = formatFunction(buffer.data)
        // bInt = bijectFunction(bInt) // we need this to be inverted?
        bInt = bijInv(bInt) // we need this to be inverted?
        bIntFiles[titles[i]] = bInt
    }
    let saveFile = constants.getJsonFilePath()
    saveFile = path.join(locations.resizedDir, saveFile)
    await saveJSON({ obj: bIntFiles, saveFile, verbose, codex: constants.transportBigIntWrite })
}

// add additional targets for previz of image samples
const defaultExtraTargets = {
    renderManifest: [
        // //1:1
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
    renderFormats: [], //[ 'r', 'rgb' ]
    renderBijecitons: [], //[ 'none', 'reverse', 'custom' ]
}
function setupPreVis(constants, extraTargets) {
    if (typeof extraTargets !== "object") extraTargets = defaultExtraTargets
    constants.renderManifest = constants.renderManifest.concat(extraTargets.renderManifest)
    constants.renderFormats = constants.renderFormats.concat(extraTargets.renderFormats)
    constants.renderBijecitons = constants.renderBijecitons.concat(extraTargets.renderBijecitons)
}
function unSetPreVis(constants, extraTargets) {
    if (typeof extraTargets !== "object") extraTargets = defaultExtraTargets
    constants.renderManifest = constants.renderManifest.filter((el) => !extraTargets.renderManifest.includes(el))
    constants.renderFormats = constants.renderFormats.filter((el) => !extraTargets.renderFormats.includes(el))
    constants.renderBijecitons = constants.renderBijecitons.filter((el) => !extraTargets.renderBijecitons.includes(el))
}
