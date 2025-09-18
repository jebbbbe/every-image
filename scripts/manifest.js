import { constants } from "../src/constants.js"
import { genBigInts } from "../src/imageGen/selectedImages.js"

export const imgs = genBigInts()
// export const imgs = [
//     0n,
//     1n,
//     1_000_000n,
//     1_000_000_000n,
//     1_000_000_000_000n,
//     1_000_000_000_000_000n,
//     1_000_000_000_000_000_000n,
//     1_000_000_000_000_000_000_000n,
//     1_000_000_000_000_000_000_000_000n,
//     constants.absoluteMax - 1n,
// ]
