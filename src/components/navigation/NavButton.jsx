function NavButton({ src = undefined, className = undefined, id = undefined, alt = undefined, ariaLabel = undefined }) {
    return (
        <button id={id} className={className} alt={alt} aria-label={ariaLabel}>
            <img src={src} alt={alt} />
        </button>
    )
}

export default NavButton
