import { Bench } from "tinybench"
import * as b from "../src/utils/bijections/main.js"
import { randomBigInt, benchPresets } from "./utils.js"

const verbose = true
const bench = new Bench(benchPresets.high)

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

bench8Bit(b.randomAffine8Bit)
bench16Bit(b.randomAffine16Bit)
bench24Bit(b.randomAffine24Bit)
bench32Bit(b.randomAffine32Bit)
bench24Bit(b.randomAffine24BitRed)
bench24Bit(b.randomAffine24BitRedRandomize)

// we can test these but they arent used in prod
// bench8Bit(b.invertAffine8Bit)
// bench16Bit(b.invertAffine16Bit)
// bench24Bit(b.invertAffine24Bit)
// bench32Bit(b.invertAffine32Bit)

await bench.run()
console.table(bench.table())
