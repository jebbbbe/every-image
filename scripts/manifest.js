import * as fs from "fs"
import { constants } from "../src/constants.js"
import { selectedImages } from "../src/imageGen/selectedImages.js"
import * as transportCodec from "../src/utils/transportCodec.js"

// overwrite this method to use fs instead of fetch, so we can get files in same format with node
selectedImages._getData = function (url) {
    url = this.constants.scrollBasePath + url
    const jsonText = fs.readFileSync(url, "utf8")
    const obj = JSON.parse(jsonText, transportCodec.parseJsontoBigInt)
    return obj
}

export async function tmpView() {
    // return customView
    return await selectedImages.genBigInts()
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

export const customView = [
    0n,
    1n,
    1_000_000n,
    1_000_000_000n,
    1_000_000_000_000n,
    1_000_000_000_000_000n,
    1_000_000_000_000_000_000n,
    1_000_000_000_000_000_000_000n,
    1_000_000_000_000_000_000_000_000n,
    constants.absoluteMax - 1n,
]
