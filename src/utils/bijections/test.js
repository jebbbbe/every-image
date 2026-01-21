import { customBijection } from "./imageFade.js"
import { GreyCaculator, greyModes } from "./greyCaculator.js"
import { logAlignedArray } from "./logAlignedArray.js"

// testGreyArray()
testPackInt()

function testPackInt() {
    const w = 4
    const n = 4
    const total = n ** w
    // const mode = greyModes.packedInt
    const mode = greyModes.array
    const calc = new GreyCaculator(w, n, mode)
    const fn = {
        bij: calc.bij.bind(calc),
        inv: calc.inv.bind(calc),
    }

    for (let i = 0; i < total; i++) {
        let curr = i
        let bijed = fn.bij(curr)
        let inved = fn.inv(bijed)
        // console.log(curr, bijed, inved)
        let currResult = packedToArr(curr, w, n)
        let bijResult = packedToArr(bijed, w, n)
        let invResult = packedToArr(inved, w, n)

        currResult = logAlignedArray({
            array: currResult,
            max: n,
            radix: 10,
            log: false,
        })

        bijResult = logAlignedArray({
            array: bijResult,
            max: n,
            radix: 10,
            log: false,
        })

        invResult = logAlignedArray({
            array: invResult,
            max: n,
            radix: 10,
            log: false,
        })

        console.log(currResult + " " + bijResult + " " + invResult)
        // console.log(packedToArr(curr, w, n), packedToArr(bijed, w, n), packedToArr(inved, w, n))
    }
    return

    const results = {
        total,
        invFail: [],
        identical: [],
        seen: new Set(),
        duplicates: 0,
    }
    for (let i = 0; i < total; i++) {
        let curr = i
        let bijed = fn.bij(curr)
        let inved = fn.inv(bijed)

        if (curr === inved) {
            // console.log(bijed)
            console.log(i, packedToArr(curr, w, n), packedToArr(bijed, w, n))
            // console.log(curr, bijed)
        } else {
            results.invFail.push(i)
            console.log(curr, bijed, inved)
        }
        if (curr === bijed) {
            results.identical.push(i)
        }
        const hash = bijed
        if (results.seen.has(hash)) {
            results.duplicates++
        } else {
            results.seen.add(hash)
        }
        // curr = incArr([...curr], w, n)
    }
    delete results.seen // too verbose
    results.invFail = results.invFail.length
    results.identical = results.identical.length
    console.log("")
    console.log(results)
    console.log(results)
}

function testGreyArray() {
    const w = 3
    const n = 3
    const total = n ** w
    const arr = new Array(w).fill(0) // starting pos
    const calc = new GreyCaculator(w, n, greyModes.array)
    const fn = {
        bij: calc.bij.bind(calc),
        inv: calc.inv.bind(calc),
    }
    // test addition
    // console.log({ total })
    // console.log(arr)
    // for (let i = 1; i < total; i++) {
    //     console.log(incArr(arr, w, n))
    // }
    // return

    // test 1 array
    // arr.splice(0, w, ...[0, 3, 0, 3])
    // let arr1 = fn.bij(arr)
    // let inv1 = fn.bij(arr1)
    // console.log(arr, arr1, inv1)

    // test all steps
    const results = {
        total,
        invFail: [],
        identical: [],
        seen: new Set(),
        duplicates: 0,
    }
    let curr = [...arr]
    for (let i = 0; i < total; i++) {
        const bijed = fn.bij(curr)
        const inved = fn.inv(bijed)

        if (arrEqual(curr, inved)) {
            // console.log(bijed)
            console.log(curr, bijed)
        } else {
            results.invFail.push(i)
            console.log(curr, bijed, inved)
        }
        if (arrEqual(curr, bijed)) {
            results.identical.push(i)
        }
        const hash = arr2Str(bijed)
        if (results.seen.has(hash)) {
            results.duplicates++
        } else {
            results.seen.add(hash)
        }
        curr = incArr([...curr], w, n)
    }
    delete results.seen // too verbose
    results.invFail = results.invFail.length
    results.identical = results.identical.length
    console.log("")
    console.log(results)
}

function incArr(arr, w, n) {
    for (let i = w - 1; i >= 0; i--) {
        arr[i]++
        if (arr[i] > n - 1) {
            arr[i] = 0
        } else {
            break
        }
    }
    return arr
}
function arrEqual(a, b) {
    if (a.length !== b.length) {
        return false
    }
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false
        }
    }
    return true
}
function arr2Str(arr) {
    let str = arr[0].toString()
    for (let i = 1; i < arr.length; i++) {
        str += `-${arr[i]}`
    }
    return str
}
function packedToArr(int, w, n) {
    const arr = []
    for (let i = 0; i < w; i++) {
        arr.unshift(int % n)
        int = Math.floor(int / n)
    }
    return arr
}
