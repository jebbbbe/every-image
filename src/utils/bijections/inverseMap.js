import * as b from "./main.js"

function setInverse(fn, inv) {
    fn.inverse = inv
}
export function getInverse(fn) {
    return fn?.inverse
}

// only used in node ctx
// we dont need inverse in client
setInverse(b.none, b.none)
setInverse(b.reverse, b.reverse)
setInverse(b.rotateLeftByPixel, b.rotateRightByPixel)
setInverse(b.rotateRightByPixel, b.rotateLeftByPixel)
setInverse(b.randomAffineImage, b.invertAffineImage)
setInverse(b.customBijection, b.customInversion)