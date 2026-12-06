import * as stride from "./stride.js"
import * as affinePixel from "./affinePixel.js"
import * as primitives from "./primitives.js"
import { calculateOnFeild } from "./primitives.js"
import { b } from "./bTerm.js"

const state02 = {}
export const updateInterleave02 = makeUpdate(state02, [0, 2])
export const interleave02 = (x) => interleave(x, state02)
export const inverseInterleave02 = (y) => inverseInterleave(y, state02)

const state003 = {b}
// const state003 = {}
export const updateInterleave003 = makeUpdate(state003, [0, 0, 3])
export const interleave003 = (x) => interleave(x, state003)
export const inverseInterleave003 = (y) => inverseInterleave(y, state003)

const state0306 = {}
export const updateInterleave0306 = makeUpdate(state0306, [0, 3, 0, 6])
export const interleave0306 = (x) => interleave(x, state0306)
export const inverseInterleave0306 = (y) => inverseInterleave(y, state0306)

const state030405 = {}
export const updateInterleave030405 = makeUpdate(state030405, [0, 3, 0, 4, 0, 5])
export const interleave030405 = (x) => interleave(x, state030405)
export const inverseInterleave030405 = (y) => inverseInterleave(y, state030405)

const stateNoFeild = {}
export const updateInterleaveNoFeild = makeUpdate(stateNoFeild, [0, 2])
export const interleaveNoFeild = (x) => simpleInterleave(x, stateNoFeild)
export const inverseInterleaveNoFeild = (y) => inversesimpleInterleave(y, stateNoFeild)

const state003BTerm = { b }
export const updateInterleave003BTerm = makeUpdate(state003BTerm, [0, 0, 3])
export const interleave003BTerm = (x) => interleave(x, state003BTerm)
export const inverseInterleave003BTerm = (y) => inverseInterleave(y, state003BTerm)

function makeUpdate(state, pattern) {
    return (constants) => setInverleaveState(constants, state, pattern)
}

function simpleInterleave(x, { affineArgs }) {
    return primitives.affine(x, affineArgs)
}

function inversesimpleInterleave(y, { affineArgs }) {
    return primitives.invertAffine(y, affineArgs)
}

export function interleaveReverse(x, { affineArgs, common, fn } = _state) {
    x = calculateOnFeild(x, common.pixel, fn.affinePixel)
    x = primitives.affine(x, affineArgs)
    return x
}

export function inverseInterleaveReverse(y, { affineArgs, common, fn } = _state) {
    y = primitives.invertAffine(y, affineArgs)
    y = calculateOnFeild(y, common.pixel, fn.inverseAffinePixel)
    return y
}

const _state = {}
export function setInverleaveState(constants, state = _state, pattern = [0, 2]) {
    //get common values
    state.common = stride.getCommonStrides(constants)
    // get affine args
    const affineArgs = {
        b: state.b ?? 0n,
        n: state.common.image.bitMask,
    }
    affineArgs.a = generateATerm(state, pattern)
    affineArgs.invA = primitives.modInv(affineArgs)
    state.affineArgs = affineArgs
    // get pixel randomizer
    let fn = undefined
    let cpp = state.common.channelPerPixel
    if (cpp === 1n) {
        fn = {
            affinePixel: affinePixel.randomAffine8Bit,
            inverseAffinePixel: affinePixel.invertAffine8Bit,
        }
    } else if (cpp === 2n) {
        fn = {
            affinePixel: affinePixel.randomAffine16Bit,
            inverseAffinePixel: affinePixel.invertAffine16Bit,
        }
    } else if (cpp === 3n) {
        fn = {
            affinePixel: affinePixel.randomAffine24Bit,
            inverseAffinePixel: affinePixel.invertAffine24Bit,
        }
    } else if (cpp === 4n) {
        fn = {
            affinePixel: affinePixel.randomAffine24Bit,
            inverseAffinePixel: affinePixel.invertAffine24Bit,
        }
    }
    state.fn = fn
    return state
}

export function interleave(x, { affineArgs, common, fn } = _state) {
    // affine on whole range
    x = primitives.affine(x, affineArgs)
    //affine on color
    // fn.affinePixel = affinePixel.randomAffine24BitRed
    x = calculateOnFeild(x, common.pixel, fn.affinePixel)
    return x
}

export function inverseInterleave(y, { affineArgs, common, fn } = _state) {
    //affine on color
    // fn.affinePixel = affinePixel.invertAffine24BitRed
    y = calculateOnFeild(y, common.pixel, fn.inverseAffinePixel)
    // affine on whole range
    y = primitives.invertAffine(y, affineArgs)
    return y
}

export function interleaveDoubleAffine(x, { affineArgs, common, fn } = _state) {
    x = primitives.affine(x, affineArgs)
    x = calculateOnFeild(x, common.pixel, fn.affinePixel)
    x = calculateOnFeild(x, common.pixel, fn.affinePixel)
    return x
}

export function inverseInterleaveDoubleAffine(y, { affineArgs, common, fn } = _state) {
    y = calculateOnFeild(y, common.pixel, fn.inverseAffinePixel)
    y = calculateOnFeild(y, common.pixel, fn.inverseAffinePixel)
    y = primitives.invertAffine(y, affineArgs)
    return y
}

function generateATerm({ common }, pattern) {
    const a = makeGoodA(pattern, common.pixel, common.image)
    return a
    // console.log({ pattern })
    // console.log({ common })
    // console.log(a)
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
    a |= 1n // force odd number
    return a
}

/*

XOXO
OXOX   -> XOXOOXOX

XOXOX
OXOXO  -> XOXOXOXOXO

checkerboard always requires two rows...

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

we will have repeating chars for every even width:

pix order: 
012
345
678


2:

OX
XO

OXXO

XO
OX

XOOX


4:

OXOX
XOXO
OXOX
XOXO

OXOXXOXOOXOXXOXO

XOXO
OXOX
XOXO
OXOX

XOXOOXOXXOXOOXOX

layouts:

Bints would be reverse format we get from aligning pix values

2O: OXXO
2X: XOOX
4O: OXOXXOXOOXOXXOXO
4X: XOXOOXOXXOXOOXOX
fortunately i think they must be symetrical


we also cant have an ) in the zeros place or algo wont work, so we must ddo some type of shift:
2O: OOXX  
2X: XOOX
4O: OOXOXXOXOOXOXXOX
4X: XOXOOXOXXOXOOXOX

unfortunatly, all cases have doubles XX and double OO due to row shifts...
XX can be managed, OO i have less confidence



confident OOX cant be solved without counting all the way to n...

what do we do for eve ncheckerboards...



The first digit will always overflow first due to freq, we could shift to middle of image? so less apparent...

we might be able to do a different pattern, not checkerboard:

1212
3434
1212
3434




i think solution is to have a non wrappable parrent that degs diagonalized if it doesnt fit evenly intothe wdith

*/
function genCode(arr) {
    const name = arr.toString().replaceAll(",", "")
    const arrStr = arr.toString()
    let str = /*js*/ `

    // colorInterleave.js
    const state${name} = {}
    export const updateInterleave${name} = makeUpdate(state${name}, [${arrStr}])
    export const interleave${name} = (x) => interleave(x, state${name})
    export const inverseInterleave${name} = (y) => inverseInterleave(y, state${name})

    // inverseMap.js
    setInverse(b.interleave${name}, b.inverseInterleave${name})
    

    // options.js
    interleave${name}: {
        name: "interleave${name}",
        title: "interleave${name}",
        fn: bijection.interleave${name},
        update: bijection.updateInterleave${name},
    },
    `
    console.log(str)
}
