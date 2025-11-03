import "./buttons.css"

function NavButton({ src = undefined, className = "", id = undefined, alt = undefined, ariaLabel = undefined, onClick = () => {} }) {
    return (
        <button id={id} className={ "settings-btn " + className} alt={alt} aria-label={ariaLabel} onClick={onClick}>
            <img src={src} alt={alt} />
        </button>
    )
}

export default NavButton
