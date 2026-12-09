import * as sync from "bucket-sync"
import { paths } from "./paths.js"

// Rendered Build Content
export async function deleteBuild() {
    await sync.removeObject({
        remotePath: paths.generated.dst,
        verbose: true,
        recursive: true,
    })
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
export async function uploadBuild() {
    await sync.uploadFolder({
        localPath: paths.generated.src,
        remotePath: paths.generated.dst,
        isPublic: true,
        verbose: true,
        override: true,
    })
    await sync.uploadFolder({
        localPath: paths.json.src,
        remotePath: paths.json.dst,
        isPublic: true,
        verbose: true,
        override: true,
    })
    await sync.uploadFolder({
        localPath: paths.rendered.src,
        remotePath: paths.rendered.dst,
        isPublic: true,
        verbose: true,
        override: true,
    })
}

// Sample Images
export async function uploadSamples() {
    await sync.uploadFolder({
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
export async function downloadSamples() {
    await sync.downloadObject({
        localPath: paths.samples.src,
        remotePath: paths.samples.dst,
        verbose: true,
        recursive:true,
        overwrite:true,
    })
}
