import { constants, fileTypes } from "../constants.js"
import * as transportCodec from "../utils/transportCodec.js"
import jsonScrollManifest from "../static/scrollManifest.json" with { type: "json" }
import defaultScrollContent from "../static/defaultScroll.json" with { type: "json" }

for(let i = 0; i <defaultScrollContent.length ; i ++){
    defaultScrollContent[i] = transportCodec.parseJsontoBigInt(undefined, defaultScrollContent[i])
}

class SelectedImagesManager {
    constructor(constants) {
        // compare passing constants v import singleton
        this.constants = constants
        this.sampleCount = constants.scrollbarSegmentCount
        this.imageBigInts // holds sccrollable indexes
        this.jsonScrollManifest = new Set(jsonScrollManifest)
        this.fetchCache = new Map()
        this.fetchCache.set(constants.defaultScrollFile,defaultScrollContent)
    }

    async genBigInts() {
        let bInts;
        let jsonURL = constants.getJsonFilePath()
        if (this.constants.useCustomScrollImages && this.jsonScrollManifest.has(jsonURL)) {
            // check if render path should exist
            const fetched = this.fetchCache.get(jsonURL)
            if(fetched === undefined){
                try{
                    // fetch 
                    bInts = await this._getData(jsonURL)
                    this.fetchCache.set(jsonURL, bInts)
                    console.warn("load sucsess")
                }catch(err){
                    // generate for fallback
                    console.error(err)
                    bInts = this.generateScrollableBigInts()
                }
            }else{
                // use pre-fetched data
                console.warn("already fetched")
                bInts = fetched
            }
        } else {
            // fallback to generate if we didnt make one already, this will remove slected images
            bInts = this.generateScrollableBigInts()
        }
        this.imageBigInts = bInts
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

    async _getData(url = this.constants.defaultScrollFile) {
        url = this.constants.scrollBasePath + url
        try {
            const response = await fetch(url)
            if (!response.ok) throw new Error("Network response was not ok")
            // const data = await response.json() // requires custom parser to ddeal with big int
            const text = await response.text();
            const data = JSON.parse(text, transportCodec.parseJsontoBigInt);
            return data
        } catch (err) {
            console.error("Fetch error:", err)
        }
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