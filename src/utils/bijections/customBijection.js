// grey code shuffle
// export  { updateParams, customBijection, customInversion } from "./bijectionBuilder.js"

// scatter
// prettier-ignore
// export {
//   setConstantRef as updateParams,
//   scatterCarries as customBijection,
//   unscatterCarries as customInversion,
// } from "./scatter.js";

// interleave
// prettier-ignore
export {
  setInverleaveState as updateParams,
  interleave as customBijection,
  inverseInterleave as customInversion,
} from "./colorInterleave.js";
