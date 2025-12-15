export const greyModes = {
    array: 0,
    packedInt: 1,
    bigInt: 2,
}
export class GreyCaculator {
    constructor(w, n, mode = greyModes.array) {
        this.mode = mode
        this.greyModes = greyModes
        this.w = w
        this.n = n
        this.update()
    }
    update() {
        if (this.mode === greyModes.array) {
            this.bij = this.greyFromArray
            this.inv = this.greyToArray
        } else if (this.mode === greyModes.packedInt) {
            this.bij = this.greyFromPacked
            this.inv = this.greyToPacked
        } else if (this.mode === greyModes.bigInt) {
            this.bij = this.greyFromBigInt
            this.inv = this.greyToBigInt
        }
    }
    //int
    greyFromPacked(int, w = this.w, n = this.n) {
        const nMax = n - 1
        let out = 0
        let mul = 1
        let parity = 0
        for (let i = 0; i < w; i++) {
            const v = int % n
            int = Math.floor(int / n)
            const id = (parity & 1) === 0 ? v : nMax - v
            out += id * mul
            mul *= n
            parity += id
        }
        return out
    }
    greyToPacked(int, w = this.w, n = this.n) {
        const nMax = n - 1
        let out = 0
        let mul = 1
        let parity = 0
        for (let i = 0; i < w; i++) {
            const id = int % n
            int = Math.floor(int / n)
            const v = (parity & 1) === 0 ? id : nMax - id
            out += v * mul
            mul *= n
            parity += id
        }
        return out
    }

    //bigInt... prob not needed due to our size...
    greyFromBigInt(bigInt, w = this.w, n = this.n) {}
    greyToBigInt(bigInt, w = this.w, n = this.n) {}
    // testing methods...
    greyFromArray(arr, w = this.w, n = this.n) {
        const nMax = n - 1
        const out = new Array(w)
        let parity = 0
        for (let i = 0; i < w; i++) {
            const v = arr[i]
            const id = (parity & 1) === 0 ? v : nMax - v
            out[i] = id
            parity += id
        }
        return out
    }
    greyToArray(arr, w = this.w, n = this.n) {
        const nMax = n - 1
        const out = new Array(w)
        let parity = 0
        for (let i = 0; i < w; i++) {
            const id = arr[i]
            const v = (parity & 1) === 0 ? id : nMax - id
            out[i] = v
            parity += id
        }
        return out
    }
}
