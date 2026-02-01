import * as stride from "./stride.js"
import * as affine from "./affineRandom.js"
import { calculateOnFeild } from "./bijectionBuilder.js"
const state = {
    pattern: [0, 2], //[0, 2], [0, 2, 0, 4],
}

export function setInverleaveState(constants) {
    //get common values
    state.common = stride.getCommonStrides(constants)
    // get affine args
    const affineArgs = {
        b: 0n,
        n: state.common.image.bitMask + 1n,
    }
    affineArgs.a = generateATerm(state)
    affineArgs.invA = affine.modInv(affineArgs)
    state.affineArgs = affineArgs
    // get pixel randomizer
    let fn = undefined
    let cpp = state.common.channelPerPixel
    if (cpp === 1n) {
        fn = {
            affinePixel: affine.randomAffine8Bit,
            inverseAffinePixel: affine.invertAffine8Bit,
        }
    } else if (cpp === 2n) {
        fn = {
            affinePixel: affine.randomAffine16Bit,
            inverseAffinePixel: affine.invertAffine16Bit,
        }
    } else if (cpp === 3n) {
        fn = {
            affinePixel: affine.randomAffine24Bit,
            inverseAffinePixel: affine.invertAffine24Bit,
        }
    } else if (cpp === 4n) {
        fn = {
            affinePixel: affine.randomAffine24Bit,
            inverseAffinePixel: affine.invertAffine24Bit,
        }
    }
    state.fn = fn
    return state
}
export function interleave(x, { affineArgs, common, fn } = state) {
    // affine on whole range
    x = affine.affine(x, affineArgs)
    //affine on color
    // fn.affinePixel = affine.randomAffine24BitRed
    x = calculateOnFeild(x, common.pixel, fn.affinePixel)
    return x
}
export function inverseInterleave(y, { affineArgs, common, fn } = state) {
    //affine on color
    // fn.affinePixel = affine.invertAffine24BitRed
    y = calculateOnFeild(y, common.pixel, fn.inverseAffinePixel)
    // affine on whole range
    y = affine.invertAffine(y, affineArgs)
    return y
}

function generateATerm({ pattern, common }) {
    // console.log({ pattern })
    // console.log({ common })
    const a = makeGoodA(pattern, common.pixel, common.image)
    // console.log(a)
    return a
}

function makeGoodA(arr = [0, 2], pix, img) {
    const pixMax = Number(pix.bitMask)
    const pixPWidth = Number(pix.bitWidth) / 4
    const zero = "0".repeat(pixPWidth)
    let substr = ""
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === 0) {
            substr += zero
        } else {
            const n = Math.ceil(pixMax / arr[i]) + 1
            const s = n.toString(16).padStart(pixPWidth, "0")
            substr += s
        }
    }
    // console.log("")
    // console.log(substr)
    // console.log("")
    const n = Number(img.bitWidth) / 4
    substr = substr.padStart(n, substr)
    let a = BigInt("0x" + substr)
    a |= 1n; // force odd number
    return a
}

/*

XOXO
OXOX


XOXOX
OXOXO

checkerboard always requires two rows...
oddCorner:
XOX
even corner: 
XOO

keeping odd corner on an even will result in: 
X0X0
X0X0
stripes

other option...

OXOX
XOXO

OXOXO
XOXOX

oddCorner:
XOX
even corner: 
OXX

requires odd in 0th place though:
YXOX
XOXO

YXOXO
XOXOX

we could do a 1 px shift to the left to get around this.
seems like the best option we have...

OXOX
XOXO
OXOX
XOXO

OXOXO
XOXOX
OXOXO
XOXOX
OXOXO

1 shift left will give us a single 

XOO at the very end for even & odd...


how to handle X00?






*/
