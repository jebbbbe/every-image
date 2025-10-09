import { constants } from "../src/constants.js"
import { genBigInts } from "../src/imageGen/selectedImages.js"

export const currView = genBigInts()

export function getView(w,h, f){
    constants.imageWidth = w
    constants.imageHeight = h
    constants.channelFormat = f
    constants.updateSettings()
    return genBigInts()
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
