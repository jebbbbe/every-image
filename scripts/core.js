import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { constants, bijectionOptions, fileTypes, channelFormats } from "../src/constants.js"
import { updateConstant } from "./manifest.js"
import * as imageCodec from "../src/utils/imageCodec.js"
import * as bijections from "../src/utils/bijection.js"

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
                try{
                    await callback({
                        width: sizes.w,
                        height: sizes.h,
                        formatFunction: imageCodec[formatMap[constants.channelFormat]],
                        biject: bijections[bijecitonMap[constants.bijectionType]],
                        bInts: bInts,
                        verbose: true,
                        ...args,
                    })
                }
                catch(e){
                    console.log(e)
                    return
                }
            }
        }
    }
}

export function readAllFiles(dirPath) {
    try {
        return fs.readdirSync(dirPath).filter((file) => fs.statSync(path.join(dirPath, file)).isFile())
    } catch (err) {
        console.error(`Failed to read directory ${dirPath}:`, err)
        return []
    }
}
