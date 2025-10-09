import { constants } from "../constants.js"
import { AverageLogger } from "./logger.js"

const logger = new AverageLogger()

export function randomBigInt() {
    const domain = 1000
    const stub = BigInt(Math.floor(Math.random() * domain))
    return (constants.absoluteMax * stub) / BigInt(domain)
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

export function bigIntToImageData(
    hexBigInt = 0n,
    _constants = constants
    // width = constants.imageWidth,
    // height = constants.imageHeight
) {
    // const tok = performance.now()

    hexBigInt = constants.bijectionFunction(hexBigInt)
    return constants.decoderFunction(hexBigInt, constants.imageWidth, constants.imageHeight)

    // const tik = performance.now()
    // logger.addSample(tik-tok)
    // logger.log()
}
