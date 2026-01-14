import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import * as core from "./core.js"
import { saveJSON } from "./saveAsset.js"
import { log } from "console"

const share = core.share
const constants = share.constants
const transportCodec = share.transportCodec
const locaitons = core.locaitons

export async function main({ verbose = true }) {
    verbose && console.log("")
    verbose && console.log("Saving custom json to scroll array format")
    constants.useCustomScrollImages = false // turn off
    let fileNames = []
    // rendder all scroll files
    await core.renderFromCallback(renderScrollLists, { fileNames, verbose })
    // render file name manifest for client
    await saveJSON({ obj: fileNames, saveFile: locaitons.manifestFile, codex: constants.transportBigIntWrite })
    // render default positions for client
    fs.copyFileSync(locaitons.defaultCopySrc, locaitons.defaultCopyDst)
    verbose && console.log(`Copying: ${locaitons.defaultCopySrc}`)
    verbose && console.log(`to:      ${locaitons.defaultCopyDst}`)
}

async function renderScrollLists({ bigIntArray = [], bijectionType, verbose = true, fileNames }) {
    // read json/resized slice
    let filename = constants.getJsonFilePath()
    fileNames.push(filename)
    let currPath = path.join(locaitons.resizedDir, filename)
    const jsonText = fs.readFileSync(currPath, "utf8")
    //parse based on storage type
    const obj = JSON.parse(jsonText, constants.transportBigIntRead)
    // validate keys
    // tbd...
    // sort values
    const sorted = Object.values(obj).sort()
    // determine addition order
    // bigIntArray[0] = sorted[sIdx++] // test
    let sIdx = 0
    for (let i = 1; i < bigIntArray.length; i++) {
        if (bigIntArray[i] > sorted[sIdx]) {
            bigIntArray[i - 1] = sorted[sIdx++]
        }
        if (sIdx > sorted.length) {
            break
        }
    }
    let savefile = path.join(locaitons.scrollDir, filename)
    await saveJSON({ obj: bigIntArray, saveFile: savefile, verbose, codex: constants.transportBigIntWrite })
}
