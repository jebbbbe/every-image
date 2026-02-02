/*
A modified affine permutation that operates on an array a rather than a single value.
We iterate through a, adding its elements to x in sequence and looping back to the start when we reach the end.
In our use case, this allows us to add successive addends to the output, controling how one image appears relative to the next.

all elements of a are unique
0 < a[i] < n

n = 2**K
8<=K<=60000

p = a.length
0 ≤ k < p

there is an issue of prefix collision that can make the function not invertable. 
depending on a, we might eventually reach teh same number multiple times... 


// https://www.desmos.com/calculator/3m0puvcfie

// def of mod inv funciton
invFn is modular inv of fn
function affinefn(x, { fn, b, n }) {
    return (fn(x) + b) % n
}

function invertAffinefn(y, { invFn, b, n }) {
    return invFn((y - b + n) % n)
}

*/
export function affineArray(x, { a = [1, 2, 3, 4], b, n }) {
    const pint = a.length
    const p = BigInt(pint)
    const q = x / p // floor division, always works with our range and type
    const k = Number(x % p)
    const counts = Array.from({ length: pint }, (_, i) => q + BigInt(i < k))
    let aComputed = dot(a, counts)
    return (aComputed + b) % n
}

function dot(a, b) {
    const n = a.length
    let sum = 0n
    for (let i = 0; i < n; i++) {
        sum += a[i] * b[i]
    }
    return sum
}

export function invertAffineArray(y, { a, invA, b, n }) {
    return invA((y - b + n) % n)
}

// modular inverse modulo 2^m (n must be power of 2, a must be odd)
function modInvPow2(a, n) {
    let inv = 1n // correct mod 2
    let mod = 2n

    while (mod < n) {
        const t = (a * inv) % mod
        inv = (inv * (2n - t)) % mod
        mod <<= 1n
    }
    return inv % n
}

// returns InvA(y): inverse of x -> dot(a,counts) mod n (i.e. affineArray without +b)
export function modInvArray({ a, n }) {
    const pint = a.length
    const p = BigInt(pint)

    // S = sum(a[i]) (full BigInt sum; we'll also use Sn = S % n)
    let S = 0n
    for (let i = 0; i < pint; i++) S += a[i]

    if ((S & 1n) === 0n) {
        throw new Error("modInvArray: sum(a) must be odd to be invertible mod 2^K")
    }

    const Sn = S % n
    const invS = modInvPow2(Sn, n)

    // prefixN[k] = (sum_{i<k} a[i]) % n for k=0..pint
    const prefixN = new Array(pint + 1)
    prefixN[0] = 0n
    for (let k = 1; k <= pint; k++) {
        prefixN[k] = (prefixN[k - 1] + a[k - 1]) % n
    }

    // Optional fast k lookup using y % S:
    // because y ≡ q*S + prefix[k] (mod n) => y % S == prefix[k] % S (since q*S % S = 0)
    // This is valid as a *discriminator* only if prefix residues mod S are unique.
    const prefixModS = new Array(pint)
    const kByResidue = new Map() // key: BigInt residue (prefix[k] % S), value: k (Number)

    let accS = 0n // prefix modulo S
    for (let k = 0; k < pint; k++) {
        // prefix[k] residue
        prefixModS[k] = accS
        if (kByResidue.has(accS)) {
            // Not necessarily fatal for invertibility, but it breaks O(1) k lookup.
            // We'll still allow fallback scan; keep the map in a "disabled" state.
            // Easiest: clear and stop using it.
            kByResidue.clear()
            break
        }
        kByResidue.set(accS, k)
        accS = (accS + a[k]) % S
    }

    function checkCandidate(y, q, k) {
        // Verify y == (q*Sn + prefixN[k]) % n
        const lhs = (q * Sn + prefixN[k]) % n
        return lhs === y
    }

    return function InvA(y) {
        // y is already reduced mod n by your caller, but keep it safe/cheap
        y %= n

        // Try O(1) k lookup via residue mod S if the map is usable
        if (kByResidue.size) {
            const r = y % S
            const k = kByResidue.get(r)
            if (k !== undefined) {
                const t = (y - prefixN[k] + n) % n
                const q = (t * invS) % n
                const x = q * p + BigInt(k)

                // If you require x to live in [0, n), enforce it:
                if (x < n && checkCandidate(y, q, k)) return x
                // else fall through to scan (handles collisions / range issues)
            }
        }

        // Fallback: scan all k (still O(p) but guaranteed to find if invertible in-domain)
        for (let k = 0; k < pint; k++) {
            const t = (y - prefixN[k] + n) % n
            const q = (t * invS) % n
            const x = q * p + BigInt(k)

            if (x >= n) continue // if your domain is [0, n)
            if (checkCandidate(y, q, k)) return x
        }

        throw new Error("modInvArray: not invertible for this y (prefix collision or out-of-domain)")
    }
}
