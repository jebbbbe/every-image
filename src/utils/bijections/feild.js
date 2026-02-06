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
