import { useEffect, useRef, useState } from "react";
import { imageDataToBlobURL, randomImageData } from "../image/imageGenerator";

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

        return () => {
            window.removeEventListener("scroll", onScroll);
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
