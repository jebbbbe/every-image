import { shim } from "../scripts/shim.js"
import { settingsManager } from "../src/constants.js"
import * as stride from "../src/utils/bijections/stride.js"
import { Logger } from "./Logger.js"
main()
function main() {
    const constants = new settingsManager()
    console.log(constants)
    let common = stride.getCommonStrides(constants)
    // console.log(common)
    const log = new Logger()
    log.logStride(common.strides.image)
    log.logStride(common.strides.pixel)
    log.logStride(common.strides.channel)
}
