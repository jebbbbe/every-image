import { shim } from "../shim.js"
import * as fs from "fs"
import * as path from "path"
import * as core from "../core.js"
import { saveJSON } from "../saveAsset.js"
import { log } from "console"

const share = core.share
const constants = share.constants
const transportCodec = share.transportCodec
const locations = core.locations

export async function main({ verbose = true }) {
    verbose && console.log("")
    verbose && console.log("Saving custom json to scroll array format")
    constants.useCustomScrollImages = false // turn off
    let fileNames = []
    // rendder all scroll files
    await core.renderFromCallback(renderScrollLists, { fileNames, verbose })
    // render file name manifest for client
    await saveJSON({ obj: fileNames, saveFile: locations.manifestFile, codex: constants.transportBigIntWrite })
    // render default positions for client
    fs.copyFileSync(locations.defaultCopySrc, locations.defaultCopyDst)
    verbose && console.log(`Copying: ${locations.defaultCopySrc}`)
    verbose && console.log(`to:      ${locations.defaultCopyDst}`)
}

async function renderScrollLists({ bigIntArray = [], bijectionType, verbose = true, fileNames }) {
    // read json/resized slice
    let filename = constants.getJsonFilePath()
    fileNames.push(filename)
    let currPath = path.join(locations.resizedDir, filename)
    const jsonText = fs.readFileSync(currPath, "utf8")
    //parse based on storage type
    const obj = JSON.parse(jsonText, constants.transportBigIntRead)
    // sort values
    const sorted = Object.values(obj).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    // merge into sort
    const mergeResult = mergeSort(bigIntArray, sorted)
    let savefile = path.join(locations.scrollDir, filename)
    // console.log(savefile)
    // console.log(mergeResult)
    await saveJSON({ obj: mergeResult, saveFile: savefile, verbose, codex: constants.transportBigIntWrite })
}

function mergeSort(target, overwrite, fmt = 0) {
    // 0<=target[i]<=n
    // 0<overwrite[i]<n
    // target[0] = 0n
    // target[-1] = n
    /* 
      wont inclued 0 or n in overwrite as we will always default to them being start/end of target.
      script wont overwrite target[0] or target[-1]
    */
    const min = target[0]
    const max = target[target.length - 1]
    const samples = [...new Set(overwrite)].filter((value) => value > min && value < max)
    if (samples.length > target.length - 2) {
        throw new Error(`Not enough scroll slots for ${samples.length} samples; increase scrollbarSegmentCount`)
    }
    const pegs = [...target]
    let previousSlot = 0
    let objMap = {}
    for (let i = 0; i < samples.length; i++) {
        const nextPeg = pegs.findIndex((value) => value > samples[i])
        const preferredSlot = nextPeg - 1
        const lastAvailableSlot = target.length - 1 - (samples.length - i)
        const slot = Math.max(previousSlot + 1, Math.min(preferredSlot, lastAvailableSlot))
        objMap[slot] = samples[i]
        target[slot] = samples[i]
        previousSlot = slot
    }
    if (fmt === 0) {
        return target
    }
    return objMap
}
