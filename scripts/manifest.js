import { constants } from "../src/constants.js"
import { selectedImages } from "../src/imageGen/selectedImages.js"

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
