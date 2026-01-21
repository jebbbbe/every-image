import "./buttons.css"

function NavLink({ src = undefined, id = undefined, alt = undefined, ariaLabel = undefined, target = undefined, rel = undefined, href = undefined }) {
    return (
        <a id={id} alt={alt} aria-label={ariaLabel} target={target} rel={rel} href={href}>
            <img src={src} alt={alt} />
        </a>
    )
}

export default NavLink
