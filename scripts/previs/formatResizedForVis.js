import * as fs from "fs"
import * as path from "path"
import * as core from "../core.js"
import { getInverse } from "../../src/utils/bijections/inverseMap.js"
import { main as imageToBigInt } from "../renderBuild/imageToBigInt.js"
import { saveUIntArray, fileTypes } from "../saveAsset.js"

const share = core.share
const constants = share.constants
const imageGenerator = share.imageGenerator
const bijections = share.bijections
const locations = core.locations

const date = getYYMMDD()

const exportDaily = path.join(locations.previs, `/${date}`)
const exportJson = path.join(locations.previs, `/${date}/json`)
fs.mkdirSync(exportJson, { recursive: true })

export async function main({ extraTargets = false, displayWidth = 512, renderPerSample = 10, imgCnt = 1000, verbose = true, oneLine = true }) {
    // export base images to big int only... for file read...
    const noneOnlyExtraTargets = {
        ...extraTargets,
        renderBijecitons: ["none"],
    }

    // run render on resized to get json representation of normal images
    await imageToBigInt({ verbose, exportDir: exportJson, extraTargets: noneOnlyExtraTargets })

    // change constants to match render target and bulk export
    verbose && console.log("setting up render...")
    await core.renderFromCallback(stub, { verbose, oneLine, displayWidth, imgCnt, renderPerSample }, extraTargets)
}

async function stub({ verbose, oneLine, displayWidth, imgCnt, renderPerSample }) {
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
    const iter = Math.min(keys.length, imgCnt)
    for (let i = 0; i < iter; i++) {
        const key = keys[i]
        const test = images[key]
        await renderSample({
            bigInt: test,
            imageTitle: `${baseFilename}_${key}`,
            width: constants.imageWidth,
            height: constants.imageHeight,
            displayWidth,
            renderPerSample,
            verbose,
            oneLine,
        })
    }
}

async function renderSample({ bigInt, imageTitle, width, height, displayWidth, renderPerSample, verbose = true, oneLine = true }) {
    const upscaleWidth = displayWidth
    const upscaleHeight = Math.floor((displayWidth / width) * height)
    const bij = constants.bijectionFunction
    const inv = getInverse(bij)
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
