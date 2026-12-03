// shared for ssg and client
const b64 = "b64:"
const b64url = "b64url:"

// todo
/*
index file
seperate parses and logic
ts
Uint8 Methods with base64, etc.
*/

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

export function parseJsonToBigIntAuto(key, value) {
    if (typeof value === "string") {
        try {
            if (value.startsWith(b64)) {
                return fromBase64(value)
            }
            if (value.startsWith(b64url)) {
                return fromBase64URL(value)
            }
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

// BASE64

function bigIntToBase64(value) {
    let hex = value.toString(16)
    if (hex.length % 2) hex = "0" + hex
    const binary = new Array(hex.length / 2)
    for (let i = 0; i < hex.length; i += 2) {
        binary[i / 2] = String.fromCharCode(parseInt(hex.slice(i, i + 2), 16))
    }
    return btoa(binary.join(""))
}

function base64ToBigInt(value) {
    const binary = atob(value)
    const hex = new Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
        hex[i] = binary.charCodeAt(i).toString(16).padStart(2, "0")
    }
    return BigInt("0x" + hex.join(""))
}

function bigIntToBase64Uint8Array(value) {
    let hex = value.toString(16)
    if (hex.length & 1) hex = "0" + hex
    return Uint8Array.fromHex(hex).toBase64()
}

function base64ToBigIntUint8Array(value) {
    return BigInt("0x" + Uint8Array.fromBase64(value).toHex())
}

// prefixes for types
function toBase64Prefixed(prefix = "", value) {
    return prefix + bigIntToBase64(value)
}

function fromBase64Prefixed(prefix = "", value) {
    return base64ToBigInt(value.slice(prefix.length))
}

const base64 = (value) => toBase64Prefixed(b64, value)
const base64URL = (value) => toBase64Prefixed(b64url, value).replaceAll("+", "-").replaceAll("/", "_")
const base64raw = (value) => toBase64Prefixed("", value)

const fromBase64 = (value) => fromBase64Prefixed(b64, value)
const fromBase64URL = (value) => fromBase64Prefixed(b64url, value.replaceAll("-", "+").replaceAll("_", "/"))
const fromBase64Raw = (value) => fromBase64Prefixed("", value)

// read/write json parser
function isBigint(code, key, value) {
    return typeof value === "bigint" ? code(value) : value
}

function isString(code, key, value) {
    return typeof value === "string" ? code(value) : value
}

export const stringifyBigIntToJsonBase64 = (key, value) => isBigint(base64, key, value)
export const stringifyBigIntToJsonBase64UrlPrefixed = (key, value) => isBigint(base64URL, key, value)
export const stringifyBigIntToJsonBase64Raw = (key, value) => isBigint(base64raw, key, value)

export const parseJsonToBigIntBase64 = (key, value) => isString(fromBase64, key, value)
export const parseJsonToBigIntBase64UrlPrefixed = (key, value) => isString(fromBase64URL, key, value)
export const parseJsonToBigIntBase64Raw = (key, value) => isString(fromBase64Raw, key, value)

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
