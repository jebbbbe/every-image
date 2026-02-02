import { shim } from "../scripts/shim.js"
import { SettingsManager } from "../src/imageGen/SettingsManager.js"
import * as stride from "../src/utils/bijections/stride.js"
import { affineArray, invertAffineArray, modInvArray } from "../src/utils/bijections/affineArray.js"
import { Logger } from "./Logger.js"

main()
function main() {
    const constants = new SettingsManager()
    constants.imageWidth = 4
    constants.imageHeight = 4
    constants.updateSettings()



    const testArgs = {
        a:[1n,2n,4n,6n],
        b:0n,
        n:constants.absoluteMax + 1n
    }
    const biject = (x) => affineArray(x, testArgs)
    const invert = (y) => invertAffineArray(y, testArgs) 
    try{
        testArgs.invA = modInvArray(testArgs)
        console.log(testArgs)
    }
    catch(e){
        console.log(testArgs)
        console.log(e)
        return
    }

    // const x = 0n
    // console.log(x)
    // const a = biject(x)
    // console.log(a)
    // const b = invert(a)
    // console.log(b)

    const log = new Logger()
    const common = stride.getCommonStrides(constants)
    log.getPrintWidth(common.image.bitWidth)
    log.getPrintSplit(common.pixel.bitWidth)
    log.setColorMode(log.colorModes.foreground)
    console.log("ee")
    // log.setColorMode(log.colorModes.randomForeground)
    // log.logAlignedColorBigInt(common.image.bitMask)
    const maxIter = 10n
    const results = {
        invFail: 0,
    }
    for (let i = 0n; i < maxIter; i++) {
        const curr = i
        const bij = biject(curr)
        const inv = invert(bij)
        if (curr !== inv) {
            results.invFail++
            console.log("")
            log.logAlignedColorBigInt(curr)
            log.logAlignedColorBigInt(bij)
            log.logAlignedColorBigInt(inv)
            console.log("")
        } else {
            log.logAlignedColorBigInt(bij)
        }
    }
    console.log({ results })
}
