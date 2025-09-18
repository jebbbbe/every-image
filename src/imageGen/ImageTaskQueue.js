const verbose = !true
/**
 * Concurrency-limited queue for generating and caching Blob URLs.
 * primary and secondary queue for snappy interaction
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
        this.batchCount = 0
    }

    /**
     * setupdate functions for tasks here
     * @param {function} generateBlob - async funciton to make the blob
     * @param {function} updateUI - update ui state
     */
    setFunctionRefs(generateBlob, updateUI) {
        this.generateBlob = generateBlob
        this.updateUI = updateUI
    }

    /**
     * Enqueue an image-generation task, or return a cached URL.
     * @param {bigint} index big int index
     * @param {number} rowIndex index in UI
     */
    enqueue(index, rowIndex) {
        new Promise((resolve, reject) => {
            const taskInfo = { index, rowIndex, reject, resolve, batchCount: this.batchCount }
            this.queue.unshift(taskInfo)
            this._next()
        })
    }

    /**
     * Move all primary tasks to secondary; when they run, they will NOT call updateUI. Update batchCount
     */
    clearPrimaryQueue() {
        this.batchCount++
        if (this.batchCount === Number.MAX_SAFE_INTEGER) {
            this.batchCount = 0
        }
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return

        const task = this.queue.shift()
        if (!task) {
            verbose && console.log("no more tasks")
            return
        }

        const { index, rowIndex, reject, resolve, batchCount } = task
        if (this.cache.has(index)) {
            this._next()
            return
        }

        this.activeCount++

        verbose && console.log("task: ", index, rowIndex)

        this.generateBlob(index)
            .then((url) => {
                this.cache.put(index, url)
                if (resolve) resolve(url)
                if (batchCount !== this.batchCount) {
                    verbose && console.log("secondary")
                    return
                }
                this.updateUI(url, rowIndex, batchCount, this.batchCount, verbose)
            })
            .catch((err) => {
                if (reject) reject(err)
            })
            .finally(() => {
                this.activeCount--
                this._next()
            })
    }

    /**
     * Remove all queued and in-flight tasks, reset internal state.
     */
    clear() {
        // Reset internal state
        this.queue = []
        this.activeCount = 0
        this.batchCount = 0
        // if (typeof this.cache.clear === "function") {
        //     this.cache.clear()
        // }
    }
}
