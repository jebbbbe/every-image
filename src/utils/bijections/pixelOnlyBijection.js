import * as affinePixel from "./affinePixel.js"
import { calculateOnFeild } from "./primitives.js"
import { getStride } from "./stride.js"

const transforms = {
    8: [affinePixel.randomAffine8Bit, affinePixel.invertAffine8Bit],
    16: [affinePixel.randomAffine16Bit, affinePixel.invertAffine16Bit],
    24: [affinePixel.randomAffine24Bit, affinePixel.invertAffine24Bit],
    32: [affinePixel.randomAffine32Bit, affinePixel.invertAffine32Bit],
}

const state = {}

export function updatePixelOnlyBijection(constants, target = state) {
    const bits = constants.formatData.bits
    const pair = transforms[bits]
    if (!pair) throw new Error(`Unsupported pixel width: ${bits}`)
    target.pixel = {
        ...getStride(bits),
        count: BigInt(constants.imageWidth) * BigInt(constants.imageHeight),
    }
    ;[target.forward, target.inverse] = pair
    return target
}

// Transform each pixel independently, without a whole-image affine stage.
export function pixelOnlyBijection(x, { pixel, forward } = state) {
    return calculateOnFeild(x, pixel, forward)
}

export function inversePixelOnlyBijection(y, { pixel, inverse } = state) {
    return calculateOnFeild(y, pixel, inverse)
}
