import * as sync from "bucket-sync"
import { paths } from "./paths.js"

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
