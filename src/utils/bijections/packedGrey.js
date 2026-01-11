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
