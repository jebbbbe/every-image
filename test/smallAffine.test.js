import { getInverse } from "../src/utils/bijections/inverseMap.js"
import * as a from "../src/utils/bijections/affineRandom.js"
import { PackedSet } from "./utils.js"
import { Logger } from "./Logger.js"
import assert from "node:assert/strict"

function runBijectionTest({ bijection, n, verbose = false }) {
    console.log({ verbose })
    verbose && console.log(bijection)
    let packedSet = new PackedSet(n)
    const inverse = getInverse(bijection)

    const results = {
        invFail: 0,
        dupFail: 0,
    }
    if (verbose) {
        const log = new Logger()
        const bitWidth = getBitWidth(n)
        log.getPrintWidth(bitWidth)
        log.logBigInt(n - 1n)
        // log.getPrintSplit(pix)
        for (let i = 0n; i < n; i++) {
            const curr = i
            const bij = bijection(curr)
            const inv = inverse(bij)
            if (curr !== inv) {
                results.invFail++
                console.log("")
                log.logBigInt(curr)
                log.logBigInt(inv)
            } else {
                log.logBigInt(bij)
            }
            if (!packedSet.add(bij)) {
                results.dupFail++
            }
        }
    } else {
        for (let i = 0n; i < n; i++) {
            const curr = i
            const bij = bijection(curr)
            const inv = inverse(bij)
            if (curr !== inv) {
                results.invFail++
            }
            if (!packedSet.add(bij)) {
                results.dupFail++
            }
        }
    }
    packedSet.destroy()
    packedSet = null
    return results
}

function getBitWidth(n) {
    if (n === 0n) return 1n

    let w = 0n
    while (n > 0n) {
        n >>= 1n
        w++
    }
    return w
}

const test8Bit = (bijection, verbose = false) => runBijectionTest({ bijection, verbose, n: 256n })
const test16Bit = (bijection, verbose = false) => runBijectionTest({ bijection, verbose, n: 65536n })
const test24Bit = (bijection, verbose = false) => runBijectionTest({ bijection, verbose, n: 16777216n })
const test32Bit = (bijection, verbose = false) => runBijectionTest({ bijection, verbose, n: 4294967296n })

const verbose = false

describe("affineRandom bijections", function () {
    this.timeout(0)

    it("randomAffine8Bit", function () {
        const r = test8Bit(a.randomAffine8Bit, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })
    it("randomAffine16Bit", function () {
        const r = test16Bit(a.randomAffine16Bit, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })

    it("randomAffine24Bit", function () {
        const r = test24Bit(a.randomAffine24Bit, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })

    it("randomAffine24BitRed", function () {
        const r = test24Bit(a.randomAffine24BitRed, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })

    it("randomAffine24BitRedRandomize", function () {
        const r = test24Bit(a.randomAffine24BitRedRandomize, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })

    it.skip("randomAffine32Bit", function () {
        const r = test32Bit(a.randomAffine32Bit, verbose)
        assert.equal(r.invFail, 0)
        assert.equal(r.dupFail, 0)
    })
})
