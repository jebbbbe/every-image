import { constants } from "./constants"
const verbose = false
export class ScrollCamera {
    constructor(track, dummy) {
        this.position = constants.startRow
        this.scrollPercentage = Number(constants.startRow / constants.absoluteMax)
        try {
            // try to disable scroll restoration
            history.scrollRestoration = "manual"
        } catch (e) {}
        this.track = track
        this.dummy = dummy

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
        // this.debugHighlight()
    }
    percentToBigIntRange(p = this.scrollPercentage) {
        return (BigInt(Math.floor(p * 10_000_000_000)) * constants.absoluteMax) / 10_000_000_000n
    }
    bigIntToPercent(
        numerator = this.position,
        denominator = constants.absoluteMax,
        k = constants.absoluteMaxBitLength
    ) {
        const shift = k > 53 ? BigInt(k - 53) : 0n
        const numScaled = Number(numerator >> shift)
        const denScaled = Number(denominator >> shift)
        return numScaled / denScaled
    }
    resize() {
        this.viewHeight = this.getViewHeight()
        this.trackHeight = this.getTrackHeight()
        this.rowHeight = this.getRowHeight()
        this.dummyHeight = this.getDummyHeight()

        const rowCount = constants.rowCount
        this.rowsInView = Math.ceil(this.viewHeight / this.rowHeight)
        this.viewBounds.count = rowCount - this.rowsInView
        this.viewBounds.height = this.viewBounds.count * this.rowHeight
        this.viewBounds.usableRatio = this.viewBounds.height / this.trackHeight
    }

    getViewHeight() {
        return window.innerHeight
    }
    getTrackHeight() {
        return this.track.getBoundingClientRect().height
    }
    getRowHeight() {
        return this.track.getBoundingClientRect().height / constants.rowCount
    }
    getDummyHeight() {
        return this.dummy.getBoundingClientRect().height
    }

    getScroll() {
        const scrollTop = window.scrollY
        const docHeight =
            document.documentElement.scrollHeight - document.documentElement.clientHeight
        let pct = docHeight > 0 ? scrollTop / docHeight : 0
        if (pct > 0.999999) pct = 1
        return pct
    }
    setScroll(pct) {
        const docHeight =
            document.documentElement.scrollHeight - document.documentElement.clientHeight
        const scrollTop = Math.max(0, Math.min(1, pct)) * docHeight
        window.scrollTo({ top: scrollTop, behavior: "instant" }) // remove `behavior` for instant jump
    }
    alignRow() {
        this.processWheelEvent(-this.getFloorTrackHeightDelta())
    }
    getEndRowOffest() {
        // return BigInt(constants.colCount * (this.rowsInView - 1) - 1)
        return this.slideIndex + this.rowsInView - 1
        // return this.slidePosIdx + this.rowsInView -1
    }
    setTrackAnimationDelay(p) {
        // animation should run from 0 to 1 second
        this.track.style.animationDelay = `-${p}s`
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
        console.log(deltaY)
        console.log(trackScrollHeight)
        console.log(this.trackScrollHeight)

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

        let newPos = this.position + BigInt(delta * constants.colCount)
        console.log({ prev: this.position, new: newPos, s:positionShift})
        if (newPos < constants.absoluteMin) {
            console.log("less than pos range")
            positionShift = 0
            trackScrollHeight = 0
            p = 0 //trackScrollHeight / this.trackHeight
            slideIndex = 0
            newPos = 0n
            this.showAllRows()
        } else if (newPos >= this.maxScroll) {
            console.log("more than pos range")
            // newPos = constants.absoluteMax
            // trackScrollHeight = this.trackScrollHeight
            // slideIndex = this.slideIndex
            // newPos = this.maxScroll
            // p = trackScrollHeight / this.trackHeight
            // p = this.trackScrollHeight / this.trackHeight
            // positionShift = 0
            // // newPos = 0n
            // positionShift = 0
            newPos = this.maxScroll
            slideIndex = this.viewBounds.count - 1
            trackScrollHeight = slideIndex * this.rowHeight
            p = trackScrollHeight / this.trackHeight
            /*
            // set to zero instead..?
            trackScrollHeight = 0
            //positionShift = 0
            p = 0 //trackScrollHeight / this.trackHeight
            slideIndex = 0
            newPos = this.maxScroll
            this.hideRows(this.rowsInView - 1)
            */
        } else if (newPos > this.maxScrollInView) { // max could be in view
            // HIDE MAX
            // clamp scroll
            console.log("WEWNIUVB")
             this.hideRows(this.viewBounds.count + this.rowsInView - 2) // this might not work in all cases...

            // this.hideRows()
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
        this.slidePosIdx = this.slideIndex * constants.colCount
        this.updatePosition(newPos)
        this.setTrackAnimationDelay(p)

        // if (
        //     this.position - BigInt(this.slidePosIdx) >
        //     constants.absoluteMax - BigInt(this.viewBounds.count * constants.colCount)
        // ) {
        //     this.hideRows(this.viewBounds.count + this.rowsInView - 2)
        // } else {
        //     this.showAllRows()
        // }

        let enqueueView = false
        if (positionShift !== 0) {
            enqueueView = true
        }
        console.log({
            pos: this.position,
            row: this.slideIndex,
            s: this.trackScrollHeight,
        })
        return enqueueView
    }

    processScrollBarEvent(e) {
        if (e.deltaY === undefined) return
        const deltaY = e.deltaY
    }

    getMaxScroll() {
        this.maxScroll = constants.absoluteMax - BigInt((this.rowsInView - 1) * constants.colCount) + 1n
        this.maxScrollInView = constants.absoluteMax - BigInt(constants.rowCount * constants.colCount)
        return this.maxScroll
    }
    setStartState() {
        console.log("set Start State")
        this.position = 0n
        this.slideIndex = 0
        this.slidePosIdx = this.slideIndex * constants.colCount
        this.trackScrollHeight = 0
        this.setTrackAnimationDelay(0)
        this.showAllRows()
        this.updatePosition()
    }
    setEndState() {
        // this.position = this.maxScroll
        // this.slideIndex = 0
        // this.slidePosIdx = this.slideIndex * constants.colCount
        // this.trackScrollHeight = 0
        // this.setTrackAnimationDelay(0)
        // this.hideRows(this.rowsInView - 1) // this.hideRows(this.slideIndex + this.rowsInView - 1)
        // this.updatePosition()
        this.position = this.maxScroll
        this.slideIndex = this.viewBounds.count - 1
        this.slidePosIdx = this.slideIndex * constants.colCount
        this.trackScrollHeight = this.slideIndex * this.rowHeight
        const p = this.trackScrollHeight / this.trackHeight
        this.setTrackAnimationDelay(p)
        this.hideRows(this.viewBounds.count + this.rowsInView - 2) // this.hideRows(this.slideIndex + this.rowsInView - 1)
        this.updatePosition()
    }
}
