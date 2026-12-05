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
    pixelOnlyBijection: {
        name: "pixelOnlyBijection",
        title: "Pixel Only",
        fn: bijection.pixelOnlyBijection,
        update: bijection.updatePixelOnlyBijection,
    },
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
    randomAffineImage: {
        name: "randomAffineImage",
        title: "Random Image",
        fn: bijection.randomAffineImage,
        update: bijection.updateAffineImage,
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
    greyAffine: {
        name: "greyAffine",
        title: "Grey Code Affine",
        fn: bijection.greyAffine,
        update: bijection.updateGreyAffine,
    },
    interleaveReverse: {
        name: "interleaveReverse",
        title: "Interleave Reverse",
        fn: bijection.interleaveReverse,
        update: bijection.setInverleaveState,
    },
    interleaveNoFeild: {
        name: "interleaveNoFeild",
        title: "Tnterleave No Feild",
        fn: bijection.interleaveNoFeild,
        update: bijection.updateInterleaveNoFeild,
    },
    interleave02: {
        name: "interleave02",
        title: "Interleave02",
        fn: bijection.interleave02,
        update: bijection.updateInterleave02,
    },
    interleave003: {
        name: "interleave003",
        title: "Interleave003",
        fn: bijection.interleave003,
        update: bijection.updateInterleave003,
    },
    interleave0306: {
        name: "interleave0306",
        title: "interleave0306",
        fn: bijection.interleave0306,
        update: bijection.updateInterleave0306,
    },
    interleave030405: {
        name: "interleave030405",
        title: "interleave030405",
        fn: bijection.interleave030405,
        update: bijection.updateInterleave030405,
    },
    interleaveDoubleAffine: {
        name: "interleaveDoubleAffine",
        title: "interleaveDoubleAffine",
        fn: bijection.interleaveDoubleAffine,
        update: bijection.setInverleaveState,
    },
    interleave003BTerm: {
        name: "interleave003BTerm",
        title: "interleave003BTerm",
        fn: bijection.interleave003BTerm,
        update: bijection.updateInterleave003BTerm,
    },
}
