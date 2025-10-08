const b8 = {
    bits: 8, // number of bits per chunk
    valueCount: 256, //2^8 = 256^1
    // maxValue: 0xff,
}
const b16 = {
    bits: 16, // number of bits per chunk
    valueCount: 65536, //2^16 = 256^2
    // maxValue: 0xffff,
}
const b24 = {
    bits: 24, // number of bits per chunk
    valueCount: 16777216, // total distinct values = 2^24 = 256^3
    // maxValue: 0xffffff, // highest representable value    2^24 - 1
}
const b32 = {
    bits: 32, // number of bits per chunk
    valueCount: 4294967296, //2^32 = 256^4
    // maxValue: 0xffffffff,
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

    // rgb: 16777216, //256^3
    // rgba: 4294967296, //256^4
}
export const channelFormats = {
    r: "r",
    g: "g",
    b: "b",
    rg: "rg",
    gb: "gb",
    rb: "rb",
    rgb: "rgb",
    rgba: "rgba",
}

export const fileTypes = {
    png: "png",
    webp: "webp",
}
export const bijections = {
    none: "none",
    reverse: "reverse",
    randomAffine: "randomAffine",
}

class settingsManager {
    constructor() {
        this.startRow = 0n
        this.rowCount = 20
        this.colCount = 3
        this.maxActiveImg = undefined
        this.maxImgElem = 500 // dont update...?

        this.imageWidth = 32
        this.imageHeight = 32
        this.imageAspect = 1
        this.channelFormat = formatData[channelFormats.rgb]
        this.absoluteMin = 0n
        this.absoluteMax = BigInt(this.channelFormat.valueCount) ** BigInt(32 * 32) - 1n // 256^(3(32*32)) === 2^(24(32*32)) === 2^24576
        this.absoluteMaxBitLength = 3 * 8 * 32 * 32 // this might need to be a big int at some point

        // Rough storage calc= 32x32 RGBA = 4KB per image; 500/2 MB budget => ~64000 entries
        // must divide by 2 as use big int as key, so image data is used twice... not counting runtime....
        this.bytesPerImage = 32 * 32 * 4
        this.maxStorageBytes = 250 * (1024 * 1024)
        this.maxEntries = Math.floor((250 * 1024 * 1024) / 4096)

        // for image generation
        this.maxConcurrency = navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4
        // this.maxConcurrency = 3

        this.usePreloadedScroll = true // quantize sscroll position for rendered images
        this.usePreloadedCache = false // put rendered Images in cache
        this.useCustomImagesScroll = false // enable/ disable custom images for the scroll bar
        this.scrollbarSegmentCount = 25
        this.scrollbarSegmentRangeOffset = this.colCount * 3 // n rows * colCount

        this.bijectionFunction = bijections.randomAffine

        // REMOTE
        this.imageBasePath = "/rendered" // if srcs are on a cdn later, I did str adds instead of bloating the cache with url base in every entry.
        this.imageDir = ""
        this.renderManifest = [
            //1:1
            { w: 1, h: 1 },
            { w: 2, h: 2 },
            { w: 3, h: 3 },
            { w: 4, h: 4 },
            { w: 32, h: 32 },
            { w: 64, h: 64 },

            //2:1
            { w: 32, h: 16 },
            //16:9
            { w: 32, h: 18 },
            //3:4
            { w: 32, h: 24 },
            // 4:3
            { w: 24, h: 32 },
            //9:16
            { w: 18, h: 32 },
            //1:2
            { w: 16, h: 32 },
        ]
        this.rendersInManifest = false

        this.updateSettings()
    }
    updateSettings() {
        //eventauly hard code everything when not testing
        this.updateImageDimentions()
        this.updateChannelFormat()
        this.updateActiveImgCount()
        this.checkRenderManifest()
        this.setImageDir()
    }
    updateImageDimentions(width = this.imageWidth, height = this.imageHeight) {
        this.imageWidth = width
        this.imageHeight = height
        this.caculateAbsoluteMax()
        this.caculateMaxEntries() // not gonna worry about this edge case
        this.updateCSS()
    }
    updateChannelFormat(format = channelFormats.rgb) {
        //
        if (channelFormats[format] === undefined) {
            console.error("unknown channel format")
            return
        }
        this.channelFormat = formatData[format]
        this.caculateAbsoluteMax()
    }
    updateActiveImgCount(row = this.rowCount, col = this.colCount) {
        this.rowCount = row
        this.colCount = col
        this.maxActiveImg = this.rowCount * this.colCount
        this.maxActiveImg = Math.min(this.maxActiveImg, this.maxImgElem)
    }
    checkRenderManifest() {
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
    setImageDir() {
        this.imageDir = `${this.imageBasePath}/${this.channelFormat.name}/${this.imageWidth}_${this.imageHeight}/`
    }
    //internal
    caculateAbsoluteMax() {
        //
        this.absoluteMax =
            BigInt(this.channelFormat.valueCount) ** BigInt(this.imageWidth * this.imageHeight) - 1n
        this.imageAspect = this.imageWidth / this.imageHeight
        this.absoluteMaxBitLength = this.channelFormat.bits * this.imageWidth * this.imageHeight
    }
    caculateMaxEntries() {
        this.bytesPerImage = 4
        this.bytesPerImage *= this.imageWidth
        this.bytesPerImage *= this.imageHeight
        // this.maxStorageBytes just update the prob
        this.maxEntries = Math.floor(this.maxStorageBytes / this.bytesPerImage)
    }
    updateCSS() {
        document.documentElement.style.setProperty("--row-count", this.rowCount)
        document.documentElement.style.setProperty("--image-aspect", this.imageAspect)
    }
}
export const constants = new settingsManager()
