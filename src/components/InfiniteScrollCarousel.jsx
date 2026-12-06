import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import ImageItem from "./imageItem/ImageItem"
import Footer from "./Footer"
import { constants, selectedImages, camera, cache, queue, imageGenerator, initCache } from "../main"

function InfiniteScrollCarousel() {
    const carouselRef = useRef(null)
    const trackRef = useRef(null)
    const dummyRef = useRef(null)
    const footerRef = useRef(null)
    const lastTouchYRef = useRef(null)
    const lastTouchTimeRef = useRef(null)
    const touchVelocityRef = useRef(0)
    const momentumFrameRef = useRef(null)
    const [blobURLs, setBlobURLs] = useState(Array(constants.maxImgElem).fill(null)) // Store URLs for  slides
    const [loading, setLoading] = useState(Array(constants.maxImgElem).fill(true)) // Track loading state
    const [errors, setErrors] = useState(Array(constants.maxImgElem).fill(false))

    useEffect(() => {
        camera.setRefs(trackRef.current, dummyRef.current, footerRef.current)
        cache.clear()
        initCache() // testing
        queue.setFunctionRefs(generateBlob, updateUI, updateError)
        camera.onResetFn = resetActiveImgQueue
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
            // console.log("debug", debug)
            // console.log("~~~~~~~~~~~~~~~")
            queue.endNewBatch(sentLength)
        }
        //window
        resize()
        window.addEventListener("resize", resize)
        function resize() {
            console.log("reseize Event")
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
            console.log("scroll")
            camera.alignRow()// adjust track to nearest row
            let p = camera.getScroll()
            let newPos = selectedImages.getNearestImgFromPercent(p)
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
            // console.log("wheel")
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

        // touch events
        const carousel = carouselRef.current
        function cancelMomentum() {
            if (momentumFrameRef.current !== null) {
                cancelAnimationFrame(momentumFrameRef.current)
                momentumFrameRef.current = null
            }
        }

        carousel?.addEventListener("touchstart", onTouchstart, { passive: true })
        carousel?.addEventListener("touchmove", onTouchmove, { passive: false })
        carousel?.addEventListener("touchend", onTouchend)
        carousel?.addEventListener("touchcancel", onTouchend)

        function onTouchstart(e) {
            cancelMomentum()
            const touch = e.touches[0]
            lastTouchYRef.current = touch ? touch.clientY : null
            lastTouchTimeRef.current = performance.now()
            touchVelocityRef.current = 0
        }

        function onTouchmove(e) {
            const touch = e.touches[0]
            if (!touch || lastTouchYRef.current === null) return

            e.preventDefault()
            const deltaY = lastTouchYRef.current - touch.clientY
            const now = performance.now()
            const elapsed = Math.max(now - (lastTouchTimeRef.current ?? now), 1)
            touchVelocityRef.current = (deltaY / elapsed) * 16.67
            lastTouchYRef.current = touch.clientY
            lastTouchTimeRef.current = now

            const enqueueView = camera.processWheelEvent(deltaY)
            if (!enqueueView) return
            resetActiveImgQueue()
        }

        function onTouchend() {
            lastTouchYRef.current = null
            lastTouchTimeRef.current = null

            let velocity = touchVelocityRef.current
            if (Math.abs(velocity) < 0.1) return

            const step = () => {
                velocity *= 0.95
                if (Math.abs(velocity) < 0.1) {
                    momentumFrameRef.current = null
                    return
                }

                const enqueueView = camera.processWheelEvent(velocity)
                if (enqueueView) resetActiveImgQueue()

                momentumFrameRef.current = requestAnimationFrame(step)
            }

            momentumFrameRef.current = requestAnimationFrame(step)
        }

        // Keyboard
        window.addEventListener("keydown", onKeyDown, { passive: false })
        function onKeyDown(e) {
            let enqueueView = false
            // console.log(e.key)
            switch (e.key) {
                //debug
                case "ArrowRight":
                    enqueueIndex(0, imageGenerator.randomBigInt())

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
                        const imageIndex = imageGenerator.randomBigInt()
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
                    camera.setEndState()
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
                    //     url = constants.imageSrcDir + url
                    // }
                    next[rowIndex] = url
                    return next
                })
                setLoading((load) => {
                    const next = [...load]
                    next[rowIndex] = false
                    return next
                })
                setErrors((errs) => {
                    const next = [...errs]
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
            const data = imageGenerator.bigIntToImageData(imageIndex)
            // await delay(700 * Math.random() + 50)
            // await delay(500)
            return imageGenerator.imageDataToBlobURL(data)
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
            setErrors((errs) => {
                const next = [...errs]
                next[rowIndex] = false
                return next
            })
        }
        function updateError(rowIndex) {
            setLoading((load) => {
                const next = [...load]
                next[rowIndex] = false
                return next
            })
            setErrors((errs) => {
                const next = [...errs]
                next[rowIndex] = true
                return next
            })
        }
        function setAllLoading() {
            setLoading(Array(constants.maxImgElem).fill(true))
            setErrors(Array(constants.maxImgElem).fill(false))
        }


        // Cleanup: cancel all
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("wheel", onWheel)
            window.removeEventListener("keydown", onKeyDown)
            window.removeEventListener("keyup", onKeyUp)
            window.removeEventListener("resize", resize)
            cancelMomentum()
            carousel?.removeEventListener("touchstart", onTouchstart)
            carousel?.removeEventListener("touchmove", onTouchmove)
            carousel?.removeEventListener("touchend", onTouchend)
            carousel?.removeEventListener("touchcancel", onTouchend)
            queue.clear()
            cache.clear()
        }
    }, [])

    return (
        /*
        this seems sloq, doesnt react have to go over the entire loop everytime? even if no changes are made...?
        */
        <>
            <div className="carousel" ref={carouselRef}>
                <div className="carousel-track" ref={trackRef}>
                    {Array.from({ length: constants.rowCount }, (_, i) => (
                        <div className="carousel-slide" key={i}>
                            {/* <a>{i}</a> */}
                            {Array.from({ length: constants.colCount }, (_, j) => {
                                const idx = i * constants.colCount + j
                                return (
                                    <ImageItem
                                        key={idx}
                                        src={blobURLs[idx]}
                                        alt={`Slide ${idx}`}
                                        blobLoading={loading[idx]}
                                        blobError={errors[idx]}
                                        index={idx}
                                    />
                                )
                            })}
                        </div>
                    ))}
                </div>
                <Footer ref={footerRef} />
            </div>
            <div className="dummy" ref={dummyRef} />
        </>
    )
}

export default InfiniteScrollCarousel
