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
