import * as bijection from "../utils/bijections/main.js"

const b8 = {
    bits: 8, // number of bits per chunk
    valueCount: 256, //2^8 = 256^1
}
const b16 = {
    bits: 16, // number of bits per chunk
    valueCount: 65536, //2^16 = 256^2
}
const b24 = {
    bits: 24, // number of bits per chunk
    valueCount: 16777216, // total distinct values = 2^24 = 256^3
}
const b32 = {
    bits: 32, // number of bits per chunk
    valueCount: 4294967296, //2^32 = 256^4
}

export const formatData = {
    r: { name: "r", ...b8 },
    g: { name: "g", ...b8 },
    b: { name: "b", ...b8 },
    rg: { name: "rg", ...b16 },
    gb: { name: "gb", ...b16 },
    rb: { name: "rb", ...b16 },
    rgb: { name: "rgb", ...b24 },
    rgba: { name: "rgba", ...b32 },
}

export const channelFormats = {
    r: "r",
    // g: "g",
    // b: "b",
    // rg: "rg",
    // gb: "gb",
    // rb: "rb",
    rgb: "rgb",
    rgba: "rgba",
}

export const fileTypes = {
    png: "png",
    webp: "webp",
}

export const bijectionOptions = {
    none: {
        name: "none",
        title: "None",
        fn: bijection.none,
        update: bijection.setConstantRef,
    },
    reverse: {
        name: "reverse",
        title: "Reverse",
        fn: bijection.reverse,
        update: bijection.setConstantRef,
    },
    randomAffine: {
        name: "randomAffine",
        title: "Random Image",
        fn: bijection.randomAffineImage,
        update: bijection.setConstantRef,
    },
    randomChunkAffine: {
        name: "randomChunkAffine",
        title: "Random Pixels",
        fn: bijection.randomChunkAffine,
        update: bijection.setConstantRef,
    },
    rotateLeftByPixel: {
        name: "rotateLeftByPixel",
        title: "Shift Left",
        fn: bijection.rotateLeftByPixel,
        update: bijection.setConstantRef,
    },
    rotateRightByPixel: {
        name: "rotateRightByPixel",
        title: "Shift Right",
        fn: bijection.rotateRightByPixel,
        update: bijection.setConstantRef,
    },
    custom: {
        name: "custom",
        title: "Custom",
        fn: bijection.customBijection,
        update: bijection.updateParams,
    },
}
