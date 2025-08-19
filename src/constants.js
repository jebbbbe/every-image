export const channelFormat = {
    rgb: 16777216, //256^3
    rgba: 4294967296, //256^4
}

export const constants = {
    startRow: 0n,
    rowCount: 20,
    colCount: 1,
    maxActiveImg: 20,
    maxImgElem: 100, // dont update...?

    imageWidth: 32,
    imageHeight: 32,
    imageAspect: 1,
    channelFormat: channelFormat.rgb,
    absoluteMin: 0,
    absoluteMax: BigInt(channelFormat.rgb) ** BigInt(32 * 32) - 1n,

    // Rough storage calc: 32x32 RGBA = 4KB per image; 500/2 MB budget => ~64000 entries
    // must divide by 2 as use big int as key, so image data is used twice... not counting runtime....
    bytesPerImage: 32 * 32 * 4,
    maxStorageBytes: 250 * (1024 * 1024),
    maxEntries: Math.floor((250 * 1024 * 1024) / 4096),

    // for image generation
    // maxConcurrency: navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4,
    maxConcurrency: 3,
}
updateSettings()

export function updateSettings() {
    //eventauly hard code everything when not testing
    updateImageDimentions()
    updateChannelFormat()
    updateActiveImgCount()
}

export function updateImageDimentions(width = 32, height = 32) {
    constants.imageWidth = width
    constants.imageHeight = height
    caculateAbsoluteMax()
    caculateMaxEntries() // not gonna worry about this edge case
}
export function updateChannelFormat(format = channelFormat.rgb) {
    if (!(format !== channelFormat.rgb || format !== channelFormat.rgba)) {
        console.error("unknown channel format")
        return
    }
    constants.channelFormat = format
    caculateAbsoluteMax()
}
export function updateActiveImgCount(row = 20, col = 1) {
    constants.rowCount = row
    constants.colCount = col
    constants.maxActiveImg = constants.rowCount * constants.colCount
    constants.maxActiveImg = Math.min(constants.maxActiveImg, constants.maxImgElem)
}
function caculateAbsoluteMax() {
    constants.absoluteMax = BigInt(constants.channelFormat) ** BigInt(constants.imageWidth * constants.imageHeight) - 1n
    constants.imageAspect = constants.imageWidth / constants.imageHeight
}
function caculateMaxEntries() {
    constants.bytesPerImage = 4
    constants.bytesPerImage *= constants.imageWidth
    constants.bytesPerImage *= constants.imageHeight
    // constants.maxStorageBytes just update the prob
    constants.maxEntries = Math.floor(constants.maxStorageBytes / constants.bytesPerImage)
}
