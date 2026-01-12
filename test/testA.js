import * as affine from "../src/utils/bijections/randomAffine.js"
import { Logger } from "./Logger.js"
const channelSize = 24n
const pixelCount = 16
const bitWidth = channelSize * BigInt(pixelCount)
const bitMask = (1n << bitWidth) - 1n
logNice(bitMask, channelSize, pixelCount)

console.log("")

const img = {
    bitWidth,
    bitMask,
    count: 1,
}
const pix = {
    bitWidth: channelSize,
    bitMask: (1n << channelSize) - 1n,
    count: BigInt(pixelCount),
}

let a = makeGoodA([0, 2, 0, 3, 0, 4], pix, img) //0x7fffffn
const n = bitMask + 1n
const args = {
    a,
    n,
    b: 0n,
}
args.invA = affine.modInv(args)
console.log(args)
let curr = 0n
const max = 10
for (let i = 0; i < max; i++) {
    // logNice(curr)
    // curr += a
    curr = affine.affine(BigInt(i), args)
    logNice(curr)
}
console.log("________________")
const log = new Logger()
log.setWidth(16 * 6)
log.setSplit(6)
log.logBigInt(img.bitMask)
for (let i = 0; i < max; i++) {
    // logNice(curr)
    // curr += a
    curr = affine.affine(BigInt(i), args)
    log.logAlignedBigInt(curr)
}
console.log("________________")
for (let i = 0; i < max; i++) {
    // logNice(curr)
    // curr += a
    curr = affine.affine(BigInt(i), args)
    log.logAlignedColorBigInt(curr)
}

console.log("________________")
log.setColorMode(log.colorModes.randomForeground)
for (let i = 0; i < max; i++) {
    // logNice(curr)
    // curr += a
    curr = affine.affine(BigInt(i), args)
    log.logAlignedColorBigInt(curr)
}

// makeGoodA([0, 2], pix, img)

function makeGoodA(arr = [0, 2], pix, img) {
    const pixMax = Number(pix.bitMask)
    const pixPWidth = Number(pix.bitWidth) / 4
    const zero = "0".repeat(pixPWidth)
    let substr = ""
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === 0) {
            substr += zero
        } else {
            const n = Math.ceil(pixMax / arr[i]) + 1
            const s = n.toString(16).padStart(pixPWidth, "0")
            substr += s
        }
    }

    console.log("")
    console.log(substr)
    console.log("")
    const n = Number(img.bitWidth) / 4
    substr = substr.padStart(n, substr)
    const a = BigInt("0x" + substr)
    if (a % 2n === 0n) console.error("notOdd")
    return a
}

// lOGGING

function logNice(x, channel = channelSize, pixel = pixelCount) {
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
