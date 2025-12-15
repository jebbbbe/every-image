export const greyModes = {
    array: 0,
    packedInt: 1,
    packedBij: 2,
    bigInt: 3,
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
        } else if (this.mode === greyModes.packedBij) {
            this.bij = this.greyFromPackedBijection
            this.inv = this.greyToPackedBijection
        }
    }
    //bij channel
    greyFromPackedBijection(int, w = this.w, n = this.n, bij = reverse) {
        const nMax = n - 1
        let out = 0
        let mul = 1
        let parity = 0
        for (let i = 0; i < w; i++) {
            const v = int % n
            int = Math.floor(int / n)
            const id = (parity & 1) === 0 ? v : nMax - v
            out += bij(id, n) * mul
            mul *= n
            parity += id
        }
        return out
    }
    greyToPackedBijection(int, w = this.w, n = this.n, inv = reverse) {
        const nMax = n - 1
        let out = 0
        let mul = 1
        let parity = 0
        for (let i = 0; i < w; i++) {
            const id = int % n
            int = Math.floor(int / n)
            let v = (parity & 1) === 0 ? id : nMax - id
            out += inv(v, n) * mul
            mul *= n
            parity += id
        }
        return out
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

/*
n  2**x -1
a  slope  must be even...?
b y int 
*/
function randomAffine(x, a, b, n) {
    return (a * x + b) % n
}
function InvertRandomAffine(x, a, b, n) {
    return (a * x + b) % n
    y = (a * x + b) % n
}
function reverse(x, n) {
    return n - 1 - x
}
