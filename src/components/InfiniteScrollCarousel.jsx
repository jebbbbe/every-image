import "./InfiniteScrollCarousel.css"
import React, { useEffect, useRef, useState } from "react"
import { imageDataToBlobURL, randomImageData, bigIntToImageData, randomBigInt } from "../imageGen/imageGenerator"
import CacheManager from "../imageGen/CacheManager"
import ImageTaskQueue from "../imageGen/ImageTaskQueue"
import LoadingSkeleton from "./loader/LoadingSkeleton"

function InfiniteScrollCarousel() {
    const trackRef = useRef(null) 
    const [blobURLs, setBlobURLs] = useState(Array(20).fill(null)) // Store URLs for 20 slides
    const [loading, setLoading] = useState(Array(20).fill(true)) // Track loading state

    useEffect(() => {
        // Rough storage calc: 32x32 RGBA = 4KB per image; 20 MB budget => ~5120 entries
        const BYTES_PER_IMAGE = 32 * 32 * 4
        const MAX_STORAGE_BYTES = 20 * 1024 * 1024
        const MAX_ENTRIES = Math.floor(MAX_STORAGE_BYTES / BYTES_PER_IMAGE)

        const cache = new CacheManager(MAX_ENTRIES)
        // const queue = new ImageTaskQueue({ maxConcurrency: navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4, cacheManager: cache });
        const queue = new ImageTaskQueue({ maxConcurrency: 3, cacheManager: cache })

        const track = trackRef.current

        const rootStyles = getComputedStyle(document.documentElement)
        const animTimeStr = rootStyles.getPropertyValue("--animation-time").trim()
        const durationSec = parseFloat(animTimeStr)

        track.style.animationPlayState = "paused"

        function updateCarousel() {
            const scrollTop = window.scrollY
            const docHeight = document.documentElement.scrollHeight - window.innerHeight
            let pct = docHeight > 0 ? scrollTop / docHeight : 0
            const repeat = 1_000_000
            pct = (pct * repeat) % 1
            track.style.animationDelay = `-${(pct * durationSec).toFixed(3)}s`
        }

        let ticking = false
        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateCarousel()
                    ticking = false
                })
                ticking = true
            }
        }

        const onKeyDown = (e) => {
            if (e.key === "ArrowRight") {
                enqueueIndexes(0, randomBigInt())
            }
        }

        window.addEventListener("keydown", onKeyDown)

        window.addEventListener("scroll", onScroll)
        updateCarousel()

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
        reduceWheelScroll(0.2)

        function enqueueIndexes(rowIndex, imageIndex) {
            //rowIndex Number
            //imageIndex BigInt

            setLoading((load) => {
                const next = [...load]
                next[rowIndex] = true
                return next
            })

            queue.enqueue(imageIndex, async (signal) => {
                    // const data = randomImageData(); // testing
                    // const data = bigIntToImageData();
                    const data = bigIntToImageData(imageIndex) // LOOK FUNNY BECAUSE OF RANDOMNESS...HAHA

                    const url = await imageDataToBlobURL(data)
                    // await delay(1000)// testing
                    return url
                })
                .then((url) => {
                    setBlobURLs((bu) => {
                        const next = [...bu]
                        next[rowIndex] = url
                        return next
                    })
                })
                .finally(() => {
                    // skip step when url null flag is implementeds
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

        // Enqueue image generation
        Array.from({ length: 20 }).forEach((_, i) => {
            // const imageIndex = i; // error causer
            // const imageIndex = BigInt(i);
            const imageIndex = randomBigInt()
            enqueueIndexes(i, imageIndex)
        })

        // Cleanup: cancel all
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("keydown", onKeyDown)
            queue.clear()
        }
    }, [])

    return (
        <>
            <div className="carousel">
                <div className="carousel-track" ref={trackRef}>
                    {Array.from({ length: 20 }, (_, i) => (
                        <div className="carousel-slide" key={i}>
                            {loading[i] ? <LoadingSkeleton/> : <img src={blobURLs[i]} alt={`Slide ${i + 1}`} />}
                        </div>
                    ))}
                </div>
            </div>
            <div className="dummy" />
        </>
    )
}

export default InfiniteScrollCarousel
