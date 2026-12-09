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
import SettingSlider from "./sliders/SettingSlider.jsx"
import SettingsInputSlider from "./sliders/SettingsInputSlider.jsx"
import { constants, selectedImages, camera, cache, queue, initCache } from "../../main"
import { bijectionOptions } from "../../imageGen/options.js"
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
        // await generalUpdate()
    }
    const handleHeightChange = async (e) => {
        const value = e.target.value
        setImageHeight(value)
        // console.log("Height:", value)
        constants.imageHeight = value
        // await generalUpdate()
    }
    const handleBijectionChange = async (e) => {
        const value = e.target.value
        setBijectionType(value)
        // console.log("Bijection:", value)
        constants.bijectionType = value
        // await generalUpdate()
    }
    const closeModal = async (e) => {
        console.log("close settings")
        setIsModalHidden(true)
        await generalUpdate() // we can update only here, instead of when interacting with the sliders.
    }

    async function generalUpdate() {
        console.log("///////////////////////////////////////////////")
        console.log("update from settings...")
        // on settings change we need too: 
        // update constant values
        console.log("update constants")
        constants.updateSettings()
        console.log(constants)
        // generate new selected image list
        console.log("update selectedImages")
        await selectedImages.genBigInts()
        console.log(selectedImages)
        // clear the task queue
        console.log("update queue")
        queue.clear() // ensure this actually clears job queue....
        console.log(queue)
        // clear the cache
        console.log("update cache")
        cache.maxEntries = constants.maxEntries
        cache.clear()
        console.log(cache)
        // add defaults to cache..
        console.log("update cache defaults")
        initCache()
        console.log(cache)
        // update cameraPosition from either percent or something...?
        console.log("update camera + dom")
        camera.updateScroll()
        camera.resetCamera()
        console.log(camera)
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
                        {/* <NavIcon
                            src={searchIcon}
                            id="search-images"
                            alt="Search Button"
                            aria-label="Search"
                            onClick={logImage} 
                        /> */}
                        {/* <NavIcon
                            src={cameraIcon}
                            id="search-webcam"
                            alt="Search with camera Button"
                            aria-label="Search with camera"
                            onClick={logWebcam} 
                        /> */}
                        <NavLink
                            src={descriptionIcon}
                            id="desciption-button"
                            target="_blank"
                            rel="noopener noreferrer"
                            href="https://jessebassett.com"
                            // href="https://jessebassett.com/every-image"
                            alt="Desciption Icon"
                            aria-label="Enter FullScreen"
                        />
                        <NavLink
                            src={codeIcon}
                            id="code-button"
                            target="_blank"
                            rel="noopener noreferrer"
                            // href="https://github.com/jebbbbe/every-color"
                            href="https://github.com/jebbbbe/every-color.com"
                            alt="Code Icon"
                            aria-label="View Code Source"
                        />
                        {/* <NavButton
                            src={settingsIcon}
                            id="openSettings"
                            // className="settings-btn"
                            aria-label="Open Settings"
                            alt="Settings Icon"
                            onClick={logSettings}
                        /> */}
                    </nav>
                </div>
            </header>
            <div className={`modal ${isModalHidden ? "hidden" : ""}`}>
                <div className="modal-background" onClick={closeModal}></div>
                <div className="modal-content">
                    <span className="close-modal" onClick={closeModal}>
                        &times;
                    </span>
                    <p className="modal-title">SETTINGS</p>
                    <div className="settings-container">
                        <SettingsInputSlider
                            label="Width"
                            value={imageWidth}
                            min={3}
                            max={64*2}
                            onChange={handleWidthChange}
                        />
                        <SettingsInputSlider
                            label="Height"
                            value={imageHeight}
                            min={3}
                            max={64*2}
                            onChange={handleHeightChange}
                        />
                        {/* BIJECTION DROPDOWN */}
                        <form className="settings-form">
                            <label htmlFor="bijectionSelect">Bijection</label>
                            <select id="bijectionSelect" value={bijectionType} onChange={handleBijectionChange}>
                                {Object.entries(bijectionOptions).map(([key, value]) => (
                                    <option key={key} value={key}>
                                        {value.title}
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
