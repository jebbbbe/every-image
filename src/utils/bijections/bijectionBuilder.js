import * as affine from "./affineRandom.js"
import { intToGrey, greyToInt } from "./packedGrey.js"
import { getStrideFromChannel, getStrideCount } from "./stride.js"
const params = {
    greySearch: {},
    greyFn: () => {},
    greyInvFn: () => {},
    bijSearch: {},
    bijFn: affine.randomAffine8Bit,
    bijInvFn: affine.invertRandomAffine8Bit,
}
export function updateParams(constants) {
    const imageInfo = { bitWidth: BigInt(constants.absoluteMaxBitLength) }
    // 4 pixels
    const pixelCount = 2
    const channelPerPixel = constants.formatData.bits / 8
    const greySearch = getStrideFromChannel(pixelCount * channelPerPixel)
    greySearch.count = getStrideCount(greySearch, imageInfo)
    const greyRun = getStrideFromChannel(channelPerPixel)
    greyRun.count = getStrideCount(greyRun, greySearch)

    params.greyFn = (x) => intToGrey(x, greyRun)
    params.greyInvFn = (x) => greyToInt(x, greyRun)

    // 1 channel or match channels per pixel
    const cnt = channelPerPixel // 1
    const bijSearch = getStrideFromChannel(cnt)
    bijSearch.count = getStrideCount(bijSearch, imageInfo)

    if (cnt === 1) {
        params.bijFn = affine.randomAffine8Bit
        params.bijInvFn = affine.invertRandomAffine8Bit
    } else if (cnt === 2) {
        params.bijFn = affine.randomAffine16Bit
        params.bijInvFn = affine.invertRandomAffine16Bit
    } else if (cnt === 3) {
        params.bijFn = affine.randomAffine24Bit
        params.bijInvFn = affine.invertRandomAffine24Bit
    } else if (cnt === 4) {
        params.bijFn = affine.randomAffine32Bit
        params.bijInvFn = affine.invertRandomAffine32Bit
    }
    params.greySearch = greySearch
    params.greyRun = greyRun
    params.bijSearch = bijSearch
    // console.log({ params })
}

export function customBijection(hexBigInt) {
    const { greySearch, bijSearch, greyFn, bijFn } = params
    const grey = calculateOnFeild(hexBigInt, greySearch, greyFn)
    const bijeciton = calculateOnFeild(grey, bijSearch, bijFn)
    return bijeciton
}
export function customInversion(hexBigInt) {
    const { greySearch, bijSearch, greyInvFn, bijInvFn } = params
    const invbij = calculateOnFeild(hexBigInt, bijSearch, bijInvFn)
    const invGrey = calculateOnFeild(invbij, greySearch, greyInvFn)
    return invGrey
}

export function calculateOnFeild(hexBigInt, params, calc) {
    const bitWidth = params.bitWidth
    const bitMask = params.bitMask // 2*bitWidth -1
    const count = params.count
    let result = 0n
    let shift = 0n
    for (let i = 0; i < count; i++) {
        const val = (hexBigInt >> shift) & bitMask
        const r = calc(val)
        // logBigInts(val, r)
        // console.log(i, val, r)
        result |= r << shift
        shift += bitWidth
    }
    return result
}
