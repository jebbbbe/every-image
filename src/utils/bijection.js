import { updateParams, customBijection, customInversion } from "./bijections/customBijection.js"
let constants
export function setConstantRef(c) {
    constants = c
}

export const inverseMap = new Map([
    ["none", none], // reversable by default
    ["reverse", reverse], // reversable by default
    // ["rotateLeft", rotateRight],
    // ["rotateRight", rotateLeft],
    ["rotateLeftByPixel", rotateRightByPixel],
    ["rotateRightByPixel", rotateLeftByPixel],

    // BROKEN...
    ["customBijection", customInversion],
    ["customInversion", customBijection],

    ["scatterCarries", unscatterCarries],
    ["unscatterCarries", scatterCarries],
])

// Bit-plane transpose bijection:
// input:  BigInt x holding m pixels, 24 bits each, little-endian pixels
// output: BigInt y where bit-plane b is laid out across all pixels before next plane
function scatterCarries(x, m = constants.pixelCount) {
    // x = BigInt(x)
    // m = BigInt(m)

    let y = 0n

    for (let b = 0n; b < 24n; b++) {
        for (let j = 0n; j < m; j++) {
            // read bit b of pixel j from x
            const srcBitPos = 24n * j + b
            const bit = (x >> srcBitPos) & 1n

            // write it into y at position (b * m + j)
            const dstBitPos = b * m + j
            y |= bit << dstBitPos
        }
    }

    return y
}

// Inverse bijection (undo the transpose)
function unscatterCarries(y, m = constants.pixelCount) {
    // y = BigInt(y)
    // m = BigInt(m)

    let x = 0n

    for (let b = 0n; b < 24n; b++) {
        for (let j = 0n; j < m; j++) {
            const srcBitPos = b * m + j
            const bit = (y >> srcBitPos) & 1n

            const dstBitPos = 24n * j + b
            x |= bit << dstBitPos
        }
    }

    return x
}

/**
 * Identity bijection — returns the input unchanged.
 *
 * @param {bigint} x - Input value.
 * @returns {bigint} The same value `x`.
 */
export function none(x) {
    return x
}

/**
 * Reverse bijection — flips values relative to absoluteMax.
 *
 * @param {bigint} x - Input value.
 * @returns {bigint} The reversed value.
 */
export function reverse(x) {
    return constants.absoluteMax - x
}

/**
 * Affine Permutation — pseudo random mapping between 0 and absoluteMax.
 *
 * @param {bigint} x - Input value.
 * @param {bigint} a - Slope.
 * @param {bigint} b - Y intercept.
 * @param {bigint} n - absoluteMax.
 * @returns {bigint} The reversed value.
 */
export function randomAffine(x = 0n, a = constants.absoluteMax / 256n - 1n, b = constants.absoluteMax / 256n, n = constants.absoluteMax) {
    return (a * x + b) % n
}

export function InvertRandomAffine(x = 0n, a = constants.absoluteMax / 256n - 1n, b = constants.absoluteMax / 256n, n = constants.absoluteMax) {
    return (a * x + b) % n
}

export function randomChunkAffine(
    x = 0n,
    a = BigInt(2 ** constants.formatData.bits) / 12n - 1n, // Must be odd
    b = BigInt(2 ** constants.formatData.bits) / 2n, //1n,  // can be any number, starting color is always this
    n = BigInt(2 ** constants.formatData.bits)
) {
    let result = 0n
    const step = BigInt(constants.formatData.bits)
    let shiftAmount = BigInt((constants.pixelCount - 1) * Number(step))
    const mask = (1n << step) - 1n
    for (let i = 0; i < constants.pixelCount; i++) {
        let r = (x >> shiftAmount) & mask
        r = (a * r + b) % n
        result = (result << step) | r
        shiftAmount -= step
    }
    // console.log("0x" + x.toString(16).padStart(6,"0"))
    // console.log("0x" + result.toString(16).padStart(6,"0"))
    return result
}

/**
 * Affine Permutation Inverse — undo pseudo random mapping between 0 and {@link constants.absoluteMax}.
 *
 * @param {bigint} x - Input value.
 * @param {bigint} aInv - Slope.
 * @param {bigint} b - Y intercept.
 * @param {bigint} n - constants.
 * @returns {bigint} The reversed value.
 */
export function invRandomAffine(x, aInv, b, n) {
    // n = constants.absoluteMax
    // b any number. lines y intercept. can be tuned visually. determines first transfer
    // a requires gcd(a,n)=1.  also the slope of the line. tune visually
    // constants.absoluteMax is defined as a power of two, so this can be any odd number,

    // aInv - requires 0(n) lookup, maybe is only 1 solution per a?
    // a*x=1+k*n k for some k∈Z.
    // (a∗x) % n==1
    // can use Newton–Raphson iteration for a faster solution
    console.error("not implemented")
    return x
}

/**
 * Rotate left (ROL) for BigInt
 * @param {bigint} value - The input value to rotate
 * @param {number} shift - The number of bits to rotate
 * @param {number} width - Bit width (e.g., 32, 64, etc.)
 * @returns {bigint} - The rotated result
 */
export function rotateLeft(value, shift, width) {
    const mask = (1n << BigInt(width)) - 1n
    shift = BigInt(shift % width)
    return ((value << shift) | (value >> (BigInt(width) - shift))) & mask
}

/**
 * Rotate right (ROR) for BigInt
 * @param {bigint} value - The input value to rotate
 * @param {number} shift - The number of bits to rotate
 * @param {number} width - Bit width (e.g., 32, 64, etc.)
 * @returns {bigint} - The rotated result
 */
export function rotateRight(value, shift, width) {
    const mask = (1n << BigInt(width)) - 1n
    shift = BigInt(shift % width)
    return ((value >> shift) | (value << (BigInt(width) - shift))) & mask
}

/**
 * Rotate left (ROL) for BigInt
 * Automatically uses pixel stride from constants
 * @param {bigint} value - The input value to rotate
 * @param {bigint} shift - The number of pixels to rotate
 * @returns {bigint} - The rotated result
 */
export function rotateLeftByPixel(value, shift = 1n) {
    const shiftMul = shift * BigInt(constants.formatData.bits)
    const shiftInvMul = BigInt(constants.pixelCount * constants.formatData.bits) - shiftMul
    return ((value << shiftMul) | (value >> shiftInvMul)) & constants.absoluteMax
}

/**
 * Rotate right (ROR) for BigInt
 * Automatically uses pixel stride from constants
 * @param {bigint} value - The input value to rotate
 * @param {bigint} shift - The number of pixels to rotate
 * @returns {bigint} - The rotated result
 */
export function rotateRightByPixel(value, shift = 1n) {
    const shiftMul = shift * BigInt(constants.formatData.bits)
    const shiftInvMul = BigInt(constants.pixelCount * constants.formatData.bits) - shiftMul
    return ((value >> shiftMul) | (value << shiftInvMul)) & constants.absoluteMax
}
