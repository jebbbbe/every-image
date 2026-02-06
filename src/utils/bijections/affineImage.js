import { affine, invertAffine, modInv } from "./affineRandom.js"

const args = {}
export function updateAffineImage(constants) {
    args.n = constants.absoluteMax + 1n
    args.a = (args.n / 256n - 1n) | 1n
    args.b = args.n / 256n
    args.invA = modInv(args)
}
export const randomAffineImage = (x) => affine(x, args)
export const invertAffineImage = (x) => invertAffine(x, args)