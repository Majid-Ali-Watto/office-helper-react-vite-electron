import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("ElectronAPI", {
	selectFolder: () => ipcRenderer.invoke("select-folder"),
	openFolder: (data) => ipcRenderer.send("open-folder", data),
	getDocumentsFolders: (data) => ipcRenderer.invoke("get-documents-folders", data),
	onFolderOpened: (callback) => ipcRenderer.on("folder-opened", callback),
	projectBranches: (callback) => ipcRenderer.on("project-branches", callback),
	packagesInstalled: (callback) => ipcRenderer.on("packages-installed", callback),
	pullCode: (data) => ipcRenderer.send("pull-code", data),
	pullCodeStatus: (callback) => ipcRenderer.on("pull-code-status", callback),
	openPackageManager: (data) => ipcRenderer.send("open-npm-manager", data),

	sendDataToNpm: (data) => ipcRenderer.send("send-data-to-npm", data),
	installPackages: (data) => ipcRenderer.send("install-packages", data),

	onDataFromMain: (callback) => ipcRenderer.on("data-from-main", callback),
	checkBranch: (branch) => ipcRenderer.send("branch-check", branch),
	writeNpmRc: (type) => ipcRenderer.send("write-npmrc", type),
	mergeBranchExe: (data) => ipcRenderer.send("merge-branch-exe", data),
	mergedBranchExe: (callback) => ipcRenderer.on("merged-branch-exe", callback)
});

console.log("Preload script loaded");
