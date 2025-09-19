import { constants } from "../constants.js"
/*
    Writing them out like this lets me:
    overwrite with specific images,
    deal with scroll percentage mapping
    I think we load them into cache manager? 
    and have no state here?
     how to map scrolls tho...? 

*/
const sampleCount = constants.scrollbarSegmentCount
export let imageBigInts = new Array(sampleCount)

genBigInts()
export function genBigInts() {
    imageBigInts = new Array(sampleCount)
    for (let i = 0; i <= sampleCount; i++) {
        imageBigInts[i] = (BigInt(parseInt((i / sampleCount) * 10_000)) * constants.absoluteMax) / BigInt(10_000)
    }
    return imageBigInts
}

export function preloadCacheFromRendered(cache, offsetRange = 1, folder = "./rendered/", fileName = "output_", filetype = "png") {
    fileName = folder + fileName
    filetype = "." + filetype
    for (let i = 0; i <= sampleCount; i++) {
        for (let j = 0; j < offsetRange; j++) {
            // cache.putString(imageBigInts[i], "./rendered/output_4.png")
            console.log(fileName + `${i}_${j}` + filetype)
            cache.putString(imageBigInts[i] + BigInt(j), fileName + `${i}_${j}` + filetype)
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
