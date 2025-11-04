const R = 0
const G = 0
const B = 0
const A = 255
const Big0xffffffff = BigInt(0xffffffffn)
const Big0xffffff = BigInt(0xffffff)
const Big0xff = BigInt(0xff)
const Big24 = BigInt(24)
const Big16 = BigInt(16)
const Big8 = BigInt(8)
const n0xff = 0xff
const n24 = 24
const n16 = 16
const n8 = 8

export function rToImageData(hexBigInt, width, height) {
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4) // RGBA output
    const step = 8n // 1 byte per pixel
    let shiftAmount = BigInt((pixelCount - 1) * Number(step))
    for (let i = 0; i < pixelCount; i++) {
        let r = Number((hexBigInt >> shiftAmount) & Big0xff)
        let j = i * 4
        pixelData[j + 0] = r
        pixelData[j + 1] = r
        pixelData[j + 2] = r
        pixelData[j + 3] = A
        shiftAmount -= step
    }
    return pixelData
}

// export function gToImageData(hexBigInt, width, height) {}

// export function bToImageData(hexBigInt, width, height) {}

// export function rgToImageData(hexBigInt, width, height) {}

// export function gbToImageData(hexBigInt, width, height) {}

// export function rbToImageData(hexBigInt, width, height) {}

export function rgbToImageData(hexBigInt, width, height) {
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4) // RGBA format
    const step = 24n
    let shiftAmount = BigInt(pixelCount - 1 - 0) * step // Each pixel is 3 bytes (24 bits)
    for (let i = 0; i < pixelCount; i++) {
        let pixelValue = Number((hexBigInt >> shiftAmount) & Big0xffffff) // Extract 24-bit RGB
        // Store RGBA values
        let j = i * 4
        pixelData[j + 0] = (pixelValue >> n16) & n0xff
        pixelData[j + 1] = (pixelValue >> n8) & n0xff
        pixelData[j + 2] = pixelValue & n0xff
        pixelData[j + 3] = A
        shiftAmount -= step
    }
    return pixelData
}
export function rgbaToImageData(hexBigInt, width, height) {
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4)
    const step = 32n
    let shiftAmount = BigInt((pixelCount - 1) * Number(step))
    for (let i = 0; i < pixelCount; i++) {
        let pixelValue = Number((hexBigInt >> shiftAmount) & Big0xffffffff)
        let j = i * 4
        pixelData[j + 0] = (pixelValue >> n24) & n0xff
        pixelData[j + 1] = (pixelValue >> n16) & n0xff
        pixelData[j + 2] = (pixelValue >> n8) & n0xff
        pixelData[j + 3] = pixelValue & n0xff
        shiftAmount -= step
    }
    return pixelData
}
export function randomImageData(width, height) {
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4) // RGBA format
    for (let i = 0; i < pixelCount; i++) {
        let j = i * 4
        pixelData[j + 0] = Math.floor(Math.random() * 255)
        pixelData[j + 1] = Math.floor(Math.random() * 255)
        pixelData[j + 2] = Math.floor(Math.random() * 255)
        pixelData[j + 3] = 255 // Full opacity
    }
    return pixelData
}


// ENCODER

// export function imageDataToR(hexBigInt, width, height) {}

// export function imageDataToG(hexBigInt, width, height) {}

// export function imageDataToB(hexBigInt, width, height) {}

// export function imageDataToRG(hexBigInt, width, height) {}

// export function imageDataToGB(hexBigInt, width, height) {}

// export function imageDataToRB(hexBigInt, width, height) {}

export function imageDataToRGB(hexBigInt, width, height) {}


export function imageDataToRGBA(imageBuffer) {
    const pixelCount = imageBuffer.length / 4 // RGBA format
    const step = 32n
    let shiftAmount = step //BigInt((pixelCount - 1) * Number(step))
    let bInt = 0n
    for (let i = 0; i < pixelCount; i++) {
        const j = i * 4
        const r = imageBuffer[j + 0] << n24
        const g = imageBuffer[j + 1] << n16
        const b = imageBuffer[j + 2] << n8
        const a = imageBuffer[j + 3]
        let pixelValue = r + g + b + a
        bInt = (bInt << (shiftAmount)) + pixelValue
    }
    return bInt
}

