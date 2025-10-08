import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import { imageDataToBlobURL, randomImageData, bigIntToImageData, randomBigInt } from "../imageGen/imageGenerator"
import CacheManager from "../imageGen/CacheManager"
import ImageTaskQueue from "../imageGen/ImageTaskQueue"
import { constants } from "../constants"
import { imageBigInts, getNearestImgFromPercent, preloadCacheFromRendered } from "../imageGen/selectedImages"
import ImageItem from "./imageItem/ImageItem"
import { ScrollCamera } from "../camera"

function InfiniteScrollCarousel() {
    const trackRef = useRef(null)
    const dummyRef = useRef(null)
    const [blobURLs, setBlobURLs] = useState(Array(constants.maxImgElem).fill(null)) // Store URLs for  slides
    const [loading, setLoading] = useState(Array(constants.maxImgElem).fill(true)) // Track loading state

    useEffect(() => {
        const camera = new ScrollCamera(trackRef.current, dummyRef.current)
        const cache = new CacheManager(constants.maxEntries)
        cache.clear()

        initCache()
        function initCache() {
            if (constants.usePreloadedCache && constants.rendersInManifest) {
                preloadCacheFromRendered(cache, constants.scrollbarSegmentRangeOffset)
            }
            // cache.putString(0n, "./rendered/output_1.png")
            // cache.putString(1n, "./rendered/output_2.png")
            // cache.putString(2n, "./rendered/output_3.png")
            // cache.putString(3n, "./rendered/output_4.png")
            // cache.putString(18n, "https://picsum.photos/32/32")
            // cache.putString(19n, "https://picsum.photos/32/32")
            cache.log()
        }
        const queue = new ImageTaskQueue({ maxConcurrency: constants.maxConcurrency, cacheManager: cache })
        queue.setFunctionRefs(generateBlob, updateUI)
        // updateCarousel()
        // function updateCarousel() {
        //     const currTrack = trackRef.current
        //     const scrollTop = window.scrollY
        //     const docHeight = document.documentElement.scrollHeight - window.innerHeight
        //     let pct = docHeight > 0 ? scrollTop / docHeight : 0
        //     const repeat = 1_000_000
        //     pct = (pct * repeat) % 1
        //     camera.updateScroll(pct)
        //     // currTrack.style.animationDelay = `-${camera.scrollPercentage.toFixed(3)}s`
        // }

        const verbose = false
        resetActiveImgQueue()
        function resetActiveImgQueue() {
            setAllLoading()
            // console.log("enqueue View from", camera.position)
            queue.startNewBatch(constants.maxActiveImg)
            let sent = []
            let cached = []
            let sentLength = 0
            // we must use the camera.trackIndex to determine bes starting point for generation here...
            const startIdx = 0 //constants.colCount * camera.slideIndex // = 0 for same math
            for (let i = 0; i < constants.maxActiveImg; i++) {
                let idx = i += startIdx
                // if(idx > constants.maxActiveImg ) idx -= constants.maxActiveImg
                // const imageIndex = randomBigInt()
                const imageIndex = BigInt(i - startIdx) + camera.position
                // console.log(i,idx, imageIndex)
                const queued = enqueueIndex(idx, imageIndex)
                if (!queued) {
                    sent.push(imageIndex)
                    sentLength++
                } else {
                    cached.push({ idx, imageIndex })
                }
            }
            console.log({ cached })
            queue.endNewBatch(sentLength)

            // for (let i = 0; i < constants.maxActiveImg; i++) {
            //     let shift = camera.slideIndex + i
            //     if (shift > constants.maxActiveImg) {
            //         shift -= constants.maxActiveImg
            //     }
            //     // const imageIndex = camera.position
            //     const imageIndex = camera.position + BigInt(shift)
            //     const queued = enqueueIndex(i + shift, imageIndex)
            //     if (!queued) {
            //         sent.push(imageIndex)
            //     }
            // }

            verbose && console.log("sent", sent)
        }
        //window
        resize()
        // window.addEventListener("resize", resize)
        function resize() {
            camera.resize()
        }

        // Interaction
        window.scrollAppTo = scrollAppTo
        function scrollAppTo(num) {
            if (typeof num === "number") {
                // Coerce  to BigInt if not a percentage
                if (num > 1) {
                    num = BigInt(num)
                }
            }
            if (typeof num === "bigint") {
                // scroll as Int
                camera.updatePosition(num)

                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.position
                    enqueueIndex(i, imageIndex)
                }
            } else {
                // scroll as percentage
                camera.updateScroll(num)

                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.position
                    enqueueIndex(i, imageIndex)
                }
            }
        }

        window.addEventListener("scroll", onScroll)
        function onScroll() {
            // adjust track to nearest row
            camera.processWheelEvent(-camera.getFloorTrackHeightDelta())
            //set new scroll pos
            let p = camera.getScroll()
            let newPos = getNearestImgFromPercent(p)
            if (constants.usePreloadedScroll) {
                console.log(newPos)
                camera.updatePosition(newPos)
            } else {
                // original update method
                console.log(camera.scrollPercentage)
                camera.updateScroll(p)
            }

            resetActiveImgQueue()
        }

        const id = requestAnimationFrame(() => {
            // DEBUG
            // camera.processWheelEvent(350)
            // camera.processWheelEvent(43*80)
        })

        let ctrlPressed = false
        window.addEventListener("wheel", onWheel, { passive: false })
        function onWheel(e) {
            if (ctrlPressed) return // keep cntril + szoom behavior?
            e.preventDefault()
            if (e.deltaY === undefined) return
            const enqueueView = camera.processWheelEvent(e.deltaY)
            if (!enqueueView) return // imgs already rendered in view so we can exit
            resetActiveImgQueue()
        }

        // touch events...
        window.addEventListener("touchmove", onTouchmove, { passive: false })
        function onTouchmove(e) {
            e.preventDefault()
            // console.log(e);
        }

        // Keyboard
        window.addEventListener("keydown", onKeyDown, { passive: false })
        function onKeyDown(e) {
            let enqueueView = false
            // console.log(e.key)
            switch (e.key) {
                //debug
                case "ArrowRight":
                    enqueueIndex(0, randomBigInt())

                    setLoading((load) => {
                        const next = [...load]
                        next[1] = true
                        return next
                    })
                    setBlobURLs((bu) => {
                        const next = [...bu]
                        next[1] = "https://picsum.photos/32/32"
                        return next
                    })
                    setLoading((load) => {
                        const next = [...load]
                        next[1] = false
                        return next
                    })

                    setLoading((load) => {
                        const next = [...load]
                        next[2] = true
                        return next
                    })
                    setBlobURLs((bu) => {
                        const next = [...bu]
                        next[2] = "https://example.invalid/test.png"
                        return next
                    })
                    setLoading((load) => {
                        const next = [...load]
                        next[2] = false
                        return next
                    })
                    enqueueIndex(3, 0n)
                    return
                    break
                case "ArrowLeft":
                    for (let i = 0; i < constants.maxActiveImg; i++) {
                        // const imageIndex = BigInt(i);
                        const imageIndex = randomBigInt()
                        enqueueIndex(i, imageIndex)
                    }
                    return
                    break
                // interaction
                case "ArrowUp":
                    enqueueView = camera.processWheelEvent(-camera.rowHeight - camera.getFloorTrackHeightDelta())
                    break
                case "ArrowDown":
                    enqueueView = camera.processWheelEvent(camera.rowHeight - camera.getFloorTrackHeightDelta())
                    // camera.updatePosition(camera.position + BigInt(constants.rowCount))
                    break
                case "PageUp":
                    console.log(camera.rowsInView)
                    camera.processWheelEvent(-camera.getFloorTrackHeightDelta())
                    camera.updatePosition(camera.position - BigInt(camera.rowsInView))
                    // enqueueView = camera.processWheelEvent(-(camera.rowHeight * camera.rowsInView) - camera.getFloorTrackHeightDelta())
                    break
                case "PageDown":
                    console.log(camera.rowsInView)
                    camera.processWheelEvent(-camera.getFloorTrackHeightDelta())
                    camera.updatePosition(camera.position + BigInt(camera.rowsInView))
                    // enqueueView = camera.processWheelEvent((camera.rowHeight * camera.rowsInView) - camera.getFloorTrackHeightDelta())
                    break
                case "Home":
                    camera.processWheelEvent(-camera.getFloorTrackHeightDelta())
                    camera.updatePosition(constants.absoluteMin)
                    enqueueView = true
                    break
                case "End":
                    camera.processWheelEvent(-camera.getFloorTrackHeightDelta())
                    camera.updatePosition(constants.absoluteMax - BigInt(camera.rowsInView))
                    enqueueView = true
                    break
                // other
                case "Control":
                    ctrlPressed = true
                    return
                case "F11":
                    return
                default:
                    // console.log(e.key)
                    return
            }
            if (enqueueView) {
                resetActiveImgQueue()
            }
            e.preventDefault()
        }

        window.addEventListener("keyup", onKeyUp, { passive: false })
        function onKeyUp(e) {
            switch (e.key) {
                case "Control":
                    ctrlPressed = false
                default:
                    return
            }
        }

        // Send image to queue
        function enqueueIndex(rowIndex, imageIndex) {
            // check cache for URl
            const cached = cache.get(imageIndex)
            if (cached !== undefined) {
                // console.log(rowIndex, imageIndex, cached)
                setBlobURLs((bu) => {
                    const next = [...bu]
                    let url = cached
                    if(typeof cached === "string" && !cached.startsWith("blob:")){
                        url = constants.imageDir + url
                    }
                    next[rowIndex] = url
                    return next
                })
                setLoading((load) => {
                    const next = [...load]
                    next[rowIndex] = false
                    return next
                })
                return true // return if cached
            } else {
                queue.enqueue(imageIndex, rowIndex)
                return false // return if cached
            }
        }

        function delay(ms) {
            return new Promise((resolve) => setTimeout(resolve, ms))
        }

        async function generateBlob(imageIndex) {
            const data = bigIntToImageData(imageIndex)
            // await delay(700 * Math.random() + 50)
            // await delay(500)
            return imageDataToBlobURL(data)
        }

        function updateUI(url, rowIndex, batch = "", currBatch = "", verbose = false) {
            verbose && console.log("updateUI", rowIndex, url, batch)
            setBlobURLs((bu) => {
                const next = [...bu]
                next[rowIndex] = url
                return next
            })
            setLoading((load) => {
                const next = [...load]
                next[rowIndex] = false
                return next
            })
        }
        function setAllLoading() {
            setLoading(Array(constants.maxImgElem).fill(true))
        }
        window.settings = {
            constants: constants,
            cache: cache,
            queue: queue,
            camera: camera,
        }
        console.log(window.settings)
        window.s = window.settings
        // Cleanup: cancel all
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("wheel", onWheel)
            window.removeEventListener("keydown", onKeyDown)
            window.removeEventListener("keyup", onKeyUp)
            window.addEventListener("resize", resize)
            queue.clear()
            window.settings = {}
        }
    }, [])

    return (
        /*
        this seems sloq, doesnt react have to go over the entire loop everytime? even if no changes are made...?
        */
        <>
            <div className="carousel">
                <div className="carousel-track" ref={trackRef}>
                    {Array.from({ length: constants.rowCount }, (_, i) => (
                        <div className="carousel-slide" key={i}>
                            <a>{i}</a>
                            {Array.from({ length: constants.colCount }, (_, j) => {
                                const idx = i * constants.colCount + j
                                return <ImageItem key={idx} src={blobURLs[idx]} alt={`Slide ${idx}`} blobLoading={loading[idx]} index={idx} />
                            })}
                        </div>
                    ))}
                </div>
            </div>
            <div className="dummy" ref={dummyRef} />
        </>
    )
}

export default InfiniteScrollCarousel
