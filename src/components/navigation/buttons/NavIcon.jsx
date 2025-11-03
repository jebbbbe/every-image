import "./buttons.css"

function NavIcon({ src = undefined, id = undefined, alt = undefined, ariaLabel = undefined, target = undefined, rel = undefined, href = undefined, onClick = () => {} }) {
    return (
        <a id={id} alt={alt} aria-label={ariaLabel} target={target} rel={rel} href={href} onClick={onClick}>
            <img src={src} alt={alt} />
        </a>
    )
}

export default NavIcon
