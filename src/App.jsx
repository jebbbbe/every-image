import "./App.css"
import Navigation from "./components/navigation/Navigation.jsx"
import InfiniteScrollCarousel from "./components/InfiniteScrollCarousel.jsx"
import Footer from "./components/navigation/Footer.jsx"

function App() {
    return (
        <>
            <Navigation />
            <InfiniteScrollCarousel />
            <Footer />
        </>
    )
}

export default App
