// n = 2**K -1
export function affine(x, { a, b, n }) {
    return (a * x + b) & n
}

export function invertAffine(y, { b, n, invA }) {
    return (invA * ((y - b) & n)) & n
}

export function affineInline(x, a, b, n) {
    return (a * x + b) & n
}

export function invertAffineInline(y, b, n, invA) {
    return (invA * ((y - b) & n)) & n
}

export function modInv({ a, n }) {
    // n = 2**K -1
    // Extended Euclid for BigInt
    // real modulus is n + 1
    const mod = n + 1n

    let t = 0n,
        newT = 1n
    let r = mod,
        // newR = a & n
        newR = ((a & n) + mod) & n

    while (newR !== 0n) {
        const q = r / newR
        ;[t, newT] = [newT, t - q * newT]
        ;[r, newR] = [newR, r - q * newR]
    }

    // For modulus 2^k, a must be odd
    if (r !== 1n) {
        throw new Error("a is not invertible mod 2^k (a must be odd)")
    }

    return t & n
}

// n = 2**K
export function affineMod(x, { a, b, n }) {
    return (a * x + b) % n
}

export function invertAffineMod(y, { b, n, invA }) {
    return (invA * ((y - b + n) % n)) % n
}

export function modInvMod({ a, n }) {
    // Extended Euclid for BigInt
    let t = 0n,
        newT = 1n
    let r = n,
        newR = ((a % n) + n) % n

    while (newR !== 0n) {
        const q = r / newR
        ;[t, newT] = [newT, t - q * newT]
        ;[r, newR] = [newR, r - q * newR]
    }
    // If r != 1, inverse doesn't exist (i.e., gcd(a,n) != 1)
    if (r !== 1n) throw new Error("a is not invertible mod n (need gcd(a,n)=1; for n=2^m, a must be odd)")
    // normalize to [0, n)
    return ((t % n) + n) % n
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
