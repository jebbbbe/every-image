import { Bench } from "tinybench"
import * as b from "../src/utils/bijections/main.js"
import * as core from "../scripts/core.js"
import { randomBigInt, benchPresets } from "./utils.js"

const share = core.share
const constants = share.constants

const verbose = true
const bench = new Bench(benchPresets.high)

function addBenchWithConstants(constants, settings) {
    let x = 0n
    let fn
    bench.add(getName(settings), () => (x = fn(x)), {
        beforeAll: (mode) => {
            updateConstant(...settings)
            x = constants.absoluteMax / 2n
            fn = constants.bijectionFunction
            if (verbose && mode === "run") {
                console.log(`starting ${constants.imagePathSegment}...`)
                // console.log(constants.imageWidth)
                // console.log(constants.channelFormat)
                // console.log(constants.bijectionFunction)
            }
        },
        // too slow to test well :(
        // beforeEach: () => {
        // x = constants.absoluteMax / 2n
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
function getName(s) {
    return s[0] + "_" + s[1] + "_" + s[2] + "_" + s[3]
}

const testTargets = {
    renderManifest: [
        // { w: 3, h: 3 },
        { w: 32, h: 32 },
        { w: 64, h: 64 },
        { w: 128, h: 128 },
    ],
    renderFormats: ["rgb"], // ["r", "rgb"]
    renderBijecitons: [
        "none",
        "reverse",
        // "randomAffineImage",
        // "greyAffine",
        "interleave",
        "interleaveReverse",
        "interleaveNoFeild",
        "interleave02",
        "interleave003",
        "interleave0306",
        "interleave030405",
    ], // ["interleave"],
}

for (let i = 0; i < testTargets.renderManifest.length; i++) {
    for (let j = 0; j < testTargets.renderFormats.length; j++) {
        for (let k = 0; k < testTargets.renderBijecitons.length; k++) {
            // for (let i = 0; i < testTargets.renderManifest.length; i++) {
            const b = testTargets.renderBijecitons[k]
            const f = testTargets.renderFormats[j]
            const w = testTargets.renderManifest[i].w
            const h = testTargets.renderManifest[i].h
            // console.log(b, f, w, h)
            addBenchWithConstants(constants, [w, h, f, b])
        }
    }
}

await bench.run()
console.table(bench.table())
