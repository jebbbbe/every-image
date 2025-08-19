import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import { imageDataToBlobURL, randomImageData, bigIntToImageData, randomBigInt } from "../imageGen/imageGenerator"
import CacheManager from "../imageGen/CacheManager"
import ImageTaskQueue from "../imageGen/ImageTaskQueue"
import LoadingSkeleton from "./loader/LoadingSkeleton"
import { constants } from "../constants"
import { imageBigInts, getNearestImgFromPercent } from "../imageGen/selectedImages"
import ImageItem from "./imageItem/ImageItem"

function InfiniteScrollCarousel() {
    const trackRef = useRef(null)
    const [blobURLs, setBlobURLs] = useState(Array(constants.maxImgElem).fill(null)) // Store URLs for  slides
    const [loading, setLoading] = useState(Array(constants.maxImgElem).fill(true)) // Track loading state

    useEffect(() => {
        const cache = new CacheManager(constants.maxEntries)
        // const queue = new ImageTaskQueue({ maxConcurrency: navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4, cacheManager: cache });
        const queue = new ImageTaskQueue({ maxConcurrency: constants.maxConcurrency, cacheManager: cache })
        const track = trackRef.current

        const rootStyles = getComputedStyle(document.documentElement)
        const animTimeStr = rootStyles.getPropertyValue("--animation-time").trim()
        const durationSec = parseFloat(animTimeStr)
        track.style.animationPlayState = "paused"

        const camera = {
            scrollPercentage: Number(constants.startRow / constants.absoluteMax),
            position: constants.startRow,
            maxOnscreenImages: 4,
            imagesPerRow: 3,
        }
        function percentToBigIntRange(p = camera.scrollPercentage) {
            return (BigInt(Math.floor(p * 10_000_000_000)) * constants.absoluteMax) / 10_000_000_000n
        }
        function bigIntToPercent(numerator = camera.index, denominator = camera.absoluteMax, k = constants.absoluteMaxBitLength) {
            const shift = k > 53 ? BigInt(k - 53) : 0n
            const numScaled = Number(numerator >> shift)
            const denScaled = Number(denominator >> shift)
            return numScaled / denScaled
        }

        updateCarousel()
        function updateCarousel() {
            const scrollTop = window.scrollY
            const docHeight = document.documentElement.scrollHeight - window.innerHeight
            let pct = docHeight > 0 ? scrollTop / docHeight : 0
            const repeat = 1_000_000
            pct = (pct * repeat) % 1
            camera.scrollPercentage = pct
            track.style.animationDelay = `-${(camera.scrollPercentage * durationSec).toFixed(3)}s`
            camera.index = percentToBigIntRange()
        }

        // Enqueue image generation
        for (let i = 0; i < constants.maxActiveImg; i++) {
            // const imageIndex = i; // error causer
            // const imageIndex = BigInt(i);
            // const imageIndex = randomBigInt()
            const imageIndex = BigInt(i) + camera.index
            enqueueIndex(i, imageIndex)
        }
        console.log("__________")

        //window
        resize()
        window.addEventListener("resize", resize)
        function resize() {
            console.log("resize")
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
                camera.index = num
                camera.scrollPercentage = bigIntToPercent()

                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.index
                    enqueueIndex(i, imageIndex)
                }
            } else {
                // scroll as percentage
                camera.scrollPercentage = num
                camera.index = percentToBigIntRange()
                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.index
                    enqueueIndex(i, imageIndex)
                }
            }
        }
        let ticking = false
        window.addEventListener("scroll", onScroll)
        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateCarousel()
                    ticking = false
                })
                /*
                const tmpNum = getNearestImgFromPercent(camera.scrollPercentage)
                for (let i = 0; i < constants.maxActiveImg; i++) {
                    // const imageIndex = BigInt(i)
                    enqueueIndex(i, tmpNum)
                }
                */

                // for (let i = 0; i < constants.maxActiveImg; i++) {
                //     const imageIndex = BigInt(i) + camera.index
                //     enqueueIndex(i, imageIndex)
                // }
                console.log(camera.index)
                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.index
                    enqueueIndex(i, imageIndex)
                }
            }
        }

        window.addEventListener("wheel", onWheel, { passive: false })
        function onWheel(e) {
            // e.preventDefault()
            // console.log(e)
            console.log("wheel")
            // onScroll()
        }
        // reduceWheelScroll(0.2)
        function reduceWheelScroll(factor = 0.2) {
            window.addEventListener(
                "wheel",
                (e) => {
                    e.preventDefault()
                    window.scrollBy({
                        top: e.deltaY * factor,
                        left: e.deltaX * factor,
                    })
                },
                { passive: false }
            )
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
            switch (e.key) {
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
                    break
                case "ArrowLeft":
                    for (let i = 0; i < constants.maxActiveImg; i++) {
                        // const imageIndex = BigInt(i);
                        const imageIndex = randomBigInt()
                        enqueueIndex(i, imageIndex)
                    }
                    break
                case "ArrowUp":
                    // pos = camera.position - 1
                    break
                case "PageUp":
                    // pos = camera.position - camera.visibleIndex.curr + 1
                    break
                case "Home":
                    // pos = constants.absoluteMin
                    break
                case "ArrowDown":
                    // pos = camera.position + 1
                    break
                case "PageDown":
                    // pos = camera.position + camera.visibleIndex.curr - 1
                    break
                case "End":
                    // pos = constants.absoluteMax
                    break
                case "F11":
                    // e.preventDefault()
                    // toggleFullscreen.fn()
                    break
                default:
                    return
            }
        }

        // Send image to queue
        function enqueueIndex(rowIndex, imageIndex) {
            //rowIndex Number
            //imageIndex BigInt
            // console.log(cache.get(imageIndex))
            // chould we see if the blob is cached first then return...?

            setLoading((load) => {
                const next = [...load]
                next[rowIndex] = true
                return next
            })

            // src sketch
            // const srcVal = srcCollection.get(imageIndex)
            // if ( srcVal !== undefined ) {
            //     setBlobURLs((bu) => {
            //         const next = [...bu]
            //         next[rowIndex] = srcVal
            //         return next
            //     })
            //     setLoading((load) => {
            //         const next = [...load]
            //         next[rowIndex] = false
            //         return next
            //     })
            // }

            queue
                .enqueue(imageIndex, async (signal) => {
                    // const data = randomImageData(); // testing
                    // const data = bigIntToImageData();
                    const data = bigIntToImageData(imageIndex) // LOOK FUNNY BECAUSE OF RANDOMNESS...HAHA

                    const url = await imageDataToBlobURL(data)
                    // await delay(100) // testing
                    return url
                })
                .then((url) => {
                    // testing camera updates.. prob need a stack as well...
                    // const range = 1_000_000n
                    // const diff = camera.index - imageIndex
                    // if(  diff < -range || range < diff ){
                    //     console.log("no flickr")
                    //     return
                    // }
                    setBlobURLs((bu) => {
                        const next = [...bu]
                        next[rowIndex] = url
                        // next[rowIndex] = "https://picsum.photos/32/32"
                        return next
                    })
                    setLoading((load) => {
                        const next = [...load]
                        next[rowIndex] = false
                        return next
                    })
                })
        }

        function delay(ms) {
            return new Promise((resolve) => setTimeout(resolve, ms))
        }
        window.settings = {
            constants: constants,
            cache: cache,
            queue: queue,
            camera: camera,
        }
        console.log(window.settings)
        // Cleanup: cancel all
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("wheel", onWheel)
            window.removeEventListener("keydown", onKeyDown)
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
                            {Array.from({ length: constants.colCount }, (_, j) => {
                                const idx = i * constants.colCount + j
                                return <ImageItem key={idx} src={blobURLs[idx]} alt={`Slide ${idx}`} blobLoading={loading[idx]} index={idx} />
                            })}
                        </div>
                    ))}
                </div>
            </div>
            <div className="dummy" />
        </>
    )
}

export default InfiniteScrollCarousel
