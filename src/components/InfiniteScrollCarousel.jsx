import React, { useEffect, useRef, useState } from "react";
import { imageDataToBlobURL, randomImageData } from "../image/imageGenerator";
import CacheManager from "./CacheManager";
import ImageTaskQueue from "./ImageTaskQueue";

// Rough storage calc: 32x32 RGBA = 4KB per image; 20 MB budget => ~5120 entries
const BYTES_PER_IMAGE = 32 * 32 * 4;
const MAX_STORAGE_BYTES = 20 * 1024 * 1024;
const MAX_ENTRIES = Math.floor(MAX_STORAGE_BYTES / BYTES_PER_IMAGE);

// Singleton cache and queue
const cache = new CacheManager(MAX_ENTRIES);
const queue = new ImageTaskQueue({ maxConcurrency: navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4, cacheManager: cache });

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

        /*
        // Generate different images for each slide
        Array.from({ length: 20 }).forEach(async (_, i) => {
            const imageData = randomImageData(); // Or a function that uses `i`
            const blobURL = await imageDataToBlobURL(imageData);
            setBlobURLs(prev => {
                const newURLs = [...prev];
                newURLs[i] = blobURL;
                return newURLs;
            });
            setLoading(prev => {
                const newLoading = [...prev];
                newLoading[i] = false;
                return newLoading;
            });
        });
        */

        function enqueueIndexes(imageIndex, rowIndex) {
            // Mark loading immediately
            // maybe swap url to null??
            setLoading(load => {
                const next = [...load]; next[rowIndex] = true; return next;
            });

            queue.enqueue(imageIndex, async signal => {
                console.log(`Enqueue image ${rowIndex}, loading state was`, loading[rowIndex]);
                const data = randomImageData(); // testing
                // const data = randomImageData(imageIndex); 
                // generate a Blob URL then fetch its blob
                const tempUrl = await imageDataToBlobURL(data);
                const blob = await fetch(tempUrl).then(res => res.blob());
                URL.revokeObjectURL(tempUrl);
                return blob;
            })
                .then(url => {
                    setBlobURLs(bu => {
                        const next = [...bu];
                        next[rowIndex] = url;
                        // console.log(url)
                        return next;
                    });
                })
                .finally(() => { // skip step when url null flag is implementeds
                    setLoading(load => { const next = [...load]; next[rowIndex] = false; return next; });
                });

        }



        // Enqueue image generation
        Array.from({ length: 20 }).forEach((_, i) => {
            const idx = BigInt(i);
            enqueueIndexes(i, idx)
            /*
            // Mark loading immediately
            setLoading(load => {
                const next = [...load]; next[i] = true; return next;
            });

            queue.enqueue(idx, async signal => {
                console.log(`Enqueue image ${i}, loading state was`, loading[i]);
                const data = randomImageData();
                // const data = randomImageData(idx);
                // generate a Blob URL then fetch its blob
                const tempUrl = await imageDataToBlobURL(data);
                const blob = await fetch(tempUrl).then(res => res.blob());
                URL.revokeObjectURL(tempUrl);
                return blob;
            })
                .then(url => {
                    setBlobURLs(bu => {
                        const next = [...bu];
                        next[i] = url;
                        // console.log(url)
                        return next;
                    });
                })
                .finally(() => {
                    setLoading(load => { const next = [...load]; next[i] = false; return next; });
                });
            */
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
                                <div className="loading-spinner">Loading...</div> // You can style this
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
