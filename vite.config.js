// import { defineConfig } from 'vite'
// import path from 'node:path'
// import electron from 'vite-plugin-electron/simple'
// import react from '@vitejs/plugin-react'

// // https://vitejs.dev/config/
// export default defineConfig({
// 	base: "./", // Ensures relative paths in the build output
// 	build: {
// 		outDir: "dist"
// 	},
// 	plugins: [
// 		react(),
// 		electron({
// 			main: {
// 				// Shortcut of `build.lib.entry`.
// 				entry: "electron/main.js"
// 			},
// 			preload: {
// 				// Shortcut of `build.rollupOptions.input`.
// 				// Preload scripts may contain Web assets, so use the `build.rollupOptions.input` instead `build.lib.entry`.
// 				input: path.join(__dirname, "electron/preload.js")
// 			},
// 			// Ployfill the Electron and Node.js API for Renderer process.
// 			// If you want use Node.js in Renderer process, the `nodeIntegration` needs to be enabled in the Main process.
// 			// See 👉 https://github.com/electron-vite/vite-plugin-electron-renderer
// 			renderer:
// 				process.env.NODE_ENV === "test"
// 					? // https://github.com/electron-vite/vite-plugin-electron-renderer/issues/78#issuecomment-2053600808
// 					  undefined
// 					: {}
// 		})
// 	]
// });


import { defineConfig } from "vite";
import path from "path";
import electron from "vite-plugin-electron/simple";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, "..");

// https://vitejs.dev/config/
export default defineConfig({
	base: "./", // Ensures relative paths in the build output
	build: {
		outDir: "dist", // Output directory for renderer build
		emptyOutDir: true // Clean the output directory before building
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src") // Optional: Alias for easier imports
		}
	},
	plugins: [
		react(),
		electron({
			main: {
				// Entry point for the Electron Main process
				entry: "electron/main.js"
			},
			preload: {
				// Entry point for the Preload script
				input: path.join(__dirname, "electron/preload.js")
			},
			renderer:
				process.env.NODE_ENV === "test"
					? // Avoid plugin interference during tests
					  undefined
					: {}
		})
	]
});
