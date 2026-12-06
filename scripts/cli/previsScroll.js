import * as fs from "fs"
import * as path from "path"
import { locations, share, updateConstant } from "../core.js"
import { saveUIntArray, fileTypes } from "../saveAsset.js"

const displayWidth = 512
const { constants, imageGenerator } = share
const width = constants.imageWidth
const height = constants.imageHeight
const bigIntArray = await updateConstant(width, height, constants.channelFormat, constants.bijectionType)

const date = new Date()
const yy = String(date.getFullYear()).slice(-2)
const mm = String(date.getMonth() + 1).padStart(2, "0")
const dd = String(date.getDate()).padStart(2, "0")
const exportDir = path.join(locations.previs, `${yy}${mm}${dd}-scroll-pegs`)
fs.mkdirSync(exportDir, { recursive: true })

const prefix = constants.getJsonFilePath("")
const digits = String(bigIntArray.length - 1).length

for (let i = 0; i < bigIntArray.length; i++) {
    const pixeldata = imageGenerator.bigIntToImageData(bigIntArray[i], width, height)
    const index = String(i).padStart(digits, "0")
    await saveUIntArray({
        pixeldata,
        width,
        height,
        saveFile: path.join(exportDir, `${prefix}-${index}.png`),
        fileType: fileTypes.upscaledPng,
        upscaleWidth: displayWidth,
        upscaleHeight: Math.floor((displayWidth / width) * height),
        oneLine: true,
    })
}
console.log(`\nSaved ${bigIntArray.length} scroll pegs to ${exportDir}`)
