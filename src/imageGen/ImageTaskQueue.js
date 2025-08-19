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
        this.queue = []
        this.activeCount = 0
        /** @type {Map<bigint, AbortController>} */
        this.abortControllers = new Map()
        /** @type {Map<bigint, (url: string) => void>} */
        this.resolveMap = new Map()
    }

    /**
     * Enqueue an image-generation task, or return a cached URL.
     * @param {bigint} index
     * @param {(signal: AbortSignal) => Promise<Blob>} generateBlobFn
     * @returns {Promise<string>}
     */
    enqueue(index, generateBlobFn) {
        // Return cached URL if available
        const cached = this.cache.get(index)
        if (cached) return Promise.resolve(cached)

        // If already pending, chain onto existing promise
        // dont we want to cancel existing one and replace...?
        if (this.resolveMap.has(index)) {
            return new Promise((resolve) => {
                const prevResolve = this.resolveMap.get(index)
                this.resolveMap.set(index, (url) => {
                    prevResolve(url)
                    resolve(url)
                })
            })
        }

        // Otherwise enqueue a new task
        const controller = new AbortController()
        this.abortControllers.set(index, controller)

        const promise = new Promise((resolve, reject) => {
            this.resolveMap.set(index, resolve)
            this.queue.push({ index: index, generate: generateBlobFn, controller, reject })
            this._next()
        })

        return promise
    }

    /**
     * Cancel a task and delete any cached URL.
     * @param {bigint} index
     */
    cancel(index) {
        const controller = this.abortControllers.get(index)
        if (controller) {
            controller.abort()
            this.abortControllers.delete(index)
        }
        this.queue = this.queue.filter((task) => task.index !== index)
        if (this.resolveMap.has(index)) {
            const resolve = this.resolveMap.get(index)
            resolve(undefined)
            this.resolveMap.delete(index)
        }
        this.cache.delete(index)
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return
        const task = this.queue.shift()
        if (!task) return

        this.activeCount++
        const { index, generate, controller, reject } = task
        verbose ?? console.log("task", task)
        // console.log(`Starting task ${index}, activeCount is now`, this.activeCount);
        generate(controller.signal)
            .then((url) => {
                // console.log(`Finished task ${index}`, url);
                if (controller.signal.aborted) return
                // if your generator gave us a URL, use it; else create one from the blob
                this.cache.put(index, url)
                const resolve = this.resolveMap.get(index)
                if (resolve) resolve(url)
            })
            .catch((err) => {
                if (controller.signal.aborted || err.name === "AbortError") return
                // console.error('Generation error', err);
                if (reject) reject(err)
            })
            .finally(() => {
                // console.log(`Task ${index} cleaned up`);
                this.activeCount--
                this.abortControllers.delete(index)
                this.resolveMap.delete(index)
                this._next()
            })
    }

    /**
     * Remove all queued and in-flight tasks, reset internal state.
     */
    clear() {
        // Abort all running tasks
        for (const controller of this.abortControllers.values()) {
            controller.abort()
        }
        // Reset internal state
        this.queue = []
        this.activeCount = 0
        this.abortControllers.clear()
        this.resolveMap.clear()
        // Optional: clear cache as well
        if (typeof this.cache.clear === "function") {
            this.cache.clear()
        }
    }
}
