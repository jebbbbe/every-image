import chalk from "chalk"

export class Logger {
    constructor(w = undefined, s = undefined) {
        this.width = w
        this.split = s
        this.jitterColor = (x) => x
    }
    // internal methods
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
        // let str = format
        let str = ""
        for (let i = 0; i < format.length; i++) {
            if (i % s === 0) str += " "
            str += format[i]
        }
        str = "0x" + str
        console.log(str)
        return str
    }
    // alignColor
    logAlignedColorBigInt(x, w = this.width, s = this.split) {
        let format = this.formatBigInt(x, w)
        format = format.slice(2)
        // let str = format
        let str = " "
        let hex = ""
        for (let i = 0; i < format.length; i++) {
            if (i % s === 0 && i !== 0) {
                hex = this.formatColor(hex)
                hex += " "
                str += hex
                hex = ""
            }
            hex += format[i]
        }
        if (hex !== "") {
            hex = this.formatColor(hex)
            hex += " "
            str += hex
            hex = ""
        }

        str = "0x" + str
        console.log(str)
        return str
    }
    formatColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "#" + hex
        return chalk.hex(hex)(str)
    }
    formatRandomColor(str) {
        let hex = str.padStart(6, "0")
        hex = hex.substring(0, 6) // trim alpha chars if they exist
        hex = "0x" + hex
        hex = BigInt(hex)
        hex = fn(hex)
        hex = hex.toString(16).padStart(6, "0")
        hex = "#" + hex.slice(2)
        return chalk.hex(hex)(str)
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
