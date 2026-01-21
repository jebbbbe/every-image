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
    const bufferLength = pixelCount * 4
    const pixelData = new Uint8ClampedArray(bufferLength)
    const step = 8n // 1 byte per pixel
    let shiftAmount = 0n //BigInt((pixelCount - 1) * Number(step))
    for (let i = 0; i < bufferLength; i += 4) {
        let r = Number((hexBigInt >> shiftAmount) & Big0xff)
        pixelData[i + 0] = r
        pixelData[i + 1] = r
        pixelData[i + 2] = r
        pixelData[i + 3] = A
        shiftAmount += step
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
    const bufferLength = pixelCount * 4
    const pixelData = new Uint8ClampedArray(bufferLength)
    const step = 24n
    let shiftAmount = 0n
    for (let i = 0; i < bufferLength; i += 4) {
        let pixelValue = Number((hexBigInt >> shiftAmount) & Big0xffffff) // Extract 24-bit RGB
        // Store RGBA values
        pixelData[i + 0] = (pixelValue >> n16) & n0xff
        pixelData[i + 1] = (pixelValue >> n8) & n0xff
        pixelData[i + 2] = pixelValue & n0xff
        pixelData[i + 3] = A
        shiftAmount += step
    }
    return pixelData
}
export function rgbaToImageData(hexBigInt, width, height) {
    const pixelCount = width * height
    const bufferLength = pixelCount * 4
    const pixelData = new Uint8ClampedArray(bufferLength)
    const step = 32n
    let shiftAmount = BigInt((pixelCount - 1) * Number(step))
    for (let i = 0; i < bufferLength; i += 4) {
        let pixelValue = Number((hexBigInt >> shiftAmount) & Big0xffffffff)
        pixelData[i + 0] = (pixelValue >> n24) & n0xff
        pixelData[i + 1] = (pixelValue >> n16) & n0xff
        pixelData[i + 2] = (pixelValue >> n8) & n0xff
        pixelData[i + 3] = pixelValue & n0xff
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

export function imageDataToR(imageBuffer) {
    const pixelCount = imageBuffer.length
    const step = 8n
    let bInt = 0n
    let shiftAmount = 0n
    for (let i = 0; i < pixelCount; i += 4) {
        const pixelValue = BigInt(imageBuffer[i + 0])
        bInt |= pixelValue << shiftAmount
        shiftAmount += step
    }
    return bInt
}

// export function imageDataToG(hexBigInt, width, height) {}

// export function imageDataToB(hexBigInt, width, height) {}

// export function imageDataToRG(hexBigInt, width, height) {}

// export function imageDataToGB(hexBigInt, width, height) {}

// export function imageDataToRB(hexBigInt, width, height) {}

export function imageDataToRGB(imageBuffer) {
    const pixelCount = imageBuffer.length
    const step = 24n
    let bInt = 0n
    let shiftAmount = 0n
    for (let i = 0; i < pixelCount; i += 4) {
        const r = imageBuffer[i + 0] << n16
        const g = imageBuffer[i + 1] << n8
        const b = imageBuffer[i + 2]
        let pixelValue = BigInt(r | g | b)
        bInt |= pixelValue << shiftAmount
        shiftAmount += step
    }
    return bInt
}

export function imageDataToRGBA(imageBuffer) {
    const pixelCount = imageBuffer.length
    const step = 32n
    let bInt = 0n
    let shiftAmount = 0n
    for (let i = 0; i < pixelCount; i += 4) {
        const r = imageBuffer[i + 0] << n24
        const g = imageBuffer[i + 1] << n16
        const b = imageBuffer[i + 2] << n8
        const a = imageBuffer[i + 3]
        let pixelValue = BigInt(r | g | b | a)
        bInt |= pixelValue << shiftAmount
        shiftAmount += step
    }
    return bInt
}
