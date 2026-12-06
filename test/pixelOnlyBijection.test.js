import assert from "node:assert/strict"
import { pixelOnlyBijection, inversePixelOnlyBijection, updatePixelOnlyBijection } from "../src/utils/bijections/pixelOnlyBijection.js"
import { getInverse } from "../src/utils/bijections/inverseMap.js"

describe("pixelOnlyBijection", () => {
    for (const bits of [8, 16, 24, 32]) {
        it(`preserves pixel positions and round-trips ${bits}-bit pixels`, () => {
            const constants = { formatData: { bits }, imageWidth: 3, imageHeight: 1 }
            const state = updatePixelOnlyBijection(constants, {})
            const shift = BigInt(bits)
            const mask = (1n << shift) - 1n
            const pixels = [0n, 123n, mask]
            const image = pixels.reduce((value, pixel, i) => value | (pixel << (BigInt(i) * shift)), 0n)
            const result = pixelOnlyBijection(image, state)
            pixels.forEach((pixel, i) => {
                assert.equal((result >> (BigInt(i) * shift)) & mask, state.forward(pixel))
            })
            assert.equal(inversePixelOnlyBijection(result, state), image)
            assert.equal(pixelOnlyBijection(inversePixelOnlyBijection(image, state), state), image)
        })
    }

    it("registers its inverse", () => {
        assert.equal(getInverse(pixelOnlyBijection), inversePixelOnlyBijection)
    })

})
