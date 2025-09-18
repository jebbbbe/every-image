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
        this.primaryQueue = []
        this.secondaryQueue = []
        this.activeCount = 0
        /** @type {Map<bigint, (url: string) => void>} */
        this.resolveMap = new Map()
        this.batchCount = 0
    }

    /**
     * setupdate functions for tasks here
     * @param {function} generateBlob - asunc funciton to make the blob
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

        // if already exits add new task to primary
        const oldTaskInfo = this.resolveMap.get(index)
        if (oldTaskInfo !== undefined) {
            console.warn("index found in resolveMap", index, oldTaskInfo)
            oldTaskInfo.isPrimary = true
            oldTaskInfo.index = index
            oldTaskInfo.rowIndex = rowIndex
            oldTaskInfo.batchCount = this.batchCount 
            this.primaryQueue.push(oldTaskInfo)
            this._next()
        } else {
            // Otherwise enqueue a new primary task
            const isPrimary = true
            new Promise((resolve, reject) => {
                const taskInfo = { index, rowIndex, isPrimary, reject, resolve, batchCount: this.batchCount }
                this.resolveMap.set(index, taskInfo)
                this.primaryQueue.push(taskInfo)
                this._next()
            })
        }
    }

    /**
     * Move all primary tasks to secondary; when they run, they will NOT call updateUI.
     */
    clearPrimaryQueue() {
        this.batchCount++
        if (this.primaryQueue.length === 0) return
        while (this.primaryQueue.length) {
            const t = this.primaryQueue.shift()
            if (!t) break
            t.isPrimary = false
            console.log(t)
            this.secondaryQueue.push(t)
        }
        // if(verbose){
        //     console.log("clearPrimaryQueue", )
        //     console.log("primary: ", this.primaryQueue.length )
        //     console.log("secondary: ", this.secondaryQueue.length)
        // }
        // debugger
    }

    /**
     * Internal: process next task(s) up to concurrency limit.
     */
    _next() {
        if (this.activeCount >= this.maxConcurrency) return

        const usePrimary = this.primaryQueue.length > 0
        const task = usePrimary ? this.primaryQueue.shift() : this.secondaryQueue.shift()
        if (!task) {
            // console.log("no more tasks")
            return
        }

        const { index, rowIndex, reject, resolve, batchCount } = task
        if(this.cache.has(index)){
            this._next()
            return
        }
        
        this.activeCount++

        if (verbose) {
            const lane = usePrimary ? "primary" : "secondary"
            console.log("task: ", lane, index, rowIndex)
        }

        this.generateBlob(index)
            .then((url) => {
                this.cache.put(index, url)
                // const resolve = this.resolveMap.get(index).resolve
                if (resolve) resolve(url)
                
                if (batchCount !== this.batchCount) return;
                if (usePrimary) {
                    this.updateUI(url, rowIndex, batchCount, this.batchCount)
                }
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
