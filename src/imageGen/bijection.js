// biject.js
import { bijections, constants } from "../constants.js"

/**
 * Currently selected bijection function.
 * @type {(x: bigint) => bigint}
 */
export let bijection = none

setBijection()

/**
 * Sets the active bijection function.
 *
 * @param {string} [fn=constants.bijectionFunction] - The name of the bijection function to set.
 * Must be one of the values in {@link bijections}.
 */
export function setBijection(fn = constants.bijectionFunction) {
    switch (fn) {
        case bijections.none:
            bijection = none
            break
        case bijections.reverse:
            bijection = reverse
            break
        default:
            bijection = none
            console.warn("invalid bijection", fn)
    }
}

/**
 * Identity bijection — returns the input unchanged.
 *
 * @param {bigint} x - Input value.
 * @returns {bigint} The same value `x`.
 */
export function none(x) {
    return x
}

/**
 * Reverse bijection — flips values relative to {@link constants.absoluteMax}.
 *
 * @param {bigint} x - Input value.
 * @returns {bigint} The reversed value.
 */
export function reverse(x) {
    return constants.absoluteMax - x
}
