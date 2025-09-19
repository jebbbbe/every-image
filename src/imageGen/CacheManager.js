/*
  CacheManager.jsx
  LRU cache for Blob URLs keyed by BigInt indices.
  Evicts least-recently-used entries when max size is exceeded.
*/

/*** Rough math for maxEntries ***/
// 32x32 pixels, RGBA = 4 bytes per pixel
// bytesPerImage = 32 * 32 * 4 = 4096 bytes (~4 KB)
// If we allow ~20 MB for image cache: maxEntries = 20 * 1024 * 1024 / 4096 ≈ 5120

// Usage example:
// import CacheManager from './CacheManager';
// const BYTES_PER_IMAGE = 32n * 32n * 4n; // BigInt for clarity
// const MAX_STORAGE_BYTES = 20n * 1024n * 1024n; // 20 MB
// const MAX_ENTRIES = Number(MAX_STORAGE_BYTES / BYTES_PER_IMAGE);
// const cache = new CacheManager(MAX_ENTRIES);

// what do do about overwritten urls?
// we want to specify some urls as strings instead of bloburls.
// these shouldnt take up as much memory as the blob url images
// do we need to even worry about removal?
// maybe jsut have a seperate map before enqueueing new iamges for generation?

export default class CacheManager {
    /**
     * @param {number} maxEntries - maximum number of images to cache
     */
    constructor(maxEntries) {
        this.maxEntries = maxEntries
        /** @type {Map<bigint, string>} */
        this.map = new Map()
    }

    /**
     * Retrieve a URL from cache and mark it as most-recently-used.
     * @param {bigint} key
     * @returns {string | undefined}
     */
    get(key) {
        if (!this.map.has(key)) return undefined
        const value = this.map.get(key)
        // Refresh order: delete and re-set
        this.map.delete(key)
        this.map.set(key, value)
        return value
    }

    /**
     * Add a URL to cache, evicting LRU entries if necessary.
     * @param {bigint} key
     * @param {string} url - Blob URL
     */
    put(key, url) {
        if (this.map.has(key)) {
            // Remove old binding before re-inserting
            URL.revokeObjectURL(this.map.get(key))
            this.map.delete(key)
        }
        this.map.set(key, url)
        // Evict LRU entries
        while (this.map.size > this.maxEntries) {
            const oldestKey = this.map.keys().next().value
            const oldestUrl = this.map.get(oldestKey)
            if (oldestUrl) URL.revokeObjectURL(oldestUrl)
            this.map.delete(oldestKey)
        }
    }

    /**
     * add a url to the cache
     * @param {bigint} key
     * @param {string} url - img URL
     */
    putString(key, urlString) {
        this.map.set(key, urlString)
        // Evict LRU entries - skip this, we only will add strings on the start, well before needing to delete anything
    }

    /**
     * Check if entry in cache
     * @param {bigint} key
     */
    has(key) {
        return this.map.has(key)
    }

    /**
     * Remove one entry and revoke its Blob URL.
     * @param {bigint} key
     */
    delete(key) {
        if (this.map.has(key)) {
            const url = this.map.get(key)
            if (url) URL.revokeObjectURL(url)
            this.map.delete(key)
        }
    }

    /**
     * Clear entire cache, revoking all Blob URLs.
     */
    clear() {
        for (const url of this.map.values()) {
            if (url) URL.revokeObjectURL(url)
        }
        this.map.clear()
    }

    log(){
        console.log( [...this.map.entries()]);
    }
}
