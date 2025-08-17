import "./LoadingSkeleton.css"

function LoadingSkeleton({ additionalClasses }) {
    return <div className={"loading-skeleton " + additionalClasses}></div>
}

export default LoadingSkeleton
