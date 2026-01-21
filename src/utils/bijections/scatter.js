let constants
export function setConstantRef(c) {
    constants = c
}

// Bit-plane transpose bijection:
// input:  BigInt x holding m pixels, 24 bits each, little-endian pixels
// output: BigInt y where bit-plane b is laid out across all pixels before next plane
export function scatterCarries(x, m = constants.pixelCount) {
    // x = BigInt(x)
    m = BigInt(m)

    let y = 0n

    for (let b = 0n; b < 24n; b++) {
        for (let j = 0n; j < m; j++) {
            // read bit b of pixel j from x
            const srcBitPos = 24n * j + b
            const bit = (x >> srcBitPos) & 1n

            // write it into y at position (b * m + j)
            const dstBitPos = b * m + j
            y |= bit << dstBitPos
        }
    }

    return y
}

// Inverse bijection (undo the transpose)
export function unscatterCarries(y, m = constants.pixelCount) {
    // y = BigInt(y)
    m = BigInt(m)

    let x = 0n

    for (let b = 0n; b < 24n; b++) {
        for (let j = 0n; j < m; j++) {
            const srcBitPos = b * m + j
            const bit = (y >> srcBitPos) & 1n

            const dstBitPos = 24n * j + b
            x |= bit << dstBitPos
        }
    }

    return x
}
