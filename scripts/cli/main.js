//re-renders everything
import { main as imageToBigInt } from "../imageToBigInt.js"
import { main as imageToScrollPos } from "../scroll.js"
import { main as render } from "../render.js"

// update order:
await imageToBigInt({ verbose: true })
// update json of generated images
await imageToScrollPos({ verbose: true })
//  update scroll arrays
await render({ verbose: true, useCustomScrollImages: true })
//  update render out srcs


// probably should have a src of non selected iamges?...
