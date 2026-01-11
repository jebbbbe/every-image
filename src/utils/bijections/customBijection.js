import * as A from "./randomAffine.js"
import { intToGrey, greyToInt } from "./packedGrey.js"

const params = {
    greySearch: {},
    greyFn: () => {},
    greyInvFn: () => {},
    bijSearch: {},
    bijFn: A.randomAffine8Bit,
    bijInvFn: A.invertRandomAffine8Bit,
}
export function updateParams(constants) {
    const imageInfo = { bitWidth: BigInt(constants.absoluteMaxBitLength) }
    // 4 pixels
    const pixelCount = 2
    const channelPerPixel = constants.formatData.bits / 8
    const greySearch = getStride(pixelCount * channelPerPixel)
    greySearch.count = getStrideCount(greySearch, imageInfo)
    const greyRun = getStride(channelPerPixel)
    greyRun.count = getStrideCount(greyRun, greySearch)

    params.greyFn = (x) => intToGrey(x, greyRun)
    params.greyInvFn = (x) => greyToInt(x, greyRun)

    // 1 channel or match channels per pixel
    const cnt = channelPerPixel // 1
    const bijSearch = getStride(cnt)
    bijSearch.count = getStrideCount(bijSearch, imageInfo)

    if (cnt === 1) {
        params.bijFn = A.randomAffine8Bit
        params.bijInvFn = A.invertRandomAffine8Bit
    } else if (cnt === 2) {
        params.bijFn = A.randomAffine16Bit
        params.bijInvFn = A.invertRandomAffine16Bit
    } else if (cnt === 3) {
        params.bijFn = A.randomAffine24Bit
        params.bijInvFn = A.invertRandomAffine24Bit
    } else if (cnt === 4) {
        params.bijFn = A.randomAffine32Bit
        params.bijInvFn = A.invertRandomAffine32Bit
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

export function getStride(size) {
    size = Number(size)
    // size is the number of channels, every channel is 8 bits
    const bitWidth = BigInt(size * 8)
    return {
        bitWidth,
        bitMask: (1n << bitWidth) - 1n,
    }
}
export function getStrideCount(a, b) {
    if (b.bitWidth > a.bitWidth) {
        ;[a, b] = [b, a]
    }
    return a.bitWidth / b.bitWidth
}
