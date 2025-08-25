import { constants } from "./constants"

export class ScrollCamera {
    constructor(track, dummy) {
        this.position = constants.startRow
        this.scrollPercentage = Number(constants.startRow / constants.absoluteMax)
        this.maxOnscreenImages = 4
        try {
            // try to disable scroll restoration
            history.scrollRestoration = "manual"
        } catch (e) {}
        this.track = track
        this.dummy = dummy

        this.trackIndex = 0
        this.trackScrollHeight = 0

        this.viewBounds = {
            count: undefined,
            height: undefined,
            usableRatio: undefined,
        }
        this.resize()
    }
    updateScroll(p) {
        this.scrollPercentage = p
        this.position = this.percentToBigIntRange()
    }
    updatePosition(bigint) {
        this.position = bigint
        this.scrollPercentage = this.bigIntToPercent()
    }
    percentToBigIntRange(p = this.scrollPercentage) {
        return (BigInt(Math.floor(p * 10_000_000_000)) * constants.absoluteMax) / 10_000_000_000n
    }
    bigIntToPercent(numerator = this.position, denominator = constants.absoluteMax, k = constants.absoluteMaxBitLength) {
        const shift = k > 53 ? BigInt(k - 53) : 0n
        const numScaled = Number(numerator >> shift)
        const denScaled = Number(denominator >> shift)
        return numScaled / denScaled
    }
    resize() {
        console.log("resize")
        this.viewHeight = this.getViewHeight()
        this.trackHeight = this.getTrackHeight()
        this.rowHeight = this.getRowHeight()
        this.dummyHeight = this.getDummyHeight()

        const rowCount = constants.rowCount
        this.rowsInView = Math.ceil(this.viewHeight / this.rowHeight)
        this.viewBounds.count = rowCount - this.rowsInView
        this.viewBounds.height = this.viewBounds.count * this.rowHeight
        this.viewBounds.usableRatio = this.viewBounds.height / this.trackHeight

        // mmust increase constants.rowCount if not enough in view...

        console.log("")
        console.log(this.viewHeight)
        console.log(this.rowsInView)
        console.log(rowCount)
        console.log(this.viewBounds)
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
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
        let pct = docHeight > 0 ? scrollTop / docHeight : 0
        if (pct > 0.999999) pct = 1
        console.log(pct)
    }
    setScroll(pct) {
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
        const scrollTop = Math.max(0, Math.min(1, pct)) * docHeight
        window.scrollTo({ top: scrollTop, behavior: "instant" }) // remove `behavior` for instant jump
    }
    setTrackAnimationDelay(p) {
        // animation should run from 0 to 1 second
        this.track.style.animationDelay = `-${p.toFixed(3)}s`
    }

    processWheelEvent(deltaY) {
        let positionShift = 0
        /*
            -1 
            0
            1
        */
        let trackScrollHeight = this.trackScrollHeight
        let trackIndex = this.trackIndex

        // from event deterrmine new height in range, adjust positionShift if we need to update the cameras position
        trackScrollHeight += deltaY
        if (trackScrollHeight < 0) positionShift = -1
        if (trackScrollHeight > this.viewBounds.height) positionShift = 1
        trackScrollHeight += this.viewBounds.height
        // if (trackScrollHeight > 2 * this.viewBounds.height) positionShift = 1
        trackScrollHeight %= this.viewBounds.height
        //percent and new index
        let p = trackScrollHeight / this.trackHeight
        trackIndex = Math.floor((p * this.trackHeight) / this.rowHeight)

        let indexDelta = 0
        let enqueueView = false
        let delta = 0

        //TODO
        // test with multi row deltas.
        // test with multi view deltas like move 10000000 pixels
        // simplify delta logic
        if (positionShift === 0) {
            delta = trackIndex - this.trackIndex
        } else if (positionShift === 1) {
            delta = this.viewBounds.count - this.trackIndex + trackIndex
        } else if (positionShift === -1) {
            delta = -(this.viewBounds.count + trackIndex - this.trackIndex)
        }

        let newPos = this.position + BigInt(delta * constants.colCount)

        if (newPos < constants.absoluteMin) {
            console.log("out of pos range")
            positionShift = 0
            trackScrollHeight = 0
            p = trackScrollHeight / this.trackHeight
            trackIndex = 0
            newPos = 0n
        }

        console.log({
            // p,
            // h:this.trackScrollHeight,
            e: deltaY,
            i: trackIndex,
            shift: positionShift,
            delta,
            newPos,
        })

        this.trackScrollHeight = trackScrollHeight
        this.trackIndex = trackIndex
        this.updatePosition(newPos)

        // console.log(this.position)

        // console.log(this.trackScrollHeight)
        // console.log(p)
        // console.log(idx, this.viewBounds.count)

        if (positionShift !== 0) {
            enqueueView = true
        }

        this.setTrackAnimationDelay(p)
        // if (enqueueView) {
        //     this.updatePosition(this.position + BigInt(indexDelta))
        // }
        return enqueueView // scrolling to outside current view
    }

    processScrollBarEvent(e) {
        if (e.deltaY === undefined) return
        const deltaY = e.deltaY
    }
}
