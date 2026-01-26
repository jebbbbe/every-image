import * as imageCodec from "./utils/imageCodec.js"
import * as transportCodec from "./utils/transportCodec.js"
import * as bijections from "./utils/bijection.js"
import { updateParams, customBijection } from "./utils/bijections/customBijection.js"

const assetBase = import.meta?.env?.VITE_ASSET_BASE || ""

const b8 = {
    bits: 8, // number of bits per chunk
    valueCount: 256, //2^8 = 256^1
}
const b16 = {
    bits: 16, // number of bits per chunk
    valueCount: 65536, //2^16 = 256^2
}
const b24 = {
    bits: 24, // number of bits per chunk
    valueCount: 16777216, // total distinct values = 2^24 = 256^3
}
const b32 = {
    bits: 32, // number of bits per chunk
    valueCount: 4294967296, //2^32 = 256^4
}

export const formatData = {
    r: { name: "r", ...b8 },
    g: { name: "g", ...b8 },
    b: { name: "b", ...b8 },
    rg: { name: "rg", ...b16 },
    gb: { name: "gb", ...b16 },
    rb: { name: "rb", ...b16 },
    rgb: { name: "rgb", ...b24 },
    rgba: { name: "rgba", ...b32 },
}
export const channelFormats = {
    r: "r",
    // g: "g",
    // b: "b",
    // rg: "rg",
    // gb: "gb",
    // rb: "rb",
    rgb: "rgb",
    rgba: "rgba",
}

export const fileTypes = {
    png: "png",
    webp: "webp",
}
export const bijectionOptions = {
    none: "none",
    reverse: "reverse",
    randomAffine: "randomAffine",
    randomChunkAffine: "randomChunkAffine",
    rotateLeftByPixel: "rotateLeftByPixel",
    rotateRightByPixel: "rotateRightByPixel",
    custom: "custom",
}

export class settingsManager {
    constructor() {
        this.startRow = 0n
        this.rowCount = 20
        this.colCount = 3
        this.maxActiveImg = this.rowCount * this.colCount
        this.maxImgElem = 500 // dont update...?
        this.pixelateImages = true

        this.imageWidth = 32
        this.imageHeight = 32
        this.imageAspect = 1
        this.pixelCount = this.imageWidth * this.imageHeight
        this.channelFormat = channelFormats.rgb
        this.formatData = formatData[this.channelFormat]
        this.decoderFunction = imageCodec.rgbToImageData
        this.absoluteMin = 0n
        this.absoluteMax = BigInt(2) ** BigInt(this.formatData.bits * 32 * 32) - 1n // 256^(3(32*32)) === 2^(24(32*32)) === 2^24576
        this.absoluteMaxBitLength = 3 * 8 * 32 * 32 // this might need to be a big int at some point
        // Rough storage calc= 32x32 RGBA = 4KB per image; 500/2 MB budget => ~64000 entries
        // must divide by 2 as use big int as key, so image data is used twice... not counting runtime....
        this.bytesPerImage = 32 * 32 * 4
        this.maxStorageBytes = 250 * (1024 * 1024)
        this.maxEntries = Math.floor((250 * 1024 * 1024) / 4096)

        // for image generation
        this.maxConcurrency = navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4
        // this.maxConcurrency = 3

        this.usePreloadedScroll = true // quantize scroll position for rendered images
        this.usePreloadedCache = true // put rendered Images in cache
        this.useCustomScrollImages = true // enable/ disable custom images for the scroll bar
        this.scrollbarSegmentCount = 50
        this.scrollbarSegmentRangeOffset = this.colCount * 3 // n rows * colCount

        this.bijectionType = bijectionOptions.custom
        this.bijectionFunction

        // REMOTE
        const cdnURL = assetBase
        this.imageBasePath = cdnURL + "/rendered" // if srcs are on a cdn later, I did str adds instead of bloating the cache with url base in every entry.
        this.scrollBasePath = cdnURL + "/json/scroll/"
        this.imageSrcDir = ""
        this.imagePathSegment = ""
        this.defaultScrollFile = "none_rgb_32_32.json"
        this.renderManifest = [
            // // 1:1
            // { w: 1, h: 1 },
            // { w: 2, h: 2 },
            // { w: 3, h: 3 },
            { w: 4, h: 4 },
            { w: 32, h: 32 },
            { w: 63, h: 63 },
            { w: 64, h: 64 },

            // //2:1
            // { w: 32, h: 16 },
            // //16:9
            // { w: 32, h: 18 },
            // //3:4
            // { w: 32, h: 24 },
            // // 4:3
            // { w: 24, h: 32 },
            // //9:16
            // { w: 18, h: 32 },
            // //1:2
            // { w: 16, h: 32 },
        ]
        this.renderFormats = ["r", "rgb"] //Object.keys(channelFormats)
        this.renderBijecitons = [bijectionOptions.none, bijectionOptions.reverse, bijectionOptions.custom]
        this.rendersInManifest = false
        this.transportBigIntWrite = transportCodec.stringifyBigIntToJsonOctal // stringifyBigIntToJson
        this.transportBigIntRead = transportCodec.parseJsontoBigInt

        this.updateSettings()
    }
    updateSettings() {
        //eventauly hard code everything when not testing
        this.updateImageDimentions()
        this.updateChannelFormat()
        this.updateActiveImgCount()
        this.checkRenderManifest()
        this.setImageSrcDir()
        this.updateBijection()
        //external
        updateParams(this)
    }
    updateImageDimentions(width = this.imageWidth, height = this.imageHeight) {
        this.imageWidth = width
        this.imageHeight = height
        this.pixelCount = this.imageWidth * this.imageHeight
        this.caculateAbsoluteMax()
        this.caculateMaxEntries() // not gonna worry about this edge case
        this.updateCSS()
    }
    updateChannelFormat(format = this.channelFormat) {
        if (channelFormats[format] === undefined) {
            console.error("unknown channel format")
            return
        }
        this.channelFormat = format
        this.formatData = formatData[format]
        this.caculateAbsoluteMax()
        this.setDecoder()
    }
    updateActiveImgCount(row = this.rowCount, col = this.colCount) {
        this.rowCount = row
        this.colCount = col
        this.maxActiveImg = this.rowCount * this.colCount
        this.maxActiveImg = Math.min(this.maxActiveImg, this.maxImgElem)
    }
    checkRenderManifest() {
        // needs update!!!
        const m = this.renderManifest
        for (let i = 0; i < m.length; i++) {
            if (m[i].w === this.imageWidth && m[i].h === this.imageHeight) {
                this.rendersInManifest = true
                return this.rendersInManifest
            }
        }
        this.rendersInManifest = false
        return this.rendersInManifest
    }
    setImageSrcDir() {
        this.imagePathSegment = `${this.bijectionType}/${this.channelFormat}/${this.imageWidth}_${this.imageHeight}`
        this.imageSrcDir = `${this.imageBasePath}/${this.imagePathSegment}/`
    }
    createImageFilePath({ prefix = "", idx = 0, offset = 1, ext = "webp" }) {
        if (prefix && !prefix.endsWith("/")) {
            prefix += "/"
        }
        return `${prefix}${this.imagePathSegment}/${idx}_${offset}.${ext}`
    }
    getJsonFilePath(ext = "json") {
        return this.imagePathSegment.replaceAll("/", "_") + "." + ext
    }
    //internal
    caculateAbsoluteMax() {
        //
        this.absoluteMax = BigInt(2) ** BigInt(this.formatData.bits * this.imageWidth * this.imageHeight) - 1n
        this.imageAspect = this.imageWidth / this.imageHeight
        this.absoluteMaxBitLength = this.formatData.bits * this.imageWidth * this.imageHeight
    }
    caculateMaxEntries() {
        this.bytesPerImage = 4
        this.bytesPerImage *= this.imageWidth
        this.bytesPerImage *= this.imageHeight
        // this.maxStorageBytes just update the prob
        this.maxEntries = Math.floor(this.maxStorageBytes / this.bytesPerImage)
    }
    caculateImagesPerRow() {
        // pagew = caroselslide width
        // if(pagew <= 600){
        //     this.rowCount = 1 // for mobile
        //      return
        // }
        // const imgW = get img width
        // const gapW = get IMg this.gap
        // const usedWidth = gapW + (gapW + imgW) * this.rowCount
        // const avalaibleCount =  // HOW TO CACULATE BEFORE/AFTER CHANGE HAS MADE. WILL NEEDD TO DECREMENT WHEN TO MANY IN PAGE...
        // this.rowCount = Math.min(this.rowCount, 10)
    }
    updateCSS() {
        document.documentElement.style.setProperty("--row-count", this.rowCount)
        document.documentElement.style.setProperty("--image-aspect", this.imageAspect)
        document.documentElement.style.setProperty("--image-rendering", this.pixelateImages ? "pixelated" : "auto")
        // document.documentElement.style.setProperty("--image-rendering","auto")
    }
    updateBijection(_bijectionType = this.bijectionType) {
        if (bijectionOptions[_bijectionType] === undefined) {
            console.error("unknown bijection format")
            return
        }
        this.bijectionType = _bijectionType
        this.setBijection()
    }
    setBijection() {
        switch (this.bijectionType) {
            case bijectionOptions.none:
                this.bijectionFunction = bijections.none
                break
            case bijectionOptions.reverse:
                this.bijectionFunction = bijections.reverse
                break
            case bijectionOptions.randomAffine:
                this.bijectionFunction = bijections.randomAffine
                break
            case bijectionOptions.randomChunkAffine:
                this.bijectionFunction = bijections.randomChunkAffine
                break
            case bijectionOptions.rotateLeftByPixel:
                this.bijectionFunction = bijections.rotateLeftByPixel
                break
            case bijectionOptions.rotateRightByPixel:
                this.bijectionFunction = bijections.rotateRightByPixel
                break
            case bijectionOptions.custom:
                this.bijectionFunction = customBijection
                break
            default:
                this.bijectionFunction = bijections.none
        }
    }
    setDecoder() {
        switch (this.channelFormat) {
            case channelFormats.r:
                this.decoderFunction = imageCodec.rToImageData
                return
            case channelFormats.g:
                this.decoderFunction = imageCodec.gToImageData
                return
            case channelFormats.b:
                this.decoderFunction = imageCodec.bToImageData
                return
            case channelFormats.rg:
                this.decoderFunction = imageCodec.rgToImageData
                return
            case channelFormats.gb:
                this.decoderFunction = imageCodec.gbToImageData
                return
            case channelFormats.rb:
                this.decoderFunction = imageCodec.rbToImageData
                return
            case channelFormats.rgb:
                this.decoderFunction = imageCodec.rgbToImageData
                return
            case channelFormats.rgba:
                this.decoderFunction = imageCodec.rgbaToImageData
                return
            default:
                this.decoderFunction = imageCodec.rgbToImageData
                return
        }
    }
}
