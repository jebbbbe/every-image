import "./Navigation.css"
// try svgr for inlining with react?
import searchIcon from "/assets/search.svg"
import cameraIcon from "/assets/camera.svg"
import descriptionIcon from "/assets/description.svg"
import codeIcon from "/assets/code.svg"
import settingsIcon from "/assets/settings.svg"

import NavIcon from "./NavIcon"
import NavButton from "./NavButton"

function Navigation() {
    return (
        <>
            <header>
                <div className="row-box">
                    <h1 className="title">EVERY IMAGE</h1>
                    <nav className="icon-tray">
                        <NavIcon src={searchIcon} id="search-images" alt="Search Button" aria-label="Search" />
                        <NavIcon src={cameraIcon} id="search-webcam" alt="Search with camera Button" aria-label="Search with camera" />
                        <NavIcon src={descriptionIcon} id="desciption-button" target="_blank" rel="noopener noreferrer" href="https://jessebassett.com" alt="Desciption Icon" aria-label="Enter FullScreen" />
                        <NavIcon src={codeIcon} id="code-button" target="_blank" rel="noopener noreferrer" href="https://github.com/jebbbbe/every-color" alt="Code Icon" aria-label="View Code Source" />
                        <NavButton src={settingsIcon} id="openSettings" className="settings-btn" aria-label="Open Settings" alt="Settings Icon" />
                    </nav>
                </div>
            </header>
        </>
    )
}

export default Navigation
