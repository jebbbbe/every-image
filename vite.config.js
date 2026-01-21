import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const fullReloadAlways = {
    name: "full-reload-always",
    handleHotUpdate({ server }) {
        server.ws.send({ type: "full-reload" })
        return [] // Return an empty array to prevent default HMR
    },
}

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), fullReloadAlways],
    build: {
        outDir: "./build", // Ensure the output is still in `dist`
        emptyOutDir: true,
        target: "esnext",
    },
    esbuild: {
        target: "esnext",
    },
})
