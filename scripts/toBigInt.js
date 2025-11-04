import { shim } from "./shim.js"
import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from "url"
import sharp from "sharp"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const readPath = path.join(__dirname, "../public/samples")
const assets = {
    mountain: {
        file: "m.jpg",
    },
}


// read a image and generate a big int.
// will have to worry about aspect and resolution of render manifest....
// prob best to make json and load in the background...?
/* 
output in json
save with same file format, bijeciton/format/W+H/Index+offset
{
    "mountain" : "bigIntStuff"
}
*/

main()
async function main() {
    const file = path.join(readPath, assets.mountain.file)
    let buffer = await pathToUintArray(file, 2, 2)
    console.log(buffer.data)
}

async function pathToUintArray(filePath, width, height, fit = "cover") {
    const pipeline = sharp(filePath)
        .resize({ width, height, fit })
        .ensureAlpha() // ensures 4 channels (RGBA)
        // .toColorspace("rgb")
        .raw()
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true })
    const uint = new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
    return {
        data: uint,
        // width: info.width,
        // height: info.height,
        // channels: 4,
        // stride: info.width * 4,
    }
}

function UintToBigInt() {}
