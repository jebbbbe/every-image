import { useEffect, useRef, useState } from "react"
import { constants } from "../constants"
import { bigIntToImageData, imageDataToBlobURL, randomImageData } from "../image/imageGenerator.js"

function InfiniteScrollCarousel() {

    const [blobURL, setBlobURL] = useState(undefined);
    const trackRef = useRef(null);

    useEffect(() => {
    const track = trackRef.current;

    // 1) Read CSS var for animation time
    const rootStyles = getComputedStyle(document.documentElement);
    const animTimeStr = rootStyles.getPropertyValue("--animation-time").trim();
    const durationSec = parseFloat(animTimeStr); // e.g. "20s" → 20

    // Pause the CSS animation so we can scrub manually:
    track.style.animationPlayState = "paused";

    // 2) Map scroll → animation scrub
    function updateCarousel() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        let pct = docHeight > 0 ? scrollTop / docHeight : 0;

        // repeating the sequence indefinitely:
        const repeat = 1_000_000;
        pct = (pct * repeat) % 1;

        // negative delay moves the paused animation to the desired frame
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
    updateCarousel(); // initialize on mount

    // 3) Optional: reduce wheel scroll globally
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

    // 👇 Async logic separated in an IIFE
    (async () => {
        // const imageDataArray = bigIntToImageData(constants.absoluteMax);
        const imageDataArray = randomImageData();
        const url = await imageDataToBlobURL(imageDataArray);
        console.log(constants.absoluteMax);
        console.log(imageDataArray);
        setBlobURL(url); // Use state instead of a variable
    })();

    return () => {
        window.removeEventListener("scroll", onScroll);
    };
}, []);

    return (
        <>
            <div className="carousel">
                <div className="carousel-track" ref={trackRef}>
                    {/* 20 slides as before */}
                    {Array.from({ length: 20 }, (_, i) => (
                        <div className="carousel-slide" key={i}>
                            {/* Slide {i + 1} */}
                            <img src={blobURL}></img>
                        </div>
                    ))}
                </div>
            </div>
            {/* Dummy content to enable scrolling */}
            <div className="dummy" />
        </>
    )
}

export default InfiniteScrollCarousel
