const verbose = false

export class ScrollCamera {
    constructor(constants) {
        this.constants = constants
        this.footerHeight = 0
    }
    setRefs(track, dummy, footer) {
        this.position = this.constants.startRow
        this.scrollPercentage = Number(this.constants.startRow / this.constants.absoluteMax)
        try {
            // try to disable scroll restoration
            history.scrollRestoration = "manual"
        } catch (e) {}
        this.track = track
        this.dummy = dummy
        this.footer = footer

        this.slideIndex = 0
        this.slidePosIdx = 0
        this.trackScrollHeight = 0

        this.viewBounds = {
            count: undefined,
            height: undefined,
            usableRatio: undefined,
        }
        this.resize()
        this.rowsWhereHidden = false
        this.maxScrollInView
        this.maxScroll = this.getMaxScroll()
    }
    resetCamera() {
        console.log("reset Cam")
        if (this.onResetFn) {
            // set from InfiniteScrollCarousel.jsx,
            this.onResetFn()
        }
        this.getMaxScroll()
    }
    updateScroll(p = this.getScroll()) {
        this.scrollPercentage = p
        if (p === 1) {
            console.log("fin")
        }
        this.position = this.percentToBigIntRange()
    }
    updatePosition(bigint = this.position) {
        this.position = bigint
        this.scrollPercentage = this.bigIntToPercent()
        this.updateFooter()
        // this.debugHighlight()
    }
    percentToBigIntRange(p = this.scrollPercentage) {
        return (BigInt(Math.floor(p * 10_000_000_000)) * this.constants.absoluteMax) / 10_000_000_000n
    }
    bigIntToPercent(numerator = this.position, denominator = this.constants.absoluteMax, k = this.constants.absoluteMaxBitLength) {
        const shift = k > 53 ? BigInt(k - 53) : 0n
        const numScaled = Number(numerator >> shift)
        const denScaled = Number(denominator >> shift)
        return numScaled / denScaled
    }
    resize() {
        const wasAtEnd = this.maxScroll !== undefined && this.position === this.maxScroll
        this.viewHeight = this.getViewHeight()
        this.trackHeight = this.getTrackHeight()
        this.rowHeight = this.getRowHeight()
        this.dummyHeight = this.getDummyHeight()
        this.footerHeight = this.footer?.offsetHeight ?? 0

        const rowCount = this.constants.rowCount
        this.rowsInView = Math.ceil(this.viewHeight / this.rowHeight)
        this.viewBounds.count = rowCount - this.rowsInView
        this.viewBounds.height = this.viewBounds.count * this.rowHeight
        this.viewBounds.usableRatio = this.viewBounds.height / this.trackHeight
        this.getMaxScroll()
        if (wasAtEnd) {
            this.showAllRows()
            this.setEndState()
            this.onResetFn?.()
        }
    }

    getViewHeight() {
        const header = document.querySelector("header")
        const headerHeight = header ? header.offsetHeight : 0
        return window.innerHeight - headerHeight
    }
    getTrackHeight() {
        return this.track.getBoundingClientRect().height
    }
    getRowHeight() {
        return this.track.getBoundingClientRect().height / this.constants.rowCount
    }
    getDummyHeight() {
        return this.dummy.getBoundingClientRect().height
    }

    getScroll() {
        const scrollTop = window.scrollY
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
        let pct = docHeight > 0 ? scrollTop / docHeight : 0
        if (pct > 0.999999) pct = 1
        return pct
    }
    setScroll(pct) {
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
        const scrollTop = Math.max(0, Math.min(1, pct)) * docHeight
        window.scrollTo({ top: scrollTop, behavior: "instant" }) // remove `behavior` for instant jump
    }
    alignRow() {
        this.processWheelEvent(-this.getFloorTrackHeightDelta())
    }
    getEndRowOffest() {
        // return BigInt(this.constants.colCount * (this.rowsInView - 1) - 1)
        return this.slideIndex + this.rowsInView - 1
        // return this.slidePosIdx + this.rowsInView -1
    }
    setTrackAnimationDelay(p) {
        // animation should run from 0 to 1 second
        this.track.style.animationDelay = `-${p}s`
        this.updateFooter()
    }
    updateFooter() {
        if (!this.footer) return
        if (this.position <= this.maxScrollInView) {
            if (this.footer.style.visibility === "visible") {
                this.footer.style.visibility = "hidden"
            }
            return
        }
        const cols = BigInt(this.constants.colCount)
        const remainingRows = (this.constants.absoluteMax - this.position + cols) / cols
        const visible = remainingRows > 0n && remainingRows <= BigInt(this.constants.rowCount - this.slideIndex)
        this.footer.style.visibility = visible ? "visible" : "hidden"
        if (visible) {
            const endRow = this.slideIndex + Number(remainingRows)
            this.footer.style.transform = `translateY(${endRow * this.rowHeight - this.trackScrollHeight}px)`
            this.showAllRows()
            this.hideRows(endRow)
        }
    }
    debugHighlight() {
        const track = document.querySelector(".carousel-track")
        const slides = track.children
        for (let i = 0; i < slides.length; i++) {
            if (i == this.slideIndex) {
                slides[i].style.backgroundColor = "red"
            } else {
                slides[i].style.backgroundColor = ""
            }
        }
    }
    hideRows(n) {
        // console.log("HIDE")
        const track = document.querySelector(".carousel-track")
        const slides = track.children
        for (let i = 0; i < slides.length; i++) {
            if (i >= n) {
                slides[i].classList.add("hidden-slide")
            }
        }
        this.rowsWhereHidden = true
    }
    showAllRows() {
        // console.log("SHOW")
        if (!this.rowsWhereHidden) return
        const track = document.querySelector(".carousel-track")
        const slides = track.children
        for (let i = 0; i < slides.length; i++) {
            slides[i].classList.remove("hidden-slide")
        }
        this.rowsWhereHidden = false
    }

    getFloorTrackHeightDelta() {
        return this.trackScrollHeight - this.slideIndex * this.rowHeight
    }

    processWheelEvent(deltaY = 0) {
        // Keep scrolling the final images and footer without wrapping the virtual track.
        if (this.position === this.maxScroll) {
            const nextHeight = this.trackScrollHeight + deltaY
            const rowTop = this.slideIndex * this.rowHeight
            if (nextHeight >= rowTop) {
                const endHeight = (this.slideIndex + this.rowsInView) * this.rowHeight + this.footerHeight - this.viewHeight
                this.trackScrollHeight = Math.min(nextHeight, endHeight)
                this.setTrackAnimationDelay(this.trackScrollHeight / this.trackHeight)
                return false
            }
        }
        let positionShift = 0
        let trackScrollHeight = this.trackScrollHeight
        let slideIndex = this.slideIndex

        // clamp
        // const range = this.viewBounds.height
        // const range = 1050
        const range = this.trackHeight
        deltaY = Math.min(deltaY, range)
        deltaY = Math.max(deltaY, -range)

        // from event deterrmine new height in range, adjust positionShift if we need to update the cam position
        trackScrollHeight += deltaY
        if (trackScrollHeight < 0) positionShift = -1
        if (trackScrollHeight > this.viewBounds.height) positionShift = 1
        trackScrollHeight += this.viewBounds.height
        trackScrollHeight %= this.viewBounds.height

        //percent and new index
        let p = trackScrollHeight / this.trackHeight
        slideIndex = Math.floor((p * this.trackHeight) / this.rowHeight)
        let delta = 0

        if (positionShift === 0) {
            delta = slideIndex - this.slideIndex
        } else if (positionShift === 1) {
            delta = this.viewBounds.count - this.slideIndex + slideIndex
        } else if (positionShift === -1) {
            delta = -(this.viewBounds.count - slideIndex + this.slideIndex)
        }

        let newPos = this.position + BigInt(delta * this.constants.colCount)

        if (newPos < this.constants.absoluteMin) {
            positionShift = 0
            newPos = 0n
            slideIndex = 0
            trackScrollHeight = 0
            p = 0 //trackScrollHeight / this.trackHeight
            this.showAllRows()
        } else if (newPos >= this.maxScroll) {
            const extraHeight = Number(newPos - this.maxScroll) / this.constants.colCount * this.rowHeight + trackScrollHeight - slideIndex * this.rowHeight
            positionShift = 1
            newPos = this.maxScroll
            slideIndex = this.viewBounds.count - 1
            trackScrollHeight = Math.min(
                slideIndex * this.rowHeight + extraHeight,
                (slideIndex + this.rowsInView) * this.rowHeight + this.footerHeight - this.viewHeight,
            )
            p = trackScrollHeight / this.trackHeight
            this.hideRows(this.viewBounds.count + this.rowsInView - 1)
        } else if (newPos > this.maxScrollInView) {
            this.hideRows(this.viewBounds.count + this.rowsInView - 1) // this might not work in all cases...
        } else {
            this.showAllRows()
        }

        verbose ??
            console.log({
                // p,
                // h:this.trackScrollHeight,
                e: deltaY,
                i: slideIndex,
                shift: positionShift,
                delta,
                newPos,
            })

        this.trackScrollHeight = trackScrollHeight
        this.slideIndex = slideIndex
        this.slidePosIdx = this.slideIndex * this.constants.colCount
        this.updatePosition(newPos)
        this.setTrackAnimationDelay(p)
        let enqueueView = false
        if (positionShift !== 0) {
            enqueueView = true
        }
        return enqueueView
    }

    processScrollBarEvent(e) {
        if (e.deltaY === undefined) return
        const deltaY = e.deltaY
    }

    getMaxScroll() {
        this.maxScroll = this.constants.absoluteMax - BigInt(this.rowsInView * this.constants.colCount) + 1n
        this.maxScrollInView = this.constants.absoluteMax - BigInt(this.constants.rowCount * this.constants.colCount)
        return this.maxScroll
    }
    setStartState() {
        this.position = 0n
        this.slideIndex = 0
        this.slidePosIdx = this.slideIndex * this.constants.colCount
        this.trackScrollHeight = 0
        this.setTrackAnimationDelay(0)
        this.showAllRows()
        this.updatePosition()
    }
    setEndState() {
        this.position = this.maxScroll
        this.slideIndex = this.viewBounds.count - 1
        this.slidePosIdx = this.slideIndex * this.constants.colCount
        this.trackScrollHeight = (this.slideIndex + this.rowsInView) * this.rowHeight + this.footerHeight - this.viewHeight
        this.setTrackAnimationDelay(this.trackScrollHeight / this.trackHeight)
        this.hideRows(this.viewBounds.count + this.rowsInView - 1)
        this.updatePosition()
    }
}
