import "./Navigation.css"
// try svgr for inlining with react?
import searchIcon from '/assets/search.svg';
import descriptionIcon from '/assets/description.svg';
import codeIcon from '/assets/code.svg';
import settingsIcon from '/assets/settings.svg';

function Navigation() {
    return <>
        <header >
            <div class="row-box">
                <h1 class="title">EVERY IMAGE</h1>
                <nav class="icon-tray">
                    {/* <a id="play-button" alt="Play Icon" aria-label="Play Color Animation"></a> */}
                    {/* <a id="fullscreen-button" alt="Fullscreen Icon" aria-label="Enter FullScreen"></a> */}
                    {/* <a id="hide-text-button" alt="Hide Text Icon" aria-label="Hide Text"></a> */}
                    <a id="search-images" alt="Search Button" aria-label="Search">
                        <img src={searchIcon} alt="" />
                    </a>
                    <a id="desciption-button" target="_blank" rel="noopener noreferrer" href="https://jessebassett.com" alt="Desciption Icon" aria-label="Enter FullScreen">
                        <img src={descriptionIcon} alt="" />
                    </a>
                    <a id="code-button" target="_blank" rel="noopener noreferrer" href="https://github.com/jebbbbe/every-color" alt="Code Icon" aria-label="View Code Source">
                        <img src={codeIcon} alt="" />
                    </a>
                    <button id="openSettings" class="settings-btn" aria-label="Open Settings" alt="Settings Icon">
                        <img src={settingsIcon} alt="" />
                    </button>
                </nav>
            </div>
        </header>
    </>
}

export default Navigation
