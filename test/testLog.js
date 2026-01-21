import { shim } from "../scripts/shim.js"
import { settingsManager } from "../src/constants.js"
import * as stride from "../src/utils/bijections/stride.js"
import { Logger } from "./Logger.js"

test1()
test2()
test3()
test4()
test5()
test6()
test7()
test8()

function test1() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    log.logBigInt(img.bitMask)
    log.logBigInt(0n)
    log.logBigInt(1n, 10)
}
function test2() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    log.getPrintWidth(img)

    log.logBigInt(img.bitMask)
    log.logBigInt(0n)
    log.logBigInt(1n, 10)
}
function test3() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    const pix = stride.getStride(24)
    log.getPrintWidth(img)
    log.getPrintSplit(pix)
    log.logBigInt(img.bitMask)
    log.logAlignedBigInt(img.bitMask)
}
function test4() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    const pix = stride.getStride(24)
    log.getPrintWidth(img)
    log.getPrintSplit(pix)
    console.log(log.formatColor("000000"))
    console.log(log.formatColor("0000ff"))
    console.log(log.formatColor("00ff00"))
    console.log(log.formatColor("ff0000"))
    console.log(log.formatColor("ffff00"))
    console.log(log.formatColor("ff00ff"))
    console.log(log.formatColor("00ffff"))
    console.log(log.formatColor("ffffff"))
}
function test5() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    const pix = stride.getStride(24)
    log.getPrintWidth(img)
    log.getPrintSplit(pix)
    console.log(log.formatColor("0"))
    console.log(log.formatColor("ff"))
    console.log(log.formatColor("ff00"))
    console.log(log.formatColor("ff0000"))
    console.log(log.formatColor("ffff00"))
    console.log(log.formatColor("ff00ff"))
    console.log(log.formatColor("ffff"))
    console.log(log.formatColor("ffffff"))
}
function test6() {
    const log = new Logger()
    const img = stride.getStride(24 * 3 * 3)
    const pix = stride.getStride(24)
    log.getPrintWidth(img)
    log.getPrintSplit(pix)
    log.logAlignedColorBigInt(img.bitMask)
    log.logBigInt(img.bitMask)
    log.logAlignedColorBigInt(0x0000ff00ff00ff00000000ff00ff00ff00000000ff00ff00ff0000n)
    log.logAlignedBigInt(0x0000ff00ff00ff00000000ff00ff00ff00000000ff00ff00ff0000n)
    log.logBigInt(0x0000ff00ff00ff00000000ff00ff00ff00000000ff00ff00ff0000n)
}
function test7() {
    ;(() => {
        let channelSize = 8
        console.log("")
        console.log({ channelSize })
        const log = new Logger()
        const img = stride.getStride(channelSize * 2 * 2)
        const pix = stride.getStride(channelSize)
        log.getPrintWidth(img)
        log.getPrintSplit(pix)
        log.logBigInt(img.bitMask)
        log.logAlignedBigInt(img.bitMask)
        log.logAlignedColorBigInt(img.bitMask)
        const n = 0xff00eef0n
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
    })()
    ;(() => {
        let channelSize = 16
        console.log("")
        console.log({ channelSize })
        const log = new Logger()
        const img = stride.getStride(channelSize * 2 * 2)
        const pix = stride.getStride(channelSize)
        log.getPrintWidth(img)
        log.getPrintSplit(pix)
        log.logBigInt(img.bitMask)
        log.logAlignedBigInt(img.bitMask)
        log.logAlignedColorBigInt(img.bitMask)
        const n = 0x00ffff00ffff0000n
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
    })()
    ;(() => {
        let channelSize = 24
        console.log("")
        console.log({ channelSize })
        const log = new Logger()
        const img = stride.getStride(channelSize * 3 * 3)
        const pix = stride.getStride(channelSize)
        log.getPrintWidth(img)
        log.getPrintSplit(pix)
        log.logBigInt(img.bitMask)
        log.logAlignedColorBigInt(img.bitMask)
        let n = 0x0000ff00ff00ff0000ffff00ff00ff00ffff000000ffffff012345n
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
        n = 0xfcba039ec92e6fd46a3261183355874205332f60914b5763944910n
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
    })()
    ;(() => {
        let channelSize = 32
        console.log("")
        console.log({ channelSize })
        const log = new Logger()
        const img = stride.getStride(channelSize * 3 * 3)
        const pix = stride.getStride(channelSize)
        log.getPrintWidth(img)
        log.getPrintSplit(pix)
        log.logBigInt(img.bitMask)
        log.logAlignedColorBigInt(img.bitMask)
        let n = 0x0000ffff00ff00ffff0000ffffff00ffff00ffff00ffffff000000ffffffffff012345ffn
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
        n = 0xfcba03129ec92ef06fd46a0f32611801335587004205331f2f6091124b5763ee944910ffn
        log.logAlignedBigInt(n)
        log.logAlignedColorBigInt(n)
    })()
}
function test8() {
    console.log("")
    const log = new Logger()
    log.setWidth(16 * 6)
    log.setSplit(6)
    log.setColorMode(log.colorModes.randomForeground)
    console.log([0, 2, 0, 3, 0, 4])
    console.log([2, 1, 4, 1, 4, 1, 2, 1, 4, 1, 2, 1, 3, 1, 4, 1])
    log.logAlignedColorBigInt(0x000002000001000004000001000004000001000002000001000004000001000002000001000003000001000004000001n)
    console.log("")
    console.log("addend:")
    log.logAlignedColorBigInt(0x000000800001000000555556000000400001000000800001000000555556000000800001000000555556000000400001n)
    console.log("")
    log.logAlignedColorBigInt(0x000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000n)
    log.logAlignedColorBigInt(0x000000800001000000555556000000400001000000800001000000555556000000800001000000555556000000400001n)
    log.logAlignedColorBigInt(0x000001000002000000aaaaac000000800002000001000002000000aaaaac000001000002000000aaaaac000000800002n)
    log.logAlignedColorBigInt(0x000001800003000001000002000000c00003000001800003000001000002000001800003000001000002000000c00003n)
    log.logAlignedColorBigInt(0x000002000004000001555558000001000004000002000004000001555558000002000004000001555558000001000004n)
    log.logAlignedColorBigInt(0x000002800005000001aaaaae000001400005000002800005000001aaaaae000002800005000001aaaaae000001400005n)
    log.logAlignedColorBigInt(0x000003000006000002000004000001800006000003000006000002000004000003000006000002000004000001800006n)
    log.logAlignedColorBigInt(0x00000380000700000255555a000001c0000700000380000700000255555a00000380000700000255555a000001c00007n)
    log.logAlignedColorBigInt(0x000004000008000002aaaab0000002000008000004000008000002aaaab0000004000008000002aaaab0000002000008n)
    log.logAlignedColorBigInt(0x000004800009000003000006000002400009000004800009000003000006000004800009000003000006000002400009n)
}
