import * as b from "./main.js"

function setInverse(fn, inv) {
    fn.inverse = inv
}
export function getInverse(fn) {
    return fn?.inverse
}

// only used in node ctx
// we dont need inverse in client

//small
setInverse(b.randomAffine8Bit, b.invertAffine8Bit)
setInverse(b.randomAffine24Bit, b.invertAffine24Bit)
setInverse(b.randomAffine16Bit, b.invertAffine16Bit)
setInverse(b.randomAffine32Bit, b.invertAffine32Bit)
setInverse(b.randomAffine24BitRed, b.invertAffine24BitRed)
setInverse(b.randomAffine24BitRedRandomize, b.randomAffine24BitRedRandomize)

//large
setInverse(b.none, b.none)
setInverse(b.pixelOnlyBijection, b.inversePixelOnlyBijection)
setInverse(b.reverse, b.reverse)
setInverse(b.rotateLeftByPixel, b.rotateRightByPixel)
setInverse(b.rotateRightByPixel, b.rotateLeftByPixel)
setInverse(b.randomAffineImage, b.invertAffineImage)
setInverse(b.greyAffine, b.inverseGreyAffine)
setInverse(b.interleaveReverse, b.inverseInterleaveReverse)
setInverse(b.interleaveNoFeild, b.inverseInterleaveNoFeild)
setInverse(b.interleave02, b.inverseInterleave02)
setInverse(b.interleave003, b.inverseInterleave003)
setInverse(b.interleave003BTerm, b.inverseInterleave003BTerm)
setInverse(b.interleave0306, b.inverseInterleave0306)
setInverse(b.interleave030405, b.inverseInterleave030405)
setInverse(b.interleaveDoubleAffine, b.inverseInterleaveDoubleAffine)
