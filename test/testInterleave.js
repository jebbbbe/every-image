import { shim } from "../scripts/shim.js"
import { SettingsManager } from "../src/imageGen/SettingsManager.js"
import * as stride from "../src/utils/bijections/stride.js"
import { updateInterleave02, interleave02, inverseInterleave02 } from "../src/utils/bijections/colorInterleave.js"
import { Logger } from "./Logger.js"

main()
function main() {
    const constants = new SettingsManager()
    constants.imageWidth = 4
    constants.imageHeight = 4
    constants.updateSettings()
    let s = setInverleaveState(constants)
    const common = s.common
    const pattern = s.pattern
    const affineArgs = s.affineArgs
    console.log({ pattern })
    console.log({ common })
    console.log({ affineArgs })

    const log = new Logger()
    log.getPrintWidth(common.image.bitWidth)
    log.getPrintSplit(common.pixel.bitWidth)
    log.setColorMode(log.colorModes.foreground)
    // log.setColorMode(log.colorModes.randomForeground)
    // log.logAlignedColorBigInt(common.image.bitMask)
    console.log("")
    log.logAlignedColorBigInt(affineArgs.a)
    console.log("")
    const maxIter = 100n
    const results = {
        invFail: 0,
    }
    for (let i = 0n; i < maxIter; i++) {
        const curr = i
        const bij = interleave02(curr)
        const inv = inverseInterleave02(bij)
        if (curr !== inv) {
            results.invFail++
            console.log("")
            log.logAlignedColorBigInt(curr)
            log.logAlignedColorBigInt(inv)
            console.log("")
        } else {
            log.logAlignedColorBigInt(bij)
        }
    }
    console.log({ results })
}
