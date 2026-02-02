import * as fs from "fs"
import * as path from "path"
import * as core from "../core.js"
import { main as imageToBigInt } from "../imageToBigInt.js"
import { saveUIntArray, fileTypes } from "../saveAsset.js"

const share = core.share
const constants = share.constants
const imageGenerator = share.imageGenerator
const bijections = share.bijections
const locations = core.locations
const setupPreVis = core.setupPreVis
const unSetPreVis = core.unSetPreVis

const displayWidth = 512 //512 // default upscale value
const renderPerSample = 10 // 10 due to miros default grid wrap
const date = getYYMMDD()

const exportTargets = {
    renderManifest: [
        // //1:1
        // { w: 3, h: 3 },
        // { w: 4, h: 4 },
        // { w: 15, h: 15 },
        // { w: 16, h: 16 },
        /*
        { w: 31, h: 31 },
        { w: 32, h: 32 },
        { w: 63, h: 63 },
        { w: 64, h: 64 },
        { w: 127, h: 127 },
        { w: 128, h: 128 },
        { w: 255, h: 255 },
        { w: 256, h: 256 },
        { w: 511, h: 511 },
        { w: 512, h: 512 },
        */
        { w: 1023, h: 1023 },
        { w: 1024, h: 1024 },
        /*
        // //2:1
        { w: 32, h: 16 },
        // //16:9
        { w: 32, h: 18 },
        // //3:4
        { w: 32, h: 24 },
        // // 4:3
        { w: 24, h: 32 },
        // //9:16
        { w: 18, h: 32 },
        // //1:2
        { w: 16, h: 32 },
         */
    ],
    renderFormats: ["rgb"], // ["r", "rgb"]
    renderBijecitons: ["custom"], //[ 'none', 'reverse', 'custom' ]
}

// export base images to big int only... for file read...
const noneOnly = {
    ...exportTargets,
    renderBijecitons: ["none"],
}

const exportDaily = path.join(locations.previs, `/${date}`)
const exportJson = path.join(locations.previs, `/${date}/json`)
fs.mkdirSync(exportJson, { recursive: true })

await main({})
async function main({ verbose = true, oneLine = true }) {
    // run render on resized to get json representation of normal images

    await imageToBigInt({ verbose, exportDir: exportJson, renderPreVis: noneOnly })
    // change constants to match render target and bulk export
    verbose && console.log("setting up render...")
    setupPreVis(constants, exportTargets)
    await core.renderFromCallback(stub, { verbose, oneLine })
    unSetPreVis(constants, exportTargets)
}

async function stub({ verbose, oneLine }) {
    // parse obj to big int
    let baseFilename = constants.getJsonFilePath("")
    let filename = constants.getJsonFilePath()
    // bijection must be none for file read here
    const parts = filename.split("_")
    parts[0] = "none"
    filename = parts.join("_")
    const currPath = path.join(exportJson, filename)
    const jsonText = fs.readFileSync(currPath, "utf8")
    const images = JSON.parse(jsonText, constants.transportBigIntRead)
    const keys = Object.keys(images)
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i]
        const test = images[key]
        await renderSample({
            bigInt: test,
            imageTitle: `${baseFilename}_${key}`,
            width: constants.imageWidth,
            height: constants.imageHeight,
            verbose,
            oneLine,
        })
    }
}

async function renderSample({ bigInt, imageTitle, width, height, _displayWidth = displayWidth, verbose = true, oneLine = true }) {
    const upscaleWidth = _displayWidth
    const upscaleHeight = Math.floor((_displayWidth / width) * height)
    const bij = constants.bijectionFunction
    const inv = bijections.inverseMap.get(constants.bijectionType)
    let inved = inv(bigInt)
    for (let i = 0; i < renderPerSample; i++) {
        const bInt2Render = inved + BigInt(i)
        const pixeldata = imageGenerator.bigIntToImageData(bInt2Render, width, height) // biject is called in here
        const saveFile = `${exportDaily}/${imageTitle}-${i}.${fileTypes.png}`
        await saveUIntArray({
            width,
            height,
            pixeldata,
            saveFile,
            fileType: fileTypes.upscaledPng, // upscale
            upscaleWidth,
            upscaleHeight,
            verbose,
            oneLine,
        })
    }
    if (oneLine) {
        console.log("")
    }
}

function getYYMMDD(date = new Date()) {
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    const yy = String(date.getFullYear()).slice(-2)
    return `${yy}${mm}${dd}`
}
