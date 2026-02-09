import * as affine from "./affinePixel.js"
import { getStrideFromChannel, getStrideCount } from "./stride.js"
import { calculateOnFeild } from "./primitives.js"

const params = {
    greySearch: {},
    greyFn: () => {},
    greyInvFn: () => {},
    bijSearch: {},
    bijFn: affine.randomAffine8Bit,
    bijInvFn: affine.invertAffine8Bit,
}

export function updateGreyAffine(constants) {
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
        params.bijInvFn = affine.invertAffine8Bit
    } else if (cnt === 2) {
        params.bijFn = affine.randomAffine16Bit
        params.bijInvFn = affine.invertAffine16Bit
    } else if (cnt === 3) {
        params.bijFn = affine.randomAffine24Bit
        params.bijInvFn = affine.invertAffine24Bit
    } else if (cnt === 4) {
        params.bijFn = affine.randomAffine32Bit
        params.bijInvFn = affine.invertAffine32Bit
    }
    params.greySearch = greySearch
    params.greyRun = greyRun
    params.bijSearch = bijSearch
    // console.log({ params })
}

export function greyAffine(hexBigInt) {
    const { greySearch, bijSearch, greyFn, bijFn } = params
    const grey = calculateOnFeild(hexBigInt, greySearch, greyFn)
    const bijeciton = calculateOnFeild(grey, bijSearch, bijFn)
    return bijeciton
}

export function inverseGreyAffine(hexBigInt) {
    const { greySearch, bijSearch, greyInvFn, bijInvFn } = params
    const invbij = calculateOnFeild(hexBigInt, bijSearch, bijInvFn)
    const invGrey = calculateOnFeild(invbij, greySearch, greyInvFn)
    return invGrey
}

export function intToGrey(value, { count, bitWidth, bitMask }) {
    let out = 0n
    let shift = 0n
    let parity = 0n
    for (let i = 0; i < count; i++) {
        const v = value & bitMask
        value >>= bitWidth
        const id = parity === 0n ? v : bitMask - v
        out |= (id & bitMask) << shift
        parity ^= id & 1n
        shift += bitWidth
    }
    return out
}
export function greyToInt(value, { count, bitWidth, bitMask }) {
    let out = 0n
    let shift = 0n
    let parity = 0n
    for (let i = 0; i < count; i++) {
        const id = value & bitMask
        value >>= bitWidth
        const v = parity === 0n ? id : bitMask - id
        out |= (v & bitMask) << shift
        parity ^= id & 1n
        shift += bitWidth
    }
    return out
}
