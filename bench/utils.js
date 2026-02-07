// [0, 2^32)
const MAX_ARRAY_LENGTH = 2 ** 32

/*
bool seen arra for values // x: BigInt in [0, 2^37)
*/
export class PackedSet {
    constructor(length) {
        let words = Math.ceil(Number(length) / 32)
        if (words > MAX_ARRAY_LENGTH) {
            console.error("cant allocate enough for this length")
            words = MAX_ARRAY_LENGTH
        }
        this.packedBoolArray = new Uint32Array(words)
    }
    add(x) {
        // x: BigInt in [0, 2^37)
        const w = Number(x >> 5n) // word index (0..2^32-1)
        if (w >= this.packedBoolArray.length) {
            console.error("index out of range")
            return false
        }
        const m = 1 << Number(x & 31n) // bit mask (1<<0..31)
        const prev = this.packedBoolArray[w]
        if (prev & m) {
            return false
        } else {
            this.packedBoolArray[w] = prev | m
            return true
        }
    }
    has(x) {
        const w = Number(x >> 5n)
        if (w >= this.packedBoolArray.length) {
            console.error("index out of range")
            return false
        }
        const bit = Number(x & 31n)
        return ((this.packedBoolArray[w] >>> bit) & 1) !== 0
    }
    destroy() {
        this.packedBoolArray = null
    }
}

export function randomBigInt(N) {
    if (N <= 0n) throw new RangeError("N must be > 0n")
    // bits needed
    let bits = 0n
    for (let t = N - 1n; t > 0n; t >>= 1n) bits++
    const CHUNK = 53n
    const chunks = Number((bits + CHUNK - 1n) / CHUNK)
    const mask = (1n << bits) - 1n
    while (true) {
        let x = 0n
        for (let i = 0; i < chunks; i++) {
            x = (x << CHUNK) | BigInt(Math.floor(Math.random() * 2 ** 53))
        }
        x &= mask
        if (x < N) return x
    }
}

export const benchPresets = {
    high: { time: 1000, warmup: true, warmupTime: 100, iterations: 100 },
    medium: { time: 300, warmup: true, warmupTime: 60, iterations: 50 },
    low: { time: 30, warmup: false, warmupTime: 30, iterations: 25 }, //iterations: 1
}
