import { constants, fileTypes } from "../constants.js"
/*
    Writing them out like this lets me:
    overwrite with specific images,
    deal with scroll percentage mapping
    I think we load them into cache manager? 
    and have no state here?
     how to map scrolls tho...? 

*/

// convert this to a class?
export class selectedImagesManager {
    constructor(constants) {
        this.constants = constants
    }
}

// convert this to a class ???
const sampleCount = constants.scrollbarSegmentCount
export let imageBigInts = new Array(sampleCount)
genBigInts()
// window.imageBigInts = imageBigInts

export function genBigInts(max = constants.absoluteMax) {
    imageBigInts = new Array(sampleCount)
    for (let i = 0; i <= sampleCount; i++) {
        imageBigInts[i] =
            (BigInt(parseInt((i / (sampleCount - 0)) * 10_000)) * max) / BigInt(10_000)
    }
    return imageBigInts
}

export function preloadCacheFromRendered(
    cache,
    offsetRange = 1,
    fileName = "",
    filetype = fileTypes.webp
) {
    filetype = "." + filetype
    const prefix = constants.imageSrcDir
    for (let i = 0; i <= sampleCount; i++) {
        for (let j = 0; j < offsetRange; j++) {
            const bIntFromRenderer = imageBigInts[i] + BigInt(j)
            if (i === sampleCount && bIntFromRenderer > constants.absoluteMax) {
                continue
            }
            cache.putString(bIntFromRenderer, prefix + fileName + `${i}_${j}` + filetype)
        }
    }
}

function overwriteImages(precomputed, replaced = undefined) {
    // i dont have a way to prevent collisions yet.. def a smart way to do this.
    // might be faster to run this during genBigInts? idk yet
    if (replaced !== undefined) {
        replaced = new Array.from({ length: sampleCount }).fill(false)
    }
    for (let i = 0; i < precomputed.length; i++) {
        const p = Number(precomputed[i] / constants.absoluteMax)
        const idx = getNearestIndex(p)
        imageBigInts[idx] = precomputed[i]
    }
}

export function getNearestIndex(percent) {
    return Math.trunc(percent * sampleCount)
}

export function getNearestImgFromPercent(percent) {
    const idx = Math.trunc(percent * sampleCount)
    return imageBigInts[idx]
}
