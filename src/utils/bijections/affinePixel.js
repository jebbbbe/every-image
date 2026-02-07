import { affine, invertAffine, affineInline, invertAffineInline } from "./primitives.js"

const affine8 = { a: 13n, b: 95n, n: 255n, invA: 197n }
const affine16 = { a: 26125n, b: 62303n, n: 65535n, invA: 22725n }
// const affine24 = { a: 1664525n, b: 7271263n, n: 16777215n, invA: 14702789n }
const affine24 = { a: 7154553n, b: 7271263n, n: 16777215n, invA: 14307017n }
const affine32 = { a: 1664525n, b: 1013904223n, n: 4294967295n, invA: 4276115653n }
// function inlineAffineProps(args) {
//     return (x) => affineInline(x, args.a, args.b, args.n)
// }
// function inlineInverseProps(args) {
//     return (y) => invertAffineInline(y, args.b, args.n, args.invA)
// }
// export const randomAffine8Bit = inlineAffineProps(affine8)
// export const invertAffine8Bit = inlineInverseProps(affine8)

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
    const firstTwo = (x >> 16n) & 0xffn // 0xFF0000
    const lastFour = x & 0xffffn // 0x00FFFF
    return (firstTwo << 16n) | randomAffine16Bit(lastFour)
}
export const invertAffine24BitRed = (y) => {
    const firstTwo = (y >> 16n) & 0xffn // 0xFF0000
    const lastFour = y & 0xffffn // 0x00FFFF
    return (firstTwo << 16n) | invertAffine16Bit(lastFour)
}

// randomizes only the red channel
export const randomAffine24BitRedRandomize = (x) => {
    const firstTwo = (x >> 16n) & 0xffn // 0xFF0000
    const lastFour = x & 0xffffn // 0x00FFFF
    return (randomAffine8Bit(firstTwo) << 16n) | lastFour
}
export const invertAffine24BitRedRandomize = (y) => {
    const firstTwo = (y >> 16n) & 0xffn // 0xFF0000
    const lastFour = y & 0xffffn // 0x00FFFF
    return (invertAffine8Bit(firstTwo) << 16n) | lastFour
}
