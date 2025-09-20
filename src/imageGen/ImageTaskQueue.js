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
        this.currentBatchIndex = this.batchQueueLength - 1
        this.readIndexes = new Array(this.batchQueueLength).fill(0)
        this.writeIndex = undefined
        this.renderBatchIndex = undefined
        this.sendCount = 0
        this.completeCount = 0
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

    startNewBatch(length) {
        this.incrementBatchIndex()
        this.renderBatchIndex = this.currentBatchIndex
        this.batchQueue[this.currentBatchIndex] = new Array(length)
        this.readIndexes[this.currentBatchIndex] = 0
        this.writeIndex = 0
    }
    /**
     * Enqueue an image-generation task, or return a cached URL.
     * @param {bigint} index big int index
     * @param {number} rowIndex index in UI
     */
    enqueue(index, rowIndex) {
        const task = { index, rowIndex, renderCnt: this.currentBatchIndex }
        this.batchQueue[this.currentBatchIndex][this.writeIndex] = task
        // console.log(this.currentBatchIndex, this.writeIndex, [...this.batchQueue[this.currentBatchIndex]])
        this.writeIndex++
        this.sendCount++
        queueMicrotask(() => this._next())
    }
    endNewBatch(length) {
        this.batchQueue[this.currentBatchIndex].length = length // remov space for elems found in cache
        console.log(this.currentBatchIndex, this.writeIndex, [...this.batchQueue[this.currentBatchIndex]])
        this.writeIndex = Infinity // finished writing
    }

    incrementBatchIndex() {
        this.currentBatchIndex++
        if (this.currentBatchIndex === this.batchQueueLength) {
            this.currentBatchIndex = 0
        }
    }
    decrementBatchIndex() {
        this.currentBatchIndex--
        if (this.currentBatchIndex < 0) {
            this.currentBatchIndex = this.batchQueueLength - 1
        }
    }
    incrementReadBatch(batch = this.currentBatchIndex) {
        // increment readIndex
        this.readIndexes[batch]++

        // get next batch
        if (
            this.writeIndex === Infinity && // current write cycle is done
            this.batchQueue[batch].length === this.readIndexes[batch] // reached the end of current batch
        ) {
            this.batchQueue[batch].length = 0 // remove tasks
            this.readIndexes[batch] = 0 // remove tasks
            if (this.currentBatchIndex === batch) this.decrementBatchIndex()
        }
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return

        // exit condition, no more tasks,
        if (this.batchQueue[this.currentBatchIndex].length === 0) {
            // this.currentBatchIndex = 0 // reset to zero if we looped about, dont think we need or should do this...
            return
        }

        //need to get next batch
        if (this.batchQueue[this.currentBatchIndex].length === this.readIndexes[this.currentBatchIndex]) {
            this.batchQueue[this.currentBatchIndex].length = 0 // remove tasks
            this.decrementBatchIndex()
        }

        //getIndex
        const readIndex = this.readIndexes[this.currentBatchIndex]

        const task = this.batchQueue[this.currentBatchIndex][readIndex]

        if (!task) {
            // we dont know array max from start ...
            verbose && console.log("no more tasks", [...this.batchQueue[this.currentBatchIndex]])
            queueMicrotask(() => this._next())
            return
        }

        const { index, rowIndex, renderCnt } = task
        // incremnent read here...?
        this.incrementReadBatch()

        if (this.cache.has(index)) {
            // this.incrementReadBatch()
            console.log("in chace somehow", rowIndex, this.cache.get(index), renderCnt)
            queueMicrotask(() => this._next())
            return
        }

        this.activeCount++


        this.generateBlob(index)
            .then((url) => {
                console.log("generateBlob", rowIndex, url, renderCnt)
                this.cache.put(index, url)
                if (renderCnt !== this.renderBatchIndex) {
                    return
                }
                this.updateUI(url, rowIndex, renderCnt, this.renderBatchIndex, verbose)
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
        this.currentBatchIndex = 0
        // if (typeof this.cache.clear === "function") {
        //     this.cache.clear()
        // }
    }
}
