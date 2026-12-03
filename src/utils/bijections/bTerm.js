import scrollPegs from "../../static/defaultScroll.json" with { type: "json" }
import { parseJsonToBigIntAuto } from "../transportCodec.js"
// import {inverseInterleave003} from "./colorInterleave"
// update scroll pegs:
// node scripts/cli/imageToBigInt.js && node scripts/cli/imageToScrollPos.js

let b = 0n

// b = 256n*256n*300n

let _a = scrollPegs[24]
b = parseJsonToBigIntAuto(undefined, _a)

export {b}
