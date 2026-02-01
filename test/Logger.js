import chalk from "chalk"
import { randomAffine8Bit, randomAffine16Bit, randomAffine24Bit, randomAffine32Bit } from "../src/utils/bijections/affineRandom.js"

export class Logger {
    constructor({ width, split, colorFn } = {}) {
        this.width = width
        this.split = split
        this.delimiter = " "
        this.colorize = this.formatColor
        this.randomize = undefined
        this.colorModes = {
            foreground: 0,
            background: 1,
            randomForeground: 2,
            randomBackground: 3,
        }
        this.setColorMode(colorFn)
    }
    setColorMode(fn) {
        this.colorize = this.formatColor
        this.randomize = undefined
        if (fn === this.colorModes.foreground) {
            this.colorize = this.formatColor
        } else if (fn === this.colorModes.background) {
            this.colorize = this.formatBGColor
        } else if (fn === this.colorModes.randomForeground) {
            this.colorize = this.formatRandomColor
            this.setRandomfn()
        } else if (fn === this.colorModes.randomBackground) {
            this.colorize = this.formatRandomBGColor
            this.setRandomfn()
        }
    }
    setRandomfn() {
        const s = this.split
        if (s === 2) {
            this.randomize = randomAffine8Bit
        } else if (s === 4) {
            this.randomize = randomAffine16Bit
        } else if (s === 6) {
            this.randomize = randomAffine24Bit
        } else if (s === 8) {
            this.randomize = randomAffine32Bit
        } else {
            this.randomize = undefined
        }
    }
    // internal methods
    setDelimiter(d = " ") {
        // or just set directly
        this.delimiter = d
    }
    setWidth(w) {
        this.width = w
    }
    setSplit(s) {
        this.split = s
    }
    getPrintWidth(input) {
        let bitWidth
        if (typeof input === "object") {
            // stride object format
            bitWidth = Number(input.bitWidth)
        } else {
            // assume fed in bitWidth
            bitWidth = Number(input)
        }
        this.setWidth(bitWidth / 4)
        return this.width
    }
    getPrintSplit(input) {
        let bitWidth
        if (typeof input === "object") {
            // stride object format
            bitWidth = Number(input.bitWidth)
        } else {
            // assume fed in bitWidth
            bitWidth = Number(input)
        }
        this.setSplit(bitWidth / 4)
        return this.split
    }
    // fomrat
    formatBigInt(x, w = this.width) {
        return "0x" + x.toString(16).padStart(w, "0")
    }
    logBigInt(x, w = this.width) {
        let f = this.formatBigInt(x, w)
        console.log(f)
        return f
    }
    // align
    logAlignedBigInt(x, w = this.width, s = this.split) {
        let format = this.formatBigInt(x, w)
        format = format.slice(2)
        let str = ""
        const d = this.delimiter
        for (let i = 0; i < format.length; i++) {
            if (i % s === 0) str += d
            str += format[i]
        }
        str = "0x" + str
        console.log(str)
        return str
    }
    // alignColor
    logAlignedColorBigInt(x, w = this.width, s = this.split, d = this.delimiter) {
        let format = this.formatBigInt(x, w)
        format = format.slice(2)
        let str = ""
        let hex = ""
        for (let i = 0; i < format.length; i++) {
            if (i % s === 0 && i !== 0) {
                str += this.colorize(hex) + d
                hex = ""
            }
            hex += format[i]
        }
        if (hex !== "") {
            str += this.colorize(hex) + d
            hex = ""
        }
        str = "0x" + d + str
        console.log(str)
        return str
    }
    formatColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "#" + hex
        return chalk.hex(hex)(str)
    }
    formatBGColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "#" + hex
        return chalk.bgHex(hex)(str)
    }
    formatRandomColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "0x" + hex
        hex = BigInt(hex)
        if (typeof this.randomize === "function") {
            hex = this.randomize(hex)
        }
        hex = hex.toString(16).padStart(6, "0")
        hex = "#" + hex.slice(2)
        return chalk.hex(hex)(str)
    }
    formatRandomBGColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "0x" + hex
        hex = BigInt(hex)
        if (typeof this.randomize === "function") {
            hex = this.randomize(hex)
        }
        hex = hex.toString(16).padStart(6, "0")
        hex = "#" + hex.slice(2)
        return chalk.bgHex(hex)(str)
    }

    //stride
    logStride(objSrc) {
        const obj = structuredClone(objSrc)
        const w = Number(this.bitWidth) / 4
        obj.bitMask = this.formatBigInt(obj.bitMask, w)
        console.log(obj)
        return obj
    }
}
