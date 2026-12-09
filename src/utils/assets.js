export const isDev = import.meta.env ? import.meta.env.DEV : false
// Vite serves public/ at the root in dev.
export const assetBase = (!isDev && import.meta.env ? import.meta.env.VITE_ASSET_BASE || "" : "").replace(/\/+$/, "")

export async function loadGeneratedJson(filename) {
    // Local generation scripts also use the bijections, outside Vite.
    if (!import.meta.env) {
        const fsModule = "node:fs/promises"
        const { readFile } = await import(/* @vite-ignore */ fsModule)
        return JSON.parse(await readFile(new URL(`../../public/generated/${filename}`, import.meta.url), "utf8"))
    }

    const url = `${assetBase}/generated/${filename}`
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Failed to load ${url}: ${response.status} ${response.statusText}`)
    }
    return response.json()
}
