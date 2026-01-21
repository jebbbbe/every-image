import * as sync from "bucket-sync"
import { paths } from "./paths.js"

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
