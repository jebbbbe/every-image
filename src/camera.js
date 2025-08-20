import { constants } from "./constants"

export class ScrollCamera {
    constructor() {
        this.position = constants.startRow
        this.scrollPercentage = Number(constants.startRow / constants.absoluteMax)
        this.maxOnscreenImages = 4
        try{ // try to disable scroll restoration
            history.scrollRestoration = "manual";
        }catch(e){

        }

    }
    updateScroll(p){
        this.scrollPercentage = p
        this.position = this.percentToBigIntRange()
    }
    updatePosition(bigint){
        this.position = bigint
        this.scrollPercentage = this.bigIntToPercent()

    }
    percentToBigIntRange(p = this.scrollPercentage) {
        return (BigInt(Math.floor(p * 10_000_000_000)) * constants.absoluteMax) / 10_000_000_000n
    }
    bigIntToPercent(numerator = this.position, denominator = constants.absoluteMax, k = constants.absoluteMaxBitLength) {
        const shift = k > 53 ? BigInt(k - 53) : 0n
        const numScaled = Number(numerator >> shift)
        const denScaled = Number(denominator >> shift)
        return numScaled / denScaled
    }
}
