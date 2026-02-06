import { Bench } from "tinybench"
import * as a from "../src/utils/bijections/affineRandom.js"
import { randomBigInt, benchPresets } from "./utils.js"

const verbose = true
const bench = new Bench(benchPresets.low)

function addBench(fn, n) {
    let x = 0n
    bench.add(fn.name, () => fn(x), {
        beforeAll: (mode) => {
            x = 0n
            if (verbose && mode === "run") {
                console.log(`starting ${fn.name}...`)
            }
        },
        beforeEach: () => {
            x = randomBigInt(n)
        },
    })
}

const bench8Bit = (fn) => addBench(fn, 256n)
const bench16Bit = (fn) => addBench(fn, 65536n)
const bench24Bit = (fn) => addBench(fn, 16777216n)
const bench32Bit = (fn) => addBench(fn, 4294967296n)

bench8Bit(a.randomAffine8Bit)
bench16Bit(a.randomAffine16Bit)
bench24Bit(a.randomAffine24Bit)
bench32Bit(a.randomAffine32Bit)
bench24Bit(a.randomAffine24BitRed)
bench24Bit(a.randomAffine24BitRedRandomize)

// we can test these but they arent used in prod
// bench8Bit(a.invertAffine8Bit)
// bench16Bit(a.invertAffine16Bit)
// bench24Bit(a.invertAffine24Bit)
// bench32Bit(a.invertAffine32Bit)

await bench.run()
console.table(bench.table())
