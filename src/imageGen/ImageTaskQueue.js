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
        // console.log(index)
        // Return cached URL if available, we always do this fisrt ouside of this call
        // const cached = this.cache.get(index)
        // if (cached) return Promise.resolve(cached)

        // If already pending, chain onto existing promise
        if (this.resolveMap.has(index)) {
            console.warn("index found in resolveMap", index)
            const taskInfo = this.resolveMap.get(index)
            console.log(taskInfo)
            taskInfo.isPrimary = true
            // taskInfo.updateUI = updateUI // row index has changed
            taskInfo.index = index
            taskInfo.rowIndex = rowIndex

            // notes 250917
            // we can prob have generateBlob, updateUI funcitons as class props. and just save the indexes and pass them in.
            // were createing so many funciton refs...

            // doesnt move task to primary queue...
            // linked list to remove ...?
            // doesnt return a promise ( do we even use it... nope?)

            return
            // return new Promise((resolve) => {
            //     const taskInfo = this.resolveMap.get(index)
            //     console.log(taskInfo)
            //     taskInfo.isPrimary = true
            // const prevResolve = taskInfo.resolve
            // this.resolveMap.set(index, (url) => {
            //     if (prevResolve) prevResolve(url)
            //     resolve(url)
            // })
            // })
        }

        // Otherwise enqueue a new primary task
        const isPrimary = true
        const promise = new Promise((resolve, reject) => {
            const taskInfo = { index, rowIndex, isPrimary, reject, resolve }
            this.resolveMap.set(index, taskInfo)
            this.primaryQueue.push(taskInfo)
            this._next()
        })

        // return promise
    }

    /**
     * Move all primary tasks to secondary; when they run, they will NOT call updateUI.
     */
    clearPrimaryQueue() {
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
            console.log("no more tasks")
            return
        }

        this.activeCount++
        const { index, rowIndex, reject, resolve } = task

        if (verbose) {
            const lane = usePrimary ? "primary" : "secondary"
            console.log("task", { index, lane })
        }

        this.generateBlob(index)
            .then((url) => {
                this.cache.put(index, url)
                // const resolve = this.resolveMap.get(index).resolve
                if (resolve) resolve(url)
                if (usePrimary) {
                    this.updateUI(url, rowIndex)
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
