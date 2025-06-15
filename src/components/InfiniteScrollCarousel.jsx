import React, { useEffect, useRef, useState } from "react";
import { imageDataToBlobURL, randomImageData, bigIntToImageData,randomBigInt } from "../image/imageGenerator";
import CacheManager from "./CacheManager";
import ImageTaskQueue from "./ImageTaskQueue";
import ImageLoader from "./ImageLoader";

// Rough storage calc: 32x32 RGBA = 4KB per image; 20 MB budget => ~5120 entries
const BYTES_PER_IMAGE = 32 * 32 * 4;
const MAX_STORAGE_BYTES = 20 * 1024 * 1024;
const MAX_ENTRIES = Math.floor(MAX_STORAGE_BYTES / BYTES_PER_IMAGE);

// Singleton cache and queue
const cache = new CacheManager(MAX_ENTRIES);
const queue = new ImageTaskQueue({ maxConcurrency: navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4, cacheManager: cache });
// const queue = new ImageTaskQueue({ maxConcurrency: 1, cacheManager: cache });

function InfiniteScrollCarousel() {
    const trackRef = useRef(null);
    const [blobURLs, setBlobURLs] = useState(Array(20).fill(null)); // Store URLs for 20 slides
    const [loading, setLoading] = useState(Array(20).fill(true));   // Track loading state

    useEffect(() => {
        const track = trackRef.current;

        const rootStyles = getComputedStyle(document.documentElement);
        const animTimeStr = rootStyles.getPropertyValue("--animation-time").trim();
        const durationSec = parseFloat(animTimeStr);

        track.style.animationPlayState = "paused";

        function updateCarousel() {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            let pct = docHeight > 0 ? scrollTop / docHeight : 0;
            const repeat = 1_000_000;
            pct = (pct * repeat) % 1;
            track.style.animationDelay = `-${(pct * durationSec).toFixed(3)}s`;
        }

        let ticking = false;
        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateCarousel();
                    ticking = false;
                });
                ticking = true;
            }
        }

        window.addEventListener("scroll", onScroll);
        updateCarousel();

        function reduceWheelScroll(factor = 0.2) {
            window.addEventListener(
                "wheel",
                (e) => {
                    e.preventDefault();
                    window.scrollBy({
                        top: e.deltaY * factor,
                        left: e.deltaX * factor,
                    });
                },
                { passive: false }
            );
        }
        reduceWheelScroll(0.2);

        function enqueueIndexes(imageIndex, rowIndex) {
            // Mark loading immediately
            // maybe swap url to null??
            setLoading(load => {
                const next = [...load]; next[rowIndex] = true; return next;
            });

            queue.enqueue(imageIndex, async signal => {
                console.log(`Enqueue image ${rowIndex}, loading state was`, loading[rowIndex]);
                const data = randomImageData(); // testing
                // const data = bigIntToImageData();
                // const data = bigIntToImageData(imageIndex);

                const url = await imageDataToBlobURL(data);
                // await delay(1000)// testing
                return url
            })
                .then(url => {
                    setBlobURLs(bu => {
                        const next = [...bu];
                        next[rowIndex] = url;
                        return next;
                    });
                })
                .finally(() => { // skip step when url null flag is implementeds
                    setLoading(load => { const next = [...load]; next[rowIndex] = false; return next; });
                });

        }
        function delay(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        // Enqueue image generation
        Array.from({ length: 20 }).forEach((_, i) => {
            const imageIndex = BigInt(i);
            // const imageIndex = randomBigInt();
            enqueueIndexes(i, imageIndex)
        });

        // Cleanup: cancel all
        return () => {
            window.removeEventListener("scroll", onScroll);
            Array.from({ length: 20 }).forEach((_, i) => {
                queue.cancel(BigInt(i));
            });
        };
    }, []);

    return (
        <>
            <div className="carousel">
                <div className="carousel-track" ref={trackRef}>
                    {Array.from({ length: 20 }, (_, i) => (
                        <div className="carousel-slide" key={i}>
                            {loading[i] ? (
                                <ImageLoader />
                            ) : (
                                <img src={blobURLs[i]} alt={`Slide ${i + 1}`} />
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="dummy" />
        </>
    );
}

export default InfiniteScrollCarousel;
