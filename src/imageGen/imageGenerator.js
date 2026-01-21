export class ImageGenerator {
    constructor(constants) {
        this.constants = constants
    }

    randomBigInt() {
        const domain = 1000
        const stub = BigInt(Math.floor(Math.random() * domain))
        return (this.constants.absoluteMax * stub) / BigInt(domain)
    }

    imageDataToBlobURL(imageDataArray, width = this.constants.imageWidth, height = this.constants.imageHeight) {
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

    bigIntToImageData(hexBigInt = 0n, width = this.constants.imageWidth, height = this.constants.imageHeight) {
        hexBigInt = this.constants.bijectionFunction(hexBigInt)
        return this.constants.decoderFunction(hexBigInt, width, height)
    }
}
