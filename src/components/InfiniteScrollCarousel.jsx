import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import { imageDataToBlobURL, bigIntToImageData, randomBigInt } from "../imageGen/imageGenerator"
import CacheManager from "../imageGen/CacheManager"
import ImageTaskQueue from "../imageGen/ImageTaskQueue"
import { constants } from "../constants"
import {
    getNearestImgFromPercent,
    preloadCacheFromRendered,
} from "../imageGen/selectedImages"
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
            // cache.putString(0n, "./samples/m.jpg")
            // cache.putString(1n, "https://picsum.photos/128/512")
            // cache.putString(0n, "./rendered/output_1.png")
            // cache.putString(1n, "./rendered/output_2.png")
            // cache.putString(2n, "./rendered/output_3.png")
            // cache.putString(3n, "./rendered/output_4.png")
            // cache.putString(18n, "https://picsum.photos/32/32")
            // cache.putString(19n, "https://picsum.photos/32/32")
            // cache.log()
        }
        const queue = new ImageTaskQueue({
            maxConcurrency: constants.maxConcurrency,
            cacheManager: cache,
        })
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

        resetActiveImgQueue()
        function resetActiveImgQueue() {
            // for render order, we need to enque images in view first.
            /*  
                0  [][][]  8
                1  [][][]  7
                2  [][][]  6
                3  [][][]  0  |<- start
                4  [][][]  1  |
                5  [][][]  2  | end of onscreen
                6  [][][]  3
                7  [][][]  4
                8  [][][]  5

                we would render in order: 
                3,4,5,6,7,8,2,1,0

                first render all images from start to end of range, 
                then from start - 1 to 0
            */



            setAllLoading()
            queue.startNewBatch(constants.maxActiveImg)
            let sentLength = 0
            // let sent = []
            // let cached = []

            const start = camera.slidePosIdx
            let debug = []
            let cnter = 0;
            for (let i = start; i < constants.maxActiveImg; i++) {
                const imageIndex = BigInt(cnter++) + camera.position
                const queued = enqueueIndex(i, imageIndex)
                debug.push({ elemID: i, imageIndex, queued })
                if (!queued) {
                    sentLength++
                    // sent.push(imageIndex)
                } else {
                    // cached.push({ i, imageIndex })
                }
            }

            cnter = -1;
            for (let i = start - 1; i >= 0; i--) {
                const imageIndex = BigInt(cnter--) + camera.position
                const queued = enqueueIndex(i, imageIndex)
                debug.push({ elemID: i, imageIndex, queued })

                if (!queued) {
                    sentLength++
                    // sent.push(imageIndex)
                } else {
                    // cached.push({ i, imageIndex })
                }
            }
            // console.log({ sent })
            // console.log({ cached })

            // console.log("")
            // console.log("position", camera.position)
            // console.log("start", start)
            console.log("debug", debug)
            queue.endNewBatch(sentLength)
            console.log("~~~~~~~~~~~~~~~")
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
            camera.alignRow()
            //set new scroll pos
            let p = camera.getScroll()
            let newPos = getNearestImgFromPercent(p)

            if (p === 1) {
                // console.log("")
                // console.log("scroll fin")
                camera.setEndState()
            } else if (p === 0) {
                // console.log("")
                // console.log("scroll start")
                camera.setStartState()
            } else {
                camera.showAllRows()
                camera.updatePosition(newPos)
                // should probably set camera.rowindex to the middle of its range?
                // if (constants.usePreloadedScroll) {
                    // camera.updatePosition(newPos)
                // } else {
                    // camera.updateScroll(p)
                // }
            }

            // console.log(p)
            // console.log(camera.position)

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
            // console.log("")
            // console.log("WHEEL")
            e.preventDefault()
            if (e.deltaY === undefined) return
            // if(camera.position < constants.absoluteMax){
            if (false) {
                camera.showAllRows()
            }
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
                    camera.alignRow()
                    camera.updatePosition(camera.position - BigInt(camera.rowsInView))
                    // enqueueView = camera.processWheelEvent(-(camera.rowHeight * camera.rowsInView) - camera.getFloorTrackHeightDelta())
                    break
                case "PageDown":
                    console.log(camera.rowsInView)
                    camera.alignRow()
                    camera.updatePosition(camera.position + BigInt(camera.rowsInView))
                    // enqueueView = camera.processWheelEvent((camera.rowHeight * camera.rowsInView) - camera.getFloorTrackHeightDelta())
                    break
                case "Home":
                    camera.alignRow()
                    camera.updatePosition(constants.absoluteMin)
                    enqueueView = true
                    break
                case "End":
                    camera.alignRow()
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
                    // if (typeof cached === "string" && !cached.startsWith("blob:")) {
                    //     url = constants.imageDir + url
                    // }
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
        window.s = window.settings
        console.log(settings)
        console.log(constants)
        console.log(cache)
        console.log(queue)
        console.log(camera)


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
                                return (
                                    <ImageItem
                                        key={idx}
                                        src={blobURLs[idx]}
                                        alt={`Slide ${idx}`}
                                        blobLoading={loading[idx]}
                                        index={idx}
                                    />
                                )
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
