const affine8 = { a: 13n, b: 95n, n: 256n, invA: 197n }
const affine16 = { a: 26125n, b: 62303n, n: 65536n, invA: 22725n }
const affine24 = { a: 1664525n, b: 7271263n, n: 16777216n, invA: 14702789n }
const affine32 = { a: 1664525n, b: 1013904223n, n: 4294967296n, invA: 4276115653n }

export function affine(x, { a, b, n }) {
    return (a * x + b) % n
}

export function invertAffine(y, { b, n, invA }) {
    return (invA * ((y - b + n) % n)) % n
}

export const randomAffine8Bit = (x) => affine(x, affine8)
export const randomAffine16Bit = (x) => affine(x, affine16)
export const randomAffine24Bit = (x) => affine(x, affine24)
export const randomAffine32Bit = (x) => affine(x, affine32)
export const invertAffine8Bit = (y) => invertAffine(y, affine8)
export const invertAffine16Bit = (y) => invertAffine(y, affine16)
export const invertAffine24Bit = (y) => invertAffine(y, affine24)
export const invertAffine32Bit = (y) => invertAffine(y, affine32)

// doesnt randomize the red channel
export const randomAffine24BitRed = (x) => {
    const firstTwo = (x >> 16n) & 0xffn   // 0xFF0000
    const lastFour = x & 0xffffn           // 0x00FFFF
    return (firstTwo << 16n) | randomAffine16Bit(lastFour)
}
export const invertAffine24BitRed = (y) => {
    const firstTwo = (y >> 16n) & 0xffn   // 0xFF0000
    const lastFour = y & 0xffffn           // 0x00FFFF
    return (firstTwo << 16n) | invertAffine16Bit(lastFour)
}

// randomizes only the red channel
export const randomAffine24BitRedRandomize = (x) => {
    const firstTwo = (x >> 16n) & 0xffn   // 0xFF0000
    const lastFour = x & 0xffffn           // 0x00FFFF
    return (randomAffine8Bit(firstTwo) << 16n) | lastFour
}
export const invertAffine24BitRedRandomize = (y) => {
    const firstTwo = (y >> 16n) & 0xffn   // 0xFF0000
    const lastFour = y & 0xffffn           // 0x00FFFF
    return (invertAffine8Bit(firstTwo) << 16n) | lastFour

}

//used to get invA
export function modInv({ a, n }) {
    // Extended Euclid for BigInt
    let t = 0n,
        newT = 1n
    let r = n,
        newR = ((a % n) + n) % n

    while (newR !== 0n) {
        const q = r / newR
        ;[t, newT] = [newT, t - q * newT]
        ;[r, newR] = [newR, r - q * newR]
    }
    // If r != 1, inverse doesn't exist (i.e., gcd(a,n) != 1)
    if (r !== 1n) throw new Error("a is not invertible mod n (need gcd(a,n)=1; for n=2^m, a must be odd)")
    // normalize to [0, n)
    return ((t % n) + n) % n
}
