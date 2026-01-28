import * as sync from "bucket-sync"
import { paths } from "./paths.js"

// remove rendered content from CDN
export async function remove() {
    await sync.removeObject({
        remotePath: paths.json.dst,
        verbose: true,
        recursive: true,
    })
    await sync.removeObject({
        remotePath: paths.rendered.dst,
        verbose: true,
        recursive: true,
    })
}

// upload rendered content to CDN
export async function upload() {
    sync.uploadFolder({
        localPath: paths.json.src,
        remotePath: paths.json.dst,
        isPublic: true,
        verbose: true,
        override: true,
    })
    sync.uploadFolder({
        localPath: paths.rendered.src,
        remotePath: paths.rendered.dst,
        isPublic: true,
        verbose: true,
        override: true,
    })
}

// upload sample images to CDN
export async function uploadSamples() {
    sync.uploadFolder({
        localPath: paths.samples.src,
        remotePath: paths.samples.dst,
        isPublic: false,
        verbose: true,
        override: true,
    })
}
export async function removeRemoteSamples() {
    await sync.removeObject({
        remotePath: paths.samples.dst,
        verbose: true,
        recursive: true,
    })
}
