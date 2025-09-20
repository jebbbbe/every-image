const verbose = true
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
        this.activeCount = 0
        this.maxConcurrency = maxConcurrency
        this.cache = cacheManager
        this.batchQueueLength = 2000
        this.batchQueue = Array.from({ length: this.batchQueueLength }, () => [])
        this.batchIndex = this.batchQueueLength - 1
        this.readIndexes = new Array(this.batchQueueLength).fill(0)
        this.writeIndex = undefined
        this.prevBatchIndex = undefined
        this.sendCount = 0
        this.completeCount = 0
        // this.queue = []
        // this.batchCount = 0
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
        const task = { index, rowIndex, batchCount: this.batchIndex }
        this.batchQueue[this.batchIndex][this.writeIndex] = task
        // this.batchQueue[this.batchIndex].push(task)
        // console.log(this.batchIndex, this.writeIndex, [...this.batchQueue[this.batchIndex]])
        this.writeIndex++
        // this.queue.unshift(task)
        this.sendCount++
        this._next()
    }

    /**
     * Move all primary tasks to secondary; when they run, they will NOT call updateUI. Update batchCount
     */
    startNewBatch(length) {
        this.incrementBatchIndex()
        this.prevBatchIndex = this.batchIndex
        this.batchQueue[this.batchIndex] = new Array(length)
        // this.batchQueue[this.batchIndex] = new Array()
        this.writeIndex = 0
    }
    endNewBatch(length) {
        this.batchQueue[this.batchIndex].length = length // remov space for elems found in cache
        this.writeIndex = Infinity // finished writing
    }
    incrementBatchIndex() {
        this.batchIndex++
        if (this.batchIndex === this.batchQueueLength) {
            this.batchIndex = 0
        }
    }
    decrementBatchIndex() {
        this.batchIndex--
        if (this.batchIndex < 0) {
            this.batchIndex = this.batchQueueLength - 1
        }
    }
    incrementReadBatch(batch) {
        // increment readIndex
        this.readIndexes[batch]++

        // get next batch
        if (
            this.writeIndex === Infinity && // current write cycle is done
            this.batchQueue[batch].length === this.readIndexes[batch] // reached the end of current batch
        ) {
            this.batchQueue[batch].length = 0 // remove tasks
            this.readIndexes[batch] = 0 // remove tasks
            if (this.batchIndex === batch) this.decrementBatchIndex()
        }
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return

        // exit condition, no more tasks,
        if (this.batchQueue[this.batchIndex].length === 0) {
            // this.batchIndex = 0 // reset to zero if we looped about, dont think we need or should do this...
            return
        }

        //need to get next batch
        if (this.batchQueue[this.batchIndex].length === this.readIndexes[this.batchIndex]) {
            this.batchQueue[this.batchIndex].length = 0 // remove tasks
            this.decrementBatchIndex()
        }

        //getIndex
        const readIndex = this.readIndexes[this.batchIndex]
        // if need to wait on current batch to load in, stall
        if (readIndex >= this.writeIndex) {
            // still writing (cant be larger than Infinity)
            queueMicrotask(() => this._next())
            return
        }

        const task = this.batchQueue[this.batchIndex][readIndex]

        if (!task) {
            // we dont know array max from start ...
            verbose && console.log("no more tasks", [...this.batchQueue[this.batchIndex]])
            queueMicrotask(() => this._next())
            return
        }

        const { index, rowIndex, batchCount } = task
        // incremnent read here...?
        this.incrementReadBatch(batchCount)

        if (this.cache.has(index)) {
            // this.incrementReadBatch()
            queueMicrotask(() => this._next())
            return
        }

        this.activeCount++

        // verbose && console.log("task: ", index, rowIndex)

        this.generateBlob(index)
            .then((url) => {
                this.cache.put(index, url) // temp uncomment pls
                if (batchCount !== this.prevBatchIndex) {
                    // verbose && console.log("secondary")
                    return
                }
                this.updateUI(url, rowIndex, batchCount, this.prevBatchIndex, verbose)
            })
            .finally(() => {
                this.activeCount--
                this.completeCount++
                this._next()
            })
    }

    log() {
        console.log({
            sent: this.sendCount,
            complete: this.completeCount,
        })
    }
    /**
     * Remove all queued and in-flight tasks, reset internal state.
     */
    clear() {
        // Reset internal state
        this.queue = []
        this.activeCount = 0
        this.batchIndex = 0
        // if (typeof this.cache.clear === "function") {
        //     this.cache.clear()
        // }
    }
}
