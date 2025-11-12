import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import { constants } from "../src/constants.js"
import * as transportCodec from "../src/utils/transportCodec.js"
import * as core from "./core.js"
import { saveJSON } from "./saveAsset.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const readPath = path.join(__dirname, "../public/json/resized")
const savePath = path.join(__dirname, "../public/json/scroll")
const manifestFile = path.join(__dirname, "../src/static/scrollManifest.json")
const defaultCopySrc = path.join(__dirname, "../public/json/scroll/" + constants.defaultScrollFile)
const defaultCopyDst = path.join(__dirname, "../src/static/defaultScroll.json")
fs.mkdirSync(readPath, { recursive: true })
fs.mkdirSync(savePath, { recursive: true })


export async function main({ verbose = true }) {
    verbose && console.log("Saving custom json to scroll array format")
    // constants.useCustomScrollImages = false // turn off
    let fileNames = []
    // rendder all scroll files
    await core.renderFromCallback(renderScrollLists, { fileNames, verbose })
    // render file name manifest for client
    await saveJSON({ obj: fileNames, saveFile: manifestFile })
    // render default positions for client
    fs.copyFileSync(defaultCopySrc, defaultCopyDst)
    verbose && console.log(`Copying: ${defaultCopySrc}`)
    verbose && console.log(`to:      ${defaultCopyDst}`)
}

async function renderScrollLists({ width = 32, height = 32, bInts = [], offsetRange, format = "rgb", verbose = true, fileNames }) {
    // read json/resized slice
    let filename = constants.getJsonFilePath()
    fileNames.push(filename)
    let currPath = path.join(readPath, filename)
    const jsonText = fs.readFileSync(currPath, "utf8")
    //parse based on storage type
    const obj = JSON.parse(jsonText, transportCodec.parseJsontoBigInt)
    // validate keys
    // tbd...
    // sort values
    const sorted = Object.values(obj).sort()
    // determine addition order
    // bInts[0] = sorted[0]
    let sIdx = 0

    // bInts[0] = sorted[sIdx++] // test
    for (let i = 1; i < bInts.length; i++) {
        if (bInts[i] > sorted[sIdx]) {
            bInts[i - 1] = sorted[sIdx++]
        }
        if (sIdx > sorted.length) {
            break
        }
    }
    let savefile = path.join(savePath, filename)
    // save file
    await saveJSON({ obj: bInts, saveFile: savefile })
}
