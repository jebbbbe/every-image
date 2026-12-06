import { uploadBuild, deleteBuild } from "../cdn/cdn.js"

//remove old rendered contenet
// await deleteBuild()

// upload rendered content to CDN
await uploadBuild()
