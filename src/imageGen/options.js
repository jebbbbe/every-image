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
    none: "none",
    reverse: "reverse",
    randomAffine: "randomAffine",
    randomChunkAffine: "randomChunkAffine",
    rotateLeftByPixel: "rotateLeftByPixel",
    rotateRightByPixel: "rotateRightByPixel",
    custom: "custom",
}
