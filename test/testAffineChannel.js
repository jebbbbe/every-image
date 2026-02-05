import { getInverse } from "../src/utils/bijections/inverseMap.js"
import * as a from "../src/utils/bijections/affineRandom.js"
import { PackedSet } from "./utils.js"

const test8Bit = (bijection, verbose = true) => test({ bijection, verbose, n: 256n })
const test16Bit = (bijection, verbose = true) => test({ bijection, verbose, n: 65536n })
const test24Bit = (bijection, verbose = true) => test({ bijection, verbose, n: 16777216n })
const test32Bit = (bijection, verbose = true) => test({ bijection, verbose, n: 4294967296n })

function test({ bijection, verbose, n }) {
    const packedSet = new PackedSet(n)
    const inverse = getInverse(bijection)
    const results = {
        invFail: 0,
        dupFail: 0,
    }
    for (let i = 0n; i < n; i++) {
        const curr = i
        const bij = bijection(curr)
        const inv = inverse(bij)
        if (curr !== inv) {
            results.invFail++
            // console.log("")
            // verbose && log.logAlignedCol?orBigInt(curr)
            // verbose && log.logAlignedColorBigInt(inv)
            console.log(curr, inv )
            // console.log("")
        } else {
            // verbose && log.logAlignedColorBigInt(bij)
        }
        if(!packedSet.add(bij)){
            results.dupFail++
        }

    }
    return results
}

main()
function main() {
    let r
    r = test8Bit(a.randomAffine8Bit)
    console.log(r)
    r = test16Bit(a.randomAffine16Bit)
    console.log(r)
    r = test24Bit(a.randomAffine24Bit)
    console.log(r)
    r = test24Bit(a.randomAffine24BitRed)
    console.log(r)
    r = test24Bit(a.randomAffine24BitRedRandomize)
    console.log(r)
    // r = test32Bit(a.randomAffine32Bit)
    // console.log(r)
}