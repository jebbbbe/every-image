export function formatBigInt(x, w = 0) {
    return "0x" + x.toString(16).padStart(w, "0")
}
export function logBigInt(x, w = 0) {
    let f = formatBigInt(x, w)
    console.log(f)
    return f
}
export function logAlignedBigInt(x, channel = channelSize, pixel = pixelCount) {
    const pWidth = Number(channel) / 4
    const w = pWidth * pixel
    const format = x.toString(16).padStart(w, "0")
    // let str = format
    let str = ""
    for (let i = 0; i < format.length; i++) {
        if (i > 0 && i % pWidth === 0) str += " "
        str += format[i]
    }
    str = "0x " + str
    console.log(str)
    return str
}
export function logStride(objSrc) {
    const obj = structuredClone(objSrc)
    for (const key in obj) {
        if (typeof obj[key] === "bigint" && key === "bitMask") {
            obj[key] = formatBigInt(obj[key])
        }
        if (key === "count") {
            delete obj[key]
        }
    }
    console.log(obj)
    return obj
}
