/* 
this bijections goal is to make seleccted images appear to fade into the backgeround. 
we can do this by:

id -> b(g(id)) = image

wher id is big int position,
g is a grey code over a controled groupsize.
b is a smaller random bijeciton related to the groupsize.

after proof of conveptt, we should be able to implement in with swar.


*/
import { GreyCaculator } from "./greyCaculator.js"

export class customBijection {
    constructor({
        groupSize, // maybe pass an array..?
        groupCount,
        type = "array", // big int as well? // do i need array for testing..?
    }) {
        this.grey = new GreyCaculator()
        this.bij = this.biject
        this.inv = this.invertBijection
    }
    biject(bigInt) {
        return this.randomBij(this.greyBij(bigInt))
    }
    invertBijection(bigInt) {
        return this.invGreyBij(this.InvRandomBij(bigInt))
    }
}



// wireframe
export function randomGrey(
    x = 0n,
    // a = BigInt(2 ** constants.formatData.bits) / 12n - 1n, // Must be odd
    // b = BigInt(2 ** constants.formatData.bits) / 2n, //1n,  // can be any number, starting color is always this
    // n = BigInt(2 ** constants.formatData.bits)
    groupCount = constants.pixelCount,
    groupSize
) {
    // let result = 0n
    // const step = BigInt(constants.formatData.bits)
    // let shiftAmount = BigInt((constants.pixelCount - 1) * Number(step))
    // const mask = (1n << step) - 1n
    // for (let i = 0; i < constants.pixelCount; i++) {
    //     let r = (x >> shiftAmount) & mask
    //     r = (a * r + b) % n
    //     result = (result << step) | r
    //     shiftAmount -= step
    // }
    // console.log("0x" + x.toString(16).padStart(6,"0"))
    // console.log("0x" + result.toString(16).padStart(6,"0"))
    
    let result = 0n
    let remainder = false // ?
    let shiftAmount= BigInt((groupCount - 1) * Number(groupSize))
    const step = groupSize
    const mask = (1n << step) - 1n

    for (let i = 0; i < groupCount; i++) {
        let r = (x >> shiftAmount) & mask
        // perform operations on R
        // r = (a * r + b) % n
        r = grey(r, groupCount, groupSize) // bijection happens inside this
        result = (result << step) | r
        shiftAmount -= step
    }

    if(remainder){
        // we dont have a even division, last set of pixels will be smaller i guess...
        // grey
    }


    return result
}