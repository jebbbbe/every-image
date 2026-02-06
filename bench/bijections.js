import { Bench } from "tinybench"
import * as b from "../src/utils/bijections/main.js"
import * as core from "../scripts/core.js"
import { randomBigInt, benchPresets } from "./utils.js"

const share = core.share
const constants = share.constants

const verbose = true
const bench = new Bench(benchPresets.low)

function addBenchWithConstants(constants, settings) {
    let x = 0n
    let fn
    bench.add(settings[3] + Math.random().toString(), () => fn(x), {
        beforeAll: (mode) => {
            // core.updateConstant(...settings)
            updateConstant(...settings)
            fn = constants.bijectionFunction
            if (verbose && mode === "run") {
                // console.log("")
                console.log(`starting ${fn.name}...`)
                // console.log(constants.imageWidth)
                // console.log(constants.channelFormat)
                // console.log(constants.bijectionFunction)
            } //  else {
            // console.log(`warm up ${fn.name}...`)
            // }
        },
        // too slow to test well :(
        // beforeEach: () => {
            // x = constants.absoluteMax/2n
            // x = randomBigInt(constants.absoluteMax)
        // },
    })
}

function updateConstant(w, h, f, b) {
    // console.log("updateConstant")
    constants.imageWidth = w
    constants.imageHeight = h
    constants.channelFormat = f
    constants.updateBijection(b)
    constants.updateSettings()
}

addBenchWithConstants(constants, [3, 3, "rgb", "none", false])
addBenchWithConstants(constants, [3, 3, "rgb", "reverse", false])
addBenchWithConstants(constants, [3, 3, "rgb", "none", false])
// addBenchWithConstants(constants, [32, 32, "rgb", "interleave", false])
// addBenchWithConstants(constants, [32, 32, "rgb", "reverse", false])
// addBenchWithConstants(constants, [32, 32, "rgb", "interleave", false])

await bench.run()
console.table(bench.table())
