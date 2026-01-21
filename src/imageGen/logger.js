export class AverageLogger {
    constructor() {
        this.count = 0
        this.average = 0
    }
    addSample(x) {
        this.count++
        this.average += (x - this.average) / this.count
    }
    log() {
        console.log(this.average)
    }
}
