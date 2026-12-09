import { SettingsManager } from "./imageGen/SettingsManager.js"
import { SelectedImagesManager } from "./imageGen/SelectedImagesManager.js"
import { ImageGenerator } from "./imageGen/ImageGenerator.js"
import { ScrollCamera } from "./imageGen/ScrollCamera.js"
import { CacheManager } from "./imageGen/CacheManager.js"
import { ImageTaskQueue } from "./imageGen/ImageTaskQueue.js"
import { loadGeneratedJson } from "./utils/assets.js"

const defaultScrollJson = await loadGeneratedJson("defaultScroll.json")

//settingsManager
const constants = new SettingsManager()

// SelectedImagesManager
const selectedImages = new SelectedImagesManager(constants, defaultScrollJson)
await selectedImages.genBigInts() // dont do in node ctx
const camera = new ScrollCamera(constants) // require refs...
const cache = new CacheManager(constants.maxEntries)
const queue = new ImageTaskQueue({
    maxConcurrency: constants.maxConcurrency,
    cacheManager: cache,
})
const imageGenerator = new ImageGenerator(constants)

window.stuff = {
    constants: constants,
    cache: cache,
    queue: queue,
    camera: camera,
    selectedImages: selectedImages,
}

if (constants.isDev) {
    console.log(stuff)
    console.log(constants)
    console.log(cache)
    console.log(queue)
    console.log(camera)
    console.log(selectedImages)
}

export { constants, selectedImages, camera, cache, queue, imageGenerator }

export function initCache() {
    if (constants.usePreloadedCache && constants.rendersInManifest) {
        selectedImages.preloadCacheFromRendered(cache, constants.scrollbarSegmentRangeOffset)
    }
    // cache.putString(0n, "./samples/m.jpg")
    // cache.putString(1n, "https://picsum.photos/128/512")
    // cache.putString(0n, "./rendered/output_1.png")
    // cache.putString(1n, "./rendered/output_2.png")
    // cache.putString(2n, "./rendered/output_3.png")
    // cache.putString(3n, "./rendered/output_4.png")
    // cache.putString(18n, "https://picsum.photos/32/32")
    // cache.putString(19n, "https://picsum.photos/32/32")
    // cache.log()
}
