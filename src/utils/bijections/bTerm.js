import { loadGeneratedJson } from "../assets.js"
import { parseJsonToBigIntAuto } from "../transportCodec.js"

// Inverse-pixel-transformed street.jpg offset, independent of scroll pegs.
/* Regenerate with: 
node scripts/cli/imageToStrings.js &&
node scripts/cli/imageToBigInt.js && 
node scripts/cli/imageToScrollPos.js
*/

const imageValue = await loadGeneratedJson("strings/pixelOnlyBijection_rgb_100_100.json")
const b = parseJsonToBigIntAuto(undefined, imageValue)

export { b }
