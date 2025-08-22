import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import { imageDataToBlobURL, randomImageData, bigIntToImageData, randomBigInt } from "../imageGen/imageGenerator"
import CacheManager from "../imageGen/CacheManager"
import ImageTaskQueue from "../imageGen/ImageTaskQueue"
import LoadingSkeleton from "./loader/LoadingSkeleton"
import { constants } from "../constants"
import { imageBigInts, getNearestImgFromPercent } from "../imageGen/selectedImages"
import ImageItem from "./imageItem/ImageItem"
import { ScrollCamera } from "../camera"

function InfiniteScrollCarousel() {
    const trackRef = useRef(null)
    const [blobURLs, setBlobURLs] = useState(Array(constants.maxImgElem).fill(null)) // Store URLs for  slides
    const [loading, setLoading] = useState(Array(constants.maxImgElem).fill(true)) // Track loading state

    useEffect(() => {

        const rootStyles = getComputedStyle(document.documentElement)
        const animTimeStr = rootStyles.getPropertyValue("--animation-time").trim()
        const durationSec = parseFloat(animTimeStr)
        const track = trackRef.current
        track.style.animationPlayState = "paused"

        const camera = new ScrollCamera()
        const cache = new CacheManager(constants.maxEntries)
        initCache()
        function initCache() {
            cache.putString(0n, "./rendered/output_1.png")
            cache.putString(1n, "./rendered/output_2.png")
            cache.putString(2n, "./rendered/output_3.png")
            cache.putString(3n, "./rendered/output_4.png")
            cache.putString(4n, "https://picsum.photos/32/32")
        }
        const queue = new ImageTaskQueue({ maxConcurrency: constants.maxConcurrency, cacheManager: cache })


        updateCarousel()
        function updateCarousel() {
            const scrollTop = window.scrollY
            const docHeight = document.documentElement.scrollHeight - window.innerHeight
            let pct = docHeight > 0 ? scrollTop / docHeight : 0
            const repeat = 1_000_000
            pct = (pct * repeat) % 1
            camera.updateScroll(pct)
            track.style.animationDelay = `-${(camera.scrollPercentage * durationSec).toFixed(3)}s`
        }

        resetActiveImgQueue()
        function resetActiveImgQueue() {
            for (let i = 0; i < constants.maxActiveImg; i++) {
                // const imageIndex = i; // error causer
                // const imageIndex = BigInt(i);
                // const imageIndex = randomBigInt()
                const imageIndex = BigInt(i) + camera.position
                enqueueIndex(i, imageIndex)
            }
        }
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
                //     const imageIndex = BigInt(i) + camera.position
                //     enqueueIndex(i, imageIndex)
                // }
                console.log(camera.position)
                for (let i = 0; i < constants.maxActiveImg; i++) {
                    const imageIndex = camera.position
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
                case "ArrowUp":
                    camera.updatePosition(camera.position - BigInt(constants.rowCount))
                    break
                case "PageUp":
                    camera.updatePosition(camera.position - 30n)
                    break
                case "Home":
                    camera.updatePosition(constants.absoluteMin)
                    break
                case "ArrowDown":
                    camera.updatePosition(camera.position + BigInt(constants.rowCount) )
                    break
                case "PageDown":
                    camera.updatePosition(camera.position + 30n)
                    break
                case "End":
                    camera.updatePosition(constants.absoluteMax - BigInt(constants.maxActiveImg))
                    break
                case "F11":
                    // e.preventDefault()
                    // toggleFullscreen.fn()
                    break
                default:
                    return
            }
            e.preventDefault()
            resetActiveImgQueue()
        }

        // Send image to queue
        function enqueueIndex(rowIndex, imageIndex) {
            //rowIndex Number
            //imageIndex BigInt
            // console.log(cache.get(imageIndex))
            // chould we see if the blob is cached first then return...?
            if(rowIndex === 0){ // some type of error here?
                console.log( "cache", cache.get(imageIndex))
            }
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
                    // console.log("HERE")
                    // console.log(camera.position.toString())
                    // console.log(imageIndex.toString())
                    // console.log(Math.abs(Number(camera.position - imageIndex)))
                    // console.log(rowIndex)
                    // if(Math.abs(Number(camera.position - imageIndex)) !== rowIndex){
                    //     console.error("stale")
                    //     return
                    // }

                    // testing camera updates.. prob need a stack as well...
                    // const range = 1_000_000n
                    // const diff = camera.position - imageIndex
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
