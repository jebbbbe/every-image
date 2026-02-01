export * from "./core.js"
export * from "./customBijection.js"
export * from "./affineImage.js"
import * as core from "./core.js"
import * as custom from "./customBijection.js"
import * as affineImage from "./affineImage.js"


// export const bijectionManifest = []

// only used in node ctx
export const inverseMap = new Map([
    ["none", core.none], // reversable by default
    ["reverse", core.reverse], // reversable by default
    // ["rotateLeft", core.rotateRight],
    // ["rotateRight", core.rotateLeft],
    ["rotateLeftByPixel", core.rotateRightByPixel],
    ["rotateRightByPixel", core.rotateLeftByPixel],
    ["affineImage", affineImage.invertAffineImage],
    ["custom", custom.customInversion],
])