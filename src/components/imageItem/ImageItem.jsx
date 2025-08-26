import "./ImageItem.css"
import LoadingSkeleton from "../loader/LoadingSkeleton.jsx"
import React, { useEffect, useRef, useState } from "react"

const verbose = false
const statusLoading = "loading"
const statusLoaded = "loaded"
const statusError = "error"

function ImageItem({ src = undefined, alt = undefined, blobLoading = true, index = -1 }) {
    const [staus, setStatus] = useState(statusLoading)

    useEffect(() => {
        // set to loading when src changes
        // console.log(i, "src changed") // debug
        setStatus(statusLoading)
        // unsure if this is correct...
        /*
            blob loading -------------
            src loading               -------
            error                           *
            severy thign seems to work, i would rules out any bugs from happening
            // can we get rid of the loading array by watching the src?... maybe not how do we laod early then?
        
        */
        // }, [src, blobLoading])
    }, [blobLoading])

    if (verbose) {
        useEffect(() => {
            // set to loading when src changes
            console.log(index, staus)
        }, [staus])
    }

    let loaderClass = ""
    // let loaderClass = "is-hidden"
    // let loaderClass = "is-error"
    let imgClass = "is-hidden"
    // let imgClass = ""

    if (staus === statusLoading || blobLoading) {
        loaderClass = ""
        imgClass = "is-hidden"
    } else if (staus === statusLoaded) {
        loaderClass = "is-hidden"
        imgClass = ""
    } else if (staus === statusError) {
        imgClass = "is-hidden"
        loaderClass = "is-error"
    }

    return (
        <div className="carousel-item">
            <div className="carousel-card">
                <LoadingSkeleton additionalClasses={loaderClass} />
                <img
                    /* logic to get theloading state when we have blob and load state for img*/
                    src={src}
                    alt={alt}
                    className={"carousel-img " + imgClass}
                    onLoad={() => setStatus(statusLoaded)}
                    onError={() => setStatus(statusError)}
                />
            </div>
        </div>
    )
}

export default ImageItem
