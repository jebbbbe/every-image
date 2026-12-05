//re-renders everything
import { main as imageToBigInt } from "../renderBuild/imageToBigInt.js"
import { main as imageToScrollPos } from "../renderBuild/imageToScrollPos.js"
import { main as render } from "../renderBuild/render.js"

// update order:
// update json of generated images
await imageToBigInt({ verbose: true, renderPreVis: false })
//  update scroll arrays
await imageToScrollPos({ verbose: true })
//  update render out srcs
await render({ verbose: true, useCustomScrollImages: true })

// probably should have a src of non selected iamges?...
