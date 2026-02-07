import { shim } from "../scripts/shim.js"
import { getInverse } from "../src/utils/bijections/inverseMap.js"
import { SettingsManager } from "../src/imageGen/SettingsManager.js"
import * as stride from "../src/utils/bijections/stride.js"
import { setInverleaveState, interleave02, inverseInterleave02, updateInterleave02 } from "../src/utils/bijections/colorInterleave.js"
import { Logger } from "./Logger.js"
import * as bijecitons from "../src/utils/bijections/main.js"

const bij = {
    bijectionFn: interleave02,
    inverseFn: inverseInterleave02,
    updateFN: updateInterleave02,
}

main({ bij })
function main({ verbose = true, bij = undefined }) {
    const constants = new SettingsManager()
    constants.imageWidth = 4
    constants.imageHeight = 4
    constants.updateSettings()
    let s = setInverleaveState(constants)
    const affineArgs = s.affineArgs
    console.log({ pattern: s.pattern })
    console.log({ common: s.common })
    console.log({ affineArgs: s.affineArgs })

    const log = new Logger()

    // log.logAlignedColorBigInt(common.image.bitMask)
    log.logAlignedColorBigInt(affineArgs.a)
    console.log("")

    const results = testFirstN({ constants, log, maxIter: 100n, bij, verbose })
    verbose && console.log({ results })
    return results
}

function testFirstN({ constants, log, maxIter = 100n, bij, verbose = true }) {
    const common = stride.getCommonStrides(constants)
    log.getPrintWidth(common.image.bitWidth)
    log.getPrintSplit(common.pixel.bitWidth)
    log.setColorMode(log.colorModes.foreground)

    console.log("")
    const results = {
        invFail: 0,
    }
    const bijFn = bij.bijectionFn || constants.bijectionFunction
    const invFn = bij.inverseFn || getInverse(bijFn)

    for (let i = 0n; i < maxIter; i++) {
        const curr = i
        const bij = bijFn(curr)
        const inv = invFn(bij)
        if (curr !== inv) {
            results.invFail++
            console.log("")
            verbose && log.logAlignedColorBigInt(curr)
            verbose && log.logAlignedColorBigInt(inv)
            console.log("")
        } else {
            verbose && log.logAlignedColorBigInt(bij)
        }
    }
    return results
}
function testScrollPos({ constants, log, offset = 0, verbose = true }) {
    console.log("")
    const results = {
        invFail: 0,
    }
    const arr = constants.imageBigInts // ..?
    const n = arr.length
    const bijFn = interleave02
    const invFn = inverseInterleave02
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < offset; j++) {
            const curr = arr[i] + BigInt(n)
            const bij = bijFn(curr)
            const inv = invFn(bij)
            if (curr !== inv) {
                results.invFail++
                console.log("")
                verbose && log.logAlignedColorBigInt(curr)
                verbose && log.logAlignedColorBigInt(inv)
                console.log("")
            } else {
                verbose && log.logAlignedColorBigInt(bij)
            }
        }
    }
    return results
}
