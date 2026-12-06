import { main as previs } from "../previs/formatResizedForVis.js"

const displayWidth = 512 //512 // default upscale value
const renderPerSample = 1 // 10 due to miros default grid wrap
const extraTargets = {
    renderManifest: [
        // //1:1
        // { w: 3, h: 3 },
        // { w: 4, h: 4 },
        // { w: 15, h: 15 },
        // { w: 16, h: 16 },
        // { w: 31, h: 31 },
        // { w: 32, h: 32 },
        // { w: 63, h: 63 },
        // { w: 64, h: 64 },
        { w: 100, h: 100 },
        // { w: 127, h: 127 },
        // { w: 128, h: 128 },
        // { w: 255, h: 255 },
        // { w: 256, h: 256 },
        // { w: 511, h: 511 },
        // { w: 512, h: 512 },
        // { w: 1023, h: 1023 },
        // { w: 1024, h: 1024 },
        /*
        // //2:1
        { w: 32, h: 16 },
        // //16:9
        { w: 32, h: 18 },
        // //3:4
        { w: 32, h: 24 },
        // // 4:3
        { w: 24, h: 32 },
        // //9:16
        { w: 18, h: 32 },
        // //1:2
        { w: 16, h: 32 },
         */
    ],
    renderFormats: ["rgb"], // ["r", "rgb"]
    renderBijecitons: [
        // "none",
        // "reverse",
        // "randomAffineImage",
        // "greyAffine",
        // "interleaveReverse",
        // "interleaveNoFeild",
        // "interleave02",
        // "interleave003",
        // "interleave0306",
        // "interleave030405",
        // "interleaveDoubleAffine",
        "interleave003BTerm",
    ], // ["interleave"],
}
const maxImages = 50

await previs({ extraTargets, displayWidth, renderPerSample, imgCnt: maxImages, verbose: true, oneLine: true })
