// i think we will need a stack for faster scroll bar interaciton? 
// waiting oon the queue works for smaller scroll interacitons (KBM, MOUSEWHEEL) but for scrollign the queue can easily explode and not load the current image fast enough. 
const verbose = false
/**
 * Concurrency-limited queue for generating and caching Blob URLs.
 */
export default class ImageTaskQueue {
    /**
     * @param {object} options
     * @param {number} options.maxConcurrency
     * @param {CacheManager} options.cacheManager
     */
    constructor({ maxConcurrency = 4, cacheManager }) {
        this.maxConcurrency = maxConcurrency
        this.cache = cacheManager
        this.primaryQueue = []
        this.secondaryQueue = []
        this.activeCount = 0
        /** @type {Map<bigint, (url: string) => void>} */
        this.resolveMap = new Map()
    }

    /**
     * Enqueue an image-generation task, or return a cached URL.
     * @param {bigint} index
     * @param {(signal: AbortSignal) => Promise<Blob>} generateBlobFn
     * @returns {Promise<string>}
     */
    enqueue(index, generateBlobFn, cacheUpdateFn) {
        // Return cached URL if available
        const cached = this.cache.get(index)
        if (cached) return Promise.resolve(cached)

        // If already pending, chain onto existing promise
        if (this.resolveMap.has(index)) {
            return new Promise((resolve) => {
                const prevResolve = this.resolveMap.get(index)
                this.resolveMap.set(index, (url) => {
                    prevResolve(url)
                    resolve(url)
                })
            })
        }

        const promise = new Promise((resolve, reject) => {
            this.resolveMap.set(index, resolve)
            this.primaryQueue.push({ index: index, generate: generateBlobFn, reject })
            this._next()
        })

        return promise
    }

    /**
     * move Primary tasks to secondary queue with cahce update only fn
     */
    clearPrimaryQueue(){

    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return
        const task = this.primaryQueue.shift()
        if (!task) return

        this.activeCount++
        const { index, generate, reject } = task
        verbose ?? console.log("task", task)
        // console.log(`Starting task ${index}, activeCount is now`, this.activeCount);
        generate()
            .then((url) => {
                this.cache.put(index, url)
                const resolve = this.resolveMap.get(index)
                if (resolve) resolve(url)
            })
            .catch((err) => {
                if (reject) reject(err)
            })
            .finally(() => {
                // console.log(`Task ${index} cleaned up`);
                this.activeCount--
                this.resolveMap.delete(index)
                this._next()
            })
    }

    /**
     * Remove all queued and in-flight tasks, reset internal state.
     */
    clear() {
        // Reset internal state
        this.primaryQueue = []
        this.activeCount = 0
        this.resolveMap.clear()
        // Optional: clear cache as well
        if (typeof this.cache.clear === "function") {
            this.cache.clear()
        }
    }
}
