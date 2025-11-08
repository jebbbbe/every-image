//re-renders everything
import { main as render } from "../render.js"
import { main as imageToBigInt } from "../imageToBigInt.js"

await render()
await imageToBigInt()
