const verbose = false
/**
 * Concurrency-limited queue for generating and caching Blob URLs.
 * primary and secondary queue for snappy interaction
 */
export class ImageTaskQueue {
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
    setFunctionRefs(generateBlob, updateUI, updateError = () => { }) {
        this.generateBlob = generateBlob
        this.updateUI = updateUI
        this.updateError = updateError
    }

    startNewBatch(length) {
        verbose && console.log("startNewBatch")
        this.incrementBatch()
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
        // verbose && console.log(this.currentBatchIndex, this.writeIndex, [...this.batchQueue[this.currentBatchIndex]])
        this.writeIndex++
        this.sendCount++
    }
    endNewBatch(length) {
        this.batchQueue[this.currentBatchIndex].length = length // remov space for elems found in cache
        verbose && console.log("ending batch:", this.currentBatchIndex, [...this.batchQueue[this.currentBatchIndex]])
        this.writeIndex = Infinity // finished writing

        // begin job
        for (let i = 0; i < this.maxConcurrency; i++) {
            queueMicrotask(() => this._next())
        }
    }
    incrementBatch() {
        const prev = this.currentBatchIndex
        this.currentBatchIndex++
        if (this.currentBatchIndex === this.batchQueueLength) {
            this.currentBatchIndex = 0
        }
        // verbose && console.log(`incrementBatch: `, prev, " -> ", this.currentBatchIndex)
    }
    decrementBatch() {
        const prev = this.currentBatchIndex
        this.currentBatchIndex--
        if (this.currentBatchIndex < 0) {
            this.currentBatchIndex = this.batchQueueLength - 1
        }
        // verbose && console.log(`decrementBatch: `, prev, " -> ", this.currentBatchIndex)
    }
    incrementReadBatch() {
        // increment readIndex
        const prev = this.readIndexes[this.currentBatchIndex]
        this.readIndexes[this.currentBatchIndex]++
        // verbose && console.log(`incrementRead: `, prev, " -> ", this.readIndexes[this.currentBatchIndex])

        if (this.readIndexes[this.currentBatchIndex] === this.batchQueue[this.currentBatchIndex].length) {
            this.readIndexes[this.currentBatchIndex] = 0
            this.decrementBatch()
        }
    }
    logPos(r, b, d = "") {
        verbose && console.log({ read: r, batch: b, data: d })
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return

        // exit condition, no more tasks,
        if (this.batchQueue[this.currentBatchIndex].length === 0 && this.readIndexes[this.currentBatchIndex] === 0) {
            // this.currentBatchIndex = 0 // reset to zero if we looped about, dont think we need or should do this...
            verbose && console.log("end")
            return
        }
        verbose && console.log("")
        verbose && console.log("microtask A ")
        const data = {
            b: this.currentBatchIndex,
            r: this.readIndexes[this.currentBatchIndex],
        }
        this.logPos(data.b, data.r)

        //getIndex
        const readIndex = this.readIndexes[this.currentBatchIndex]
        const task = this.batchQueue[this.currentBatchIndex][readIndex]

        const { index, rowIndex, renderCnt } = task
        // incremnent read here...?
        this.incrementReadBatch()

        if (this.currentBatchIndex !== this.renderBatchIndex) {
            if (this.cache.has(index)) {
                // this.incrementReadBatch()
                // verbose && console.log("in chace somehow", rowIndex, this.cache.get(index), renderCnt)
                queueMicrotask(() => this._next())
                return
            }
        }

        this.activeCount++

        this.generateBlob(index)
            .then((url) => {
                verbose && console.log("microtask B")
                verbose && console.log("generateBlob", rowIndex, url, renderCnt)
                this.cache.put(index, url)
                if (renderCnt === this.renderBatchIndex) {
                    this.logPos(data.b, data.r, "rendered")
                    verbose && console.log("updateUI", rowIndex, url, renderCnt)
                    this.updateUI(url, rowIndex, renderCnt, this.renderBatchIndex, false)
                } else {
                    this.logPos(data.b, data.r, "stale")
                }
            })
            .catch((err) => {
                console.error(err)
                if (renderCnt === this.renderBatchIndex) {
                    this.updateError(rowIndex, renderCnt, this.renderBatchIndex)
                }
            })
            .finally(() => {
                verbose && console.log("microtask C")
                this.logPos(data.b, data.r, "finally")
                this.activeCount--
                this.completeCount++
                // console.log({ activeCount: this.activeCount, completeCount: this.completeCount })
                queueMicrotask(() => this._next())
            })
    }

    log() {
        verbose && console.log({
            sent: this.sendCount,
            complete: this.completeCount,
        })
    }
    /**
     * Remove all queued and in-flight tasks, reset internal state.
     */
    clear() {
        // Reset internal state
        this.activeCount = 0
        this.batchQueueLength = 2000
        this.batchQueue = Array.from({ length: this.batchQueueLength }, () => [])
        this.currentBatchIndex = this.batchQueueLength - 1
        this.readIndexes = new Array(this.batchQueueLength).fill(0)
        this.writeIndex = undefined
        this.renderBatchIndex = undefined
        this.sendCount = 0
        this.completeCount = 0
    }
}
