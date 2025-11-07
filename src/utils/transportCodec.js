// shared for ssg and client

/// JSON
export function stringifyBigIntToJson(key, value) {
    return typeof value === "bigint" ? value.toString() : value
}
export function parseJsontoBigInt(key, value) {
    // if (typeof value === "string" && /^-?\d+$/.test(value)) {
    if (typeof value === "string") {
        try {
            return BigInt(value)
        } catch {
            return value
        }
    }
    return value
}
// HEXADECIMAL
export function stringifyBigIntToJsonHex(key, value) {
    // Convert BigInt → hex string with prefix
    return typeof value === "bigint" ? "0x" + value.toString(16) : value
}

export function parseJsonToBigIntHex(key, value) {
    // if (typeof value === "string" && /^0x[0-9a-fA-F]+$/.test(value)) {
    if (typeof value === "string") {
        try {
            return BigInt(value)
        } catch {
            return value
        }
    }
    return value
}

// OCTAL
export function stringifyBigIntToJsonOctal(key, value) {
    // Convert BigInt → octal string with prefix
    return typeof value === "bigint" ? "0o" + value.toString(8) : value
}

export function parseJsonToBigIntOctal(key, value) {
    // if (typeof value === "string" && /^0o[0-7]+$/.test(value)) {
    if (typeof value === "string") {
        try {
            return BigInt(value)
        } catch {
            return value
        }
    }
    return value
}

/// BUFFER

// save a buffer.bin instead of json?
function bitLength(n) {
    // Exponential narrowing search
    if (n === 0n) return 0
    let bits = 1n
    while (n >> bits) bits <<= 1n // exponential growth
    let low = bits >> 1n
    let high = bits
    while (low < high) {
        const mid = (low + high) >> 1n
        if (n >> mid) low = mid + 1n
        else high = mid
    }
    return Number(low)
}
const BYTES_PER_INT = 256 // adjust as needed (e.g. 32, 64, 256 bytes)
// const BYTES_PER_INT = bitLength(constants.absoluteMax)

function encodeBigInts(bigints, bytesPerInt = BYTES_PER_INT) {
    const buffer = new ArrayBuffer(bigints.length * bytesPerInt)
    const view = new DataView(buffer)

    for (let i = 0; i < bigints.length; i++) {
        let n = bigints[i]
        for (let b = 0; b < bytesPerInt; b++) {
            const byte = Number(n & 0xffn)
            view.setUint8(i * bytesPerInt + b, byte) // little-endian order
            n >>= 8n
        }
    }

    return buffer
}

function decodeBigInts(buffer, bytesPerInt = BYTES_PER_INT) {
    const view = new DataView(buffer)
    const result = []
    const total = buffer.byteLength / bytesPerInt

    for (let i = 0; i < total; i++) {
        let n = 0n
        for (let b = bytesPerInt - 1; b >= 0; b--) {
            n = (n << 8n) + BigInt(view.getUint8(i * bytesPerInt + b))
        }
        result.push(n)
    }

    return result
}
