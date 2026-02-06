import { affine, invertAffine, modInv } from "./primitives.js"

const args = {}

export function updateAffineImage(constants) {
    args.n = constants.absoluteMax
    args.a = (args.n / 256n - 1n) | 1n
    args.b = args.n / 256n
    args.invA = modInv(args)
}

export const randomAffineImage = (x) => affine(x, args)
export const invertAffineImage = (x) => invertAffine(x, args)
