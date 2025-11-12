import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
// import { fileURLToPath } from "url"
// import { constants, fileTypes } from "../src/constants.js"
import { bigIntToImageData } from "../src/imageGen/imageGenerator.js"
import { saveUIntArray } from "./saveAsset.js"
import * as core from "./core.js"

const share = core.share
const constants = share.constants
const transportCodec = share.transportCodec
const bijections = share.bijections
const fileTypes = share.fileTypes
const locaitons = core.locaitons

// const __filename = fileURLToPath(import.meta.url)
// const __dirname = path.dirname(__filename)
// const savePath = path.join(__dirname, "../public/rendered")
// const jsonReadPath = path.join(__dirname, "../public")
// fs.mkdirSync(savePath, { recursive: true })

export async function main({ verbose = true, useCustomScrollImages = true, fileType = fileTypes.webp }) {
    verbose && console.log("Saving Images as webp")
    constants.useCustomScrollImages = true//useCustomScrollImages // turn off
    constants.scrollBasePath = locaitons.scrollDir + "/" //path.join(jsonReadPath, constants.scrollBasePath) // turn off

    await core.renderFromCallback(renderSlice, {
        offsetRange: constants.scrollbarSegmentRangeOffset,
        verbose: verbose,
        fileType: fileType,
    })
}

/*
renders a batch of images, only good for a single w,h combo. 
renders by specific BigInt so we can divide the spectum up, or use specific numbers
*/
async function renderSlice({
    width = 32,
    height = 32,
    bigIntArray = [],
    bij,
    offsetRange,
    format = "rgb",
    fileType = fileTypes.webp,
    verbose = true,
}) {
    const currSavePath = path.join(locaitons.renderedDir, constants.imagePathSegment)
    fs.mkdirSync(currSavePath, { recursive: true })
    for (let i = 0; i < bigIntArray.length; i++) {
        for (let j = 0; j < offsetRange; j++) {
            let bInt2Render = bigIntArray[i] + BigInt(j)
            // if (i === bigIntArray.length - 1) {
            //     // adjust offset so we dont go out of bounds. the last i+J should actually be the last val in bigIntArray
            //     bInt2Render = bigIntArray[i] + BigInt(j - offsetRange - 1)
            //     console.log(bInt2Render, bigIntArray[bigIntArray.length - 1])
            // }
            // fix for absolute max case here... also with rendering it fn...
            if (bInt2Render > constants.absoluteMax) {
                continue
            }
            const pixeldata = bigIntToImageData(bInt2Render, width, height)
            const saveFile = constants.createImageFilePath({
                prefix: locaitons.renderedDir,
                idx: i,
                offset: j,
                ext: fileType === fileTypes.png ? "png" : "webp",
            })
            try {
                await saveUIntArray({ pixeldata, width, height, saveFile, fileType, verbose })
            } catch (e) {
                throw new Error(e)
            }
        }
    }
}
