import { constants } from "../constants.js"
import { AverageLogger } from "./logger.js"
import { bijection } from "./bijection.js"

export function randomBigInt() {
    const domain = 1000
    const stub = BigInt(Math.floor(Math.random() * domain))
    return (constants.absoluteMax * stub) / BigInt(domain)
}

const logger = new AverageLogger()
// constants
const Big0xffffff = BigInt(0xffffff)
const Big0xff = BigInt(0xff)
const Big16 = BigInt(16)
const Big8 = BigInt(8)

export function bigIntToImageData(hexBigInt = 0n, width = constants.imageWidth, height = constants.imageHeight) {
    hexBigInt = bijection(hexBigInt)

    // const tok = performance.now()
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4) // RGBA format
    const step = 24n
    let shiftAmount =  BigInt(pixelCount - 1 - 0) * step  // Each pixel is 3 bytes (24 bits)
    for (let i = 0; i < pixelCount; i++) {
        let pixelValue = (hexBigInt >> shiftAmount) & Big0xffffff // Extract 24-bit RGB

        // Extract individual color channels
        let r = Number((pixelValue >> Big16) & Big0xff) // Red
        let g = Number((pixelValue >> Big8) & Big0xff) // Green
        let b = Number(pixelValue & Big0xff) // Blue

        // Store RGBA values
        let j = i * 4
        pixelData[j] = r
        pixelData[j + 1] = g
        pixelData[j + 2] = b
        pixelData[j + 3] = 255 // Full opacity
        shiftAmount -= step
    }
    // const tik = performance.now()
    // logger.addSample(tik-tok)
    // logger.log()
    return pixelData
}

export function randomImageData(width = constants.imageWidth, height = constants.imageHeight) {
    const pixelCount = width * height
    const pixelData = new Uint8ClampedArray(pixelCount * 4) // RGBA format

    for (let i = 0; i < pixelCount; i++) {
        let r = Math.floor(Math.random() * 255)
        let g = Math.floor(Math.random() * 255)
        let b = Math.floor(Math.random() * 255)

        let j = i * 4
        pixelData[j + 0] = r
        pixelData[j + 1] = g
        pixelData[j + 2] = b
        pixelData[j + 3] = 255 // Full opacity
    }

    return pixelData
}

export function imageDataToBlobURL(imageDataArray, width = constants.imageWidth, height = constants.imageHeight) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")

        // Create ImageData object and put it on canvas
        const imageData = new ImageData(imageDataArray, width, height)
        ctx.putImageData(imageData, 0, 0)

        // Convert canvas to Blob and create URL
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(URL.createObjectURL(blob))
            } else {
                reject(new Error("Failed to create Blob URL"))
            }
        }, "image/png")
    })
}
