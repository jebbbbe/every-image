let constants
export function setConstantRef(c) {
    constants = c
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
export function randomAffine(
    x = 0n,
    a = constants.absoluteMax / 256n - 1n,
    b = constants.absoluteMax / 256n,
    n = constants.absoluteMax
) {
    return (a * x + b) % n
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
