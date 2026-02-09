export function getStrideFromChannel(size) {
    // size is the number of channels, every channel is 8 bits
    size = Number(size) * 8
    return getStride(size)
}

export function getStride(size) {
    const bitWidth = BigInt(size)
    return {
        bitWidth,
        bitMask: (1n << bitWidth) - 1n,
    }
}

export function getStrideCount(a, b) {
    if (b.bitWidth > a.bitWidth) {
        ;[a, b] = [b, a]
    }
    return a.bitWidth / b.bitWidth
}

export function getPrintWidth(x) {
    return x / 4n
}

export function getCommonStrides(c) {
    const image = {
        bitWidth: BigInt(c.absoluteMaxBitLength),
        bitMask: c.absoluteMax,
    }
    const pixel = getStride(c.formatData.bits)
    const channel = getStride(8) // channels are always 8 bits, only numebr of them changes
    image.count = 1
    pixel.count = getStrideCount(image, pixel) // pixel per image
    channel.count = getStrideCount(pixel, channel) // channel per pixel
    return {
        image,
        pixel,
        channel,
        pixelPerImage: pixel.count,
        channelPerPixel: channel.count,
        channelPerImage: getStrideCount(image, channel),
        imageWidth: BigInt(c.imageWidth),
        imageHeight: BigInt(c.imageHeight),
    }
}
