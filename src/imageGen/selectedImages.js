import { constants, fileTypes } from "../constants.js"
import jsonScrollManifest from "../static/jsonScrollManifest.json" // import from generated to
// convert this to a class?
class SelectedImagesManager {
    constructor(constants) {
        // compare passing constants v import singleton
        this.constants = constants
        this.sampleCount = constants.scrollbarSegmentCount
        this.imageBigInts // holds sccrollable indexes
        this.jsonScrollManifest = new Set(jsonScrollManifest)
        // await this.genBigInts()
    }

    async loadBigIntsFromFile() {
        const prefix = ""
        const file = prefix + this.constants.getJsonFilePath()
        let contents = await this._getData()
        console.log(file)
        console.log(contents)
    }
    
    async _getData(url = "https://jsonplaceholder.typicode.com/posts/1") {
        try {
            const response = await fetch(url)
            if (!response.ok) throw new Error("Network response was not ok")
            const data = await response.json()
            console.log(data)
        } catch (err) {
            console.error("Fetch error:", err)
        }
    }

    async genBigInts(max = this.constants.absoluteMax) {
        let bInts = []
        let jsonURL = constants.getJsonFilePath()
        // check if render path should exist
        if (this.jsonScrollManifest.has(jsonURL)) {
            bInts = await this._getData(jsonURL)
        } else {
            // fallback to generate if we didnt make one already, this will remove slected images
            bInts = this.generateScrollableBigInts()
        }
        return bInts
    }

    generateScrollableBigInts(max = this.constants.absoluteMax) {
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
await selectedImages.genBigInts()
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
