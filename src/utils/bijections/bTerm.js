// import imageValue from "../../generated/strings/pixelOnlyBijection_rgb_64_64.json" with { type: "json" }
// import imageValue from "../../generated/strings/pixelOnlyBijection_rgb_100_100.json" with { type: "json" }
import imageValue from "../../generated/strings/pixelOnlyBijection_rgb_128_128.json" with { type: "json" }
import { parseJsonToBigIntAuto } from "../transportCodec.js"

// Inverse-pixel-transformed street.jpg offset, independent of scroll pegs.
/* Regenerate with: 
node scripts/cli/imageToStrings.js &&
node scripts/cli/imageToBigInt.js && 
node scripts/cli/imageToScrollPos.js
*/

const b = parseJsonToBigIntAuto(undefined, imageValue)

export { b }
