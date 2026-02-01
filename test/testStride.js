import { shim } from "../scripts/shim.js"
import { SettingsManager } from "../src/imageGen/SettingsManager.js"
import * as stride from "../src/utils/bijections/stride.js"
import { Logger } from "./Logger.js"
main()
function main() {
    const constants = new SettingsManager()
    console.log(constants)
    let common = stride.getCommonStrides(constants)
    // console.log(common)
    const log = new Logger()
    log.logStride(common.image)
    log.logStride(common.pixel)
    log.logStride(common.channel)
}
