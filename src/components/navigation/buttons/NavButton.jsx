function NavButton({ src = undefined, className = undefined, id = undefined, alt = undefined, ariaLabel = undefined, onClick = () => {} }) {
    return (
        <button id={id} className={className} alt={alt} aria-label={ariaLabel} onClick={onClick}>
            <img src={src} alt={alt} />
        </button>
    )
}

export default NavButton
