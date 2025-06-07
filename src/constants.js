export const channelFormat = {
    rgb: 16777216, //256^3
    rgba: 4294967296, //256^4
}

export const image = {
    width: 32,
    height: 32,
}

export const constants = {
    startRow: 0,
    maxRows: 100,
    imageWidth: 32,
    imageHeight: 32,
    channelFormat: channelFormat.rgb,
    absoluteMin: 0,
    absoluteMax: BigInt(channelFormat.rgb) ** BigInt(32 * 32),
}

export function updateImageDimentions({ width = 32, height = 32 }) {
    constants.imageWidth = width
    constants.imageHeight = height
    caculateAbsoluteMax()
}
export function updateChannelFormat({ format = channelFormat.rgb }) {
    if (format !== channelFormat.rgb || format !== channelFormat.rgba) {
        console.error("unknown channel format")
        return
    }
    constants.channelFormat = format
    caculateAbsoluteMax()
}
function caculateAbsoluteMax() {
    constants.absoluteMax = BigInt(constants.channelFormat) ** BigInt(constants.width * constants.height)
}