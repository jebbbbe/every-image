import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import Navigation from "./components/navigation/Navigation.jsx"
import InfiniteScrollCarousel from "./components/InfiniteScrollCarousel.jsx"
import Footer from "./components/navigation/Footer.jsx"

createRoot(document.getElementById("root")).render(
    // <StrictMode>
    <>
        <Navigation />
        <InfiniteScrollCarousel />
        <Footer />
    </>
    // </StrictMode>
)
