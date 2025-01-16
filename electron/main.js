import { app, BrowserWindow, ipcMain, dialog } from "electron";
import { fileURLToPath } from "url";
import path from "path";
import { readdir } from "fs/promises";
import os from "os";
import { exec as exe } from "child_process";
import { writeFileSync } from "fs";
import { gitNpmTypes } from "./utils/data.js";
import { promisify } from "util";
const exec = promisify(exe);

function getCurrentWindow() {
	const focusedWindow = BrowserWindow.getFocusedWindow();
	if (focusedWindow) {
		console.log("Focused Window:", focusedWindow.id);
		return focusedWindow;
	} else {
		console.log("No window is currently focused.");
		return null;
	}
}
// import { createRequire } from "node:module";

// const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.env.APP_ROOT = path.join(__dirname, "..");
console.log("🚀 -> file: main.js:16 -> process.env.APP_ROOT:", process.env.APP_ROOT);

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
export const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
export const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;

// Helper function for resolving paths
const resolvePath = (relativePath) => path.join(os.homedir(), relativePath.trim());

let mainWindow;
let npmWindow;

// Function to create the main window
const createMainWindow = () => {
	mainWindow = new BrowserWindow({
		width: 800,
		height: 600,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			contextIsolation: true,
			nodeIntegration: true,
			enableRemoteModule: false
		},
		icon: path.join(process.env.VITE_PUBLIC, "help.png")

		// icon: path.join(__dirname, "./help.png") // Use a .png for Linux
	});
	console.log("🚀 -> file: main.js:32 -> createMainWindow -> __dirname:", __dirname);

	// Open DevTools only in development
	if (VITE_DEV_SERVER_URL) {
		mainWindow.webContents.openDevTools();
	}

	// Remove menu and maximize window
	mainWindow.removeMenu();
	mainWindow.maximize();

	//  if (VITE_DEV_SERVER_URL) {
	// 	mainWindow.loadURL(VITE_DEV_SERVER_URL);
	//  } else {
	// 	// mainWindow.loadFile('dist/index.html')
	// 	mainWindow.loadFile(path.join(RENDERER_DIST, "index.html"));
	//  }
	const startURL = VITE_DEV_SERVER_URL ? VITE_DEV_SERVER_URL : `file://${path.join(__dirname, "../dist/index.html")}`;

	console.log("🚀 -> file: main.js:72 -> createMainWindow -> startURL:", startURL);
	// mainWindow.loadURL(startURL);
	if (process.env.NODE_ENV === "development") {
		mainWindow.loadURL(VITE_DEV_SERVER_URL); // during development
	} else {
		mainWindow.loadURL("https://office-helper.netlify.app/");
		// mainWindow.loadURL(
		// 	format({
		// 		pathname: path.join(__dirname, "../dist/index.html"), // Adjust path if needed
		// 		protocol: "file:",
		// 		slashes: true
		// 	})
		// );
	}
	console.log("🚀 -> file: main.js:38 -> createMainWindow -> process.env.NODE_ENV:", process.env.NODE_ENV);
	// mainWindow.loadFile(startURL);

	mainWindow.on("closed", () => {
		mainWindow = null;
	});
};

// Handle folder selection
ipcMain.handle("select-folder", async () => {
	return errorHandler(async () => {
		const result = await dialog.showOpenDialog(mainWindow, {
			properties: ["openDirectory"]
		});
		return result.filePaths[0].replaceAll(os.homedir(), "") || null;
	});
});

// Open folder in VS Code
ipcMain.on("open-folder", (event, { folderPath }) => {
	errorHandler(() => {
		const resolvedPath = resolvePath(folderPath);
		const openCommand = `code "${resolvedPath}"`;
		commandExecutorResponder("folder-opened", openCommand);
	});
});

// Get folders from a directory
ipcMain.handle("get-documents-folders", async (event, directory) => {
	console.log("🚀 -> file: main.js:249 -> ipcMain.handle -> directory:", directory);
	return errorHandler(async () => {
		const documentsPath = resolvePath(directory);
		const files = await readdir(documentsPath, { withFileTypes: true });
		return files.filter((file) => file.isDirectory()).map((folder) => ({ name: folder.name, path: `${directory}/${folder.name}` }));
	});
});

// Open the NPM manager window
ipcMain.on("open-npm-manager", (event, data) => {
	npmWindow = new BrowserWindow({
		width: 850,
		height: 630,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			contextIsolation: true,
			nodeIntegration: false,
			enableRemoteModule: false
		}
	});
	npmWindow.removeMenu();
	npmWindow.webContents.openDevTools();
	npmWindow.loadURL("http://localhost:5173/npm");

	npmWindow.on("closed", () => {
		npmWindow = null;
	});

	npmWindow.webContents.once("did-finish-load", () => {
		npmWindow.setTitle("Git and Package Manager");
		npmWindow.webContents.send("data-from-main", data);
	});
});

async function commandExecutorResponder(whichEvent, command) {
	console.log(whichEvent, command);
	const window = getCurrentWindow()?.id == 1 ? mainWindow : npmWindow;
	// Helper function to send response
	function sendResponse(error, stdout, stderr) {
		const response = {
			error: (error?.message || "") + "\n" + (stderr || ""),
			stdout: stdout || null
		};
		console.log("🚀 -> Response:", response);
		window?.webContents.send(whichEvent, response);
	}

	try {
		// Execute the command asynchronously
		await exec(command, (error, stdout, stderr) => {
			sendResponse(error, stdout, stderr);
		});
	} catch (error) {
		// Send unexpected exceptions
		sendResponse(error, null, null);
	}
}
// Git branch check
ipcMain.on("branch-check", (event, projectPath) => {
	errorHandler(() => {
		const resolvedPath = resolvePath(projectPath);
		const command = `cd "${resolvedPath}" && git branch --show-current && git branch -r`;
		commandExecutorResponder("project-branches", command);
	});
});
ipcMain.on("merge-branch-exe", (event, branchs) => {
	errorHandler(() => {
		const resolvedPath = resolvePath(branchs.path);
		const command = `cd "${resolvedPath}" && git checkout ${branchs.branchMerge} && git merge ${branchs.defaultBranch}`;
		console.log("🚀 -> file: main.js:164 -> errorHandler -> command:", command);
		commandExecutorResponder("merged-branch-exe", command);
	});
});

// Install or uninstall NPM packages
ipcMain.on("install-packages", (event, data) => {
	errorHandler(() => {
		const resolvedPath = resolvePath(data.path);
		const command = `cd "${resolvedPath}" && npm cache clean --force && npm ${data.action} ${data.packages}`;
		commandExecutorResponder("packages-installed", command);
	});
});

// Pull code from Git
ipcMain.on("pull-code", (event, data) => {
	errorHandler(() => {
		const resolvedPath = resolvePath(data.path);
		const command = `cd "${resolvedPath}" && git checkout ${data.branch} && git pull origin ${data.branch}`;
		commandExecutorResponder("pull-code-status", command);
	});
});

// Write .npmrc file
ipcMain.on("write-npmrc", (event, type) => {
	errorHandler(() => {
		const npmrcContent = gitNpmTypes[type].replace(/\t/g, "");
		const npmrcPath = resolvePath(".npmrc");
		writeFileSync(npmrcPath, npmrcContent);
	});
});

function errorHandler(callback) {
	try {
		return callback();
	} catch (error) {
		console.error(error);
		throw error;
	}
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
// app.on('window-all-closed', () => {
//   if (process.platform !== 'darwin') {
//     app.quit()
//     win = null
//   }
// })

// app.on('activate', () => {
//   // On OS X it's common to re-create a window in the app when the
//   // dock icon is clicked and there are no other windows open.
//   if (BrowserWindow.getAllWindows().length === 0) {
//     createWindow()
//   }
// })

app.on("ready", createMainWindow);
