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
class SelectedImagesManager {
    constructor(constants) {
        this.constants = constants
        this.sampleCount = constants.scrollbarSegmentCount
        this.imageBigInts // holds sccrollable indexes
        this.genBigInts()
    }

    genBigInts(max = this.constants.absoluteMax) {
        this.sampleCount = constants.scrollbarSegmentCount
        this.imageBigInts = new Array(this.sampleCount)
        for (let i = 0; i <= this.sampleCount; i++) {
            this.imageBigInts[i] = (BigInt(parseInt((i / (this.sampleCount - 0)) * 10_000)) * max) / BigInt(10_000)
        }
        return this.imageBigInts
    }

    preloadCacheFromRendered(cache, offsetRange = 1, fileName = "", filetype = fileTypes.webp) {
        filetype = "." + filetype
        const prefix = constants.imageSrcDir
        for (let i = 0; i <= this.sampleCount; i++) {
            for (let j = 0; j < offsetRange; j++) {
                const bIntFromRenderer = this.imageBigInts[i] + BigInt(j)
                if (i === this.sampleCount && bIntFromRenderer > constants.absoluteMax) {
                    continue
                }
                cache.putString(bIntFromRenderer, prefix + fileName + `${i}_${j}` + filetype)
            }
        }
    }

    overwriteImages(precomputed, replaced = undefined) {
        // i dont have a way to prevent collisions yet.. def a smart way to do this.
        // might be faster to run this during genBigInts? idk yet
        if (replaced !== undefined) {
            replaced = new Array.from({ length: this.sampleCount }).fill(false)
        }
        for (let i = 0; i < precomputed.length; i++) {
            const p = Number(precomputed[i] / constants.absoluteMax)
            const idx = getNearestIndex(p)
            this.imageBigInts[idx] = precomputed[i]
        }
    }

    getNearestIndex(percent) {
        return Math.trunc(percent * this.sampleCount)
    }

    getNearestImgFromPercent(percent) {
        const idx = Math.trunc(percent * this.sampleCount)
        return this.imageBigInts[idx]
    }
}

export const selectedImages = new SelectedImagesManager(constants)

// convert this to a class ???
// const sampleCount = constants.scrollbarSegmentCount
// export let imageBigInts = new Array(sampleCount)
// genBigInts()
// window.imageBigInts = imageBigInts

// export function genBigInts(max = constants.absoluteMax) {
//     imageBigInts = new Array(sampleCount)
//     for (let i = 0; i <= sampleCount; i++) {
//         imageBigInts[i] = (BigInt(parseInt((i / (sampleCount - 0)) * 10_000)) * max) / BigInt(10_000)
//     }
//     return imageBigInts
// }

// export function preloadCacheFromRendered(cache, offsetRange = 1, fileName = "", filetype = fileTypes.webp) {
//     filetype = "." + filetype
//     const prefix = constants.imageSrcDir
//     for (let i = 0; i <= this.sampleCount; i++) {
//         for (let j = 0; j < offsetRange; j++) {
//             const bIntFromRenderer = this.imageBigInts[i] + BigInt(j)
//             if (i === this.sampleCount && bIntFromRenderer > constants.absoluteMax) {
//                 continue
//             }
//             cache.putString(bIntFromRenderer, prefix + fileName + `${i}_${j}` + filetype)
//         }
//     }
// }

// function overwriteImages(precomputed, replaced = undefined) {
//     // i dont have a way to prevent collisions yet.. def a smart way to do this.
//     // might be faster to run this during genBigInts? idk yet
//     if (replaced !== undefined) {
//         replaced = new Array.from({ length: this.sampleCount }).fill(false)
//     }
//     for (let i = 0; i < precomputed.length; i++) {
//         const p = Number(precomputed[i] / constants.absoluteMax)
//         const idx = getNearestIndex(p)
//         this.imageBigInts[idx] = precomputed[i]
//     }
// }

// export function getNearestIndex(percent) {
//     return Math.trunc(percent * this.sampleCount)
// }

// export function getNearestImgFromPercent(percent) {
//     const idx = Math.trunc(percent * this.sampleCount)
//     return this.imageBigInts[idx]
// }
