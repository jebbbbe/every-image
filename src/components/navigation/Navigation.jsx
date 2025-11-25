import "./Navigation.css"
import "./SettingsModal.css"
// try svgr for inlining with react?
import searchIcon from "/assets/search.svg"
import cameraIcon from "/assets/camera.svg"
import descriptionIcon from "/assets/description.svg"
import codeIcon from "/assets/code.svg"
import settingsIcon from "/assets/settings.svg"

import React, { cache as reactCache, useState } from "react";
import NavIcon from "./buttons/NavIcon"
import NavLink from "./buttons/NavLink"
import NavButton from "./buttons/NavButton"
import { constants, selectedImages, camera, cache, queue, initCache } from "../../main"
import {  bijectionOptions } from "../../constants.js"
// import { selectedImages } from "../../imageGen/selectedImages.js"

function Navigation() {
    const [isModalHidden, setIsModalHidden] = useState(true)
    const [imageWidth, setImageWidth] = useState(constants.imageWidth)
    const [imageHeight, setImageHeight] = useState(constants.imageHeight)
    const [bijectionType, setBijectionType] = useState(constants.bijectionType)
    const handleWidthChange = async (e) => {
        const value = e.target.value
        setImageWidth(value)
        // console.log("Width:", value)
        constants.imageWidth = value
        await generalUpdate()
    }
    const handleHeightChange = async (e) => {
        const value = e.target.value
        setImageHeight(value)
        // console.log("Height:", value)
        constants.imageHeight = value
        await generalUpdate()
    }
    const handleBijectionChange = async (e) => {
        const value = e.target.value
        setBijectionType(value)
        // console.log("Bijection:", value)
        constants.bijectionType = value
        await generalUpdate()
    }

    async function generalUpdate() {
        console.log("update from settings...")
        // on settings change we need too: 
        // update constant values
        console.log("update constants")
        constants.updateSettings()
        // generate new selected image list
        console.log("update selectedImages")
        await selectedImages.genBigInts()
        // clear the task queue
        console.log("update queue")
        queue.clear() // ensure this actually clears job queue....
        // clear the cache
        console.log("update cache")
        cache.maxEntries = constants.maxEntries
        cache.clear()
        // add defaults to cache..
        console.log("update cache defaults")
        initCache()
        // update cameraPosition from either percent or something...?
        console.log("update camera + dom")
        camera.resetCamera()
    }


    function logImage() {
        console.log("logImage")
    }
    function logWebcam() {
        console.log("logwebcam")
    }
    function logSettings() {
        setIsModalHidden(false)
    }

    return (
        <>
            <header>
                <div className="row-box">
                    <h1 className="title">EVERY IMAGE</h1>
                    <nav className="icon-tray">
                        {/* <NavIcon src={searchIcon} id="search-images" alt="Search Button" aria-label="Search" onClick={logImage} /> */}
                        {/* <NavIcon src={cameraIcon} id="search-webcam" alt="Search with camera Button" aria-label="Search with camera" onClick={logWebcam} /> */}
                        <NavLink
                            src={descriptionIcon}
                            id="desciption-button"
                            target="_blank"
                            rel="noopener noreferrer"
                            href="https://jessebassett.com"
                            alt="Desciption Icon"
                            aria-label="Enter FullScreen"
                        />
                        <NavLink
                            src={codeIcon}
                            id="code-button"
                            target="_blank"
                            rel="noopener noreferrer"
                            href="https://github.com/jebbbbe/every-color"
                            alt="Code Icon"
                            aria-label="View Code Source"
                        />
                        <NavButton
                            src={settingsIcon}
                            id="openSettings"
                            // className="settings-btn"
                            aria-label="Open Settings"
                            alt="Settings Icon"
                            onClick={logSettings}
                        />
                    </nav>
                </div>
            </header>
            <div className={`modal ${isModalHidden ? "hidden" : ""}`}>
                <div className="modal-content">
                    <span className="close-modal" onClick={() => setIsModalHidden(true)}>
                        &times;
                    </span>
                    <p className="modal-title">SETTINGS</p>
                    <div className="settings-container">
                        {/* WIDTH SLIDER */}
                        <form className="settings-form">
                            <label htmlFor="widthSlider">Width: {imageWidth}</label>
                            <input id="widthSlider" type="range" min="0" max="64" value={imageWidth} onChange={handleWidthChange} />
                        </form>
                        {/* HEIGHT SLIDER */}
                        <form className="settings-form">
                            <label htmlFor="heightSlider">Height: {imageHeight}</label>
                            <input id="heightSlider" type="range" min="0" max="64" value={imageHeight} onChange={handleHeightChange} />
                        </form>
                        {/* BIJECTION DROPDOWN */}
                        <form className="settings-form">
                            <label htmlFor="bijectionSelect">Bijection</label>
                            <select id="bijectionSelect" value={bijectionType} onChange={handleBijectionChange}>
                                {Object.entries(bijectionOptions).map(([key, value]) => (
                                    <option key={key} value={key}>
                                        {value}
                                    </option>
                                ))}
                            </select>
                        </form>
                        <p> RGBA </p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Navigation
