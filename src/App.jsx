import { useState, useEffect } from "react";
import useStore from "./store/store";
import FolderList from "./components/FolderList";
function App() {
	const [status, setStatus] = useState("");
	const [gitType, setGitType] = useState("Personal");
	const [npmType, sectNpmType] = useState("Personal");
	const [folderSelected, setFolderSelected] = useState("Documents");
	const [folderPath, setFolderPath] = useState(folderSelected);
	const [folders, setFolders] = useState([]);
	const [filteredFolders, setFilteredFolders] = useState([]);
	const [subFolders, setSubFolders] = useState([]);
	const [filteredSubFolders, setFilteredSubFolders] = useState([]);
	const [folderSearchQuery, setFolderSearchQuery] = useState("");
	const [subFolderSearchQuery, setSubFolderSearchQuery] = useState("");
	const { setPath } = useStore();
	const foldersList = ["Desktop", "Downloads", "Documents", "Music", "Pictures", "Videos"];
	const gitAndNpmType = ["Personal", "Office"];
	useEffect(() => {
		fetchFolders();
		resetSubFolderState();
	}, [folderSelected]);
	useEffect(() => {
		window?.ElectronAPI?.writeNpmRc(npmType);
	}, [npmType]);
	useEffect(() => {
		filterItems(folders, folderSearchQuery, setFilteredFolders);
	}, [folderSearchQuery, folders]);

	useEffect(() => {
		filterItems(subFolders, subFolderSearchQuery, setFilteredSubFolders);
	}, [subFolderSearchQuery, subFolders]);

	const fetchFolders = async () => {
		try {
			const result = await window?.ElectronAPI?.getDocumentsFolders(folderSelected);
			setFolders(result);
			setFilteredFolders(result);
		} catch (error) {
			setStatus(`Error: Failed to fetch folders - ${error.message}`);
		}
	};

	const resetSubFolderState = () => {
		setSubFolders([]);
		setFilteredSubFolders([]);
		setFolderSearchQuery("");
		setSubFolderSearchQuery("");
	};

	const filterItems = (items, query, setFiltered) => {
		setFiltered(items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())));
	};

	const selectFolder = async () => {
		const selectedPath = await window?.ElectronAPI?.selectFolder();
		if (selectedPath) setFolderPath(selectedPath);
	};

	const getFolder = async (folder) => {
		try {
			const result = await window?.ElectronAPI?.getDocumentsFolders(folder);
			setSubFolders(result);
			setFilteredSubFolders(result);
		} catch (error) {
			setStatus(`Error: Failed to fetch subfolders - ${error.message}`);
		}
	};

	const rightClicked = async (folder) => {
		setPath(folder.path);
		// Send the updated path to the main process using IPC
		// await window?.ElectronAPI?.updatePath(folder.path);
		await window?.ElectronAPI?.openPackageManager(folder.path);
		await window?.ElectronAPI?.sendDataToNpm(folder.path);
	};

	const openFolder = (newFolderPath) => {
		if (!newFolderPath) {
			alert("Please select a folder.");
			return;
		}
		window?.ElectronAPI?.openFolder({ folderPath: newFolderPath });
		window?.ElectronAPI?.onFolderOpened((event,response) => {
			console.log('opened folder:',response);
			setStatus(response?.error=='\n' ? "VS Code opened successfully!" : `${response?.error}`);
		});
	};
	function makeTree(folder) {
		setFolderPath(folder);
		if (folder == folderSelected) setSubFolders([]);
		else getFolder(folder);
	}

	return (
		<div className="app">
			<header className="header">
				<span style={{ width: "10%" }}>
					<button onClick={selectFolder} className="btn">
						Select Folder
					</button>
				</span>
				<span style={{ width: "78%",  display: "flex", flexWrap: "nowrap", gap: "10px", alignItems: "center" }}>
					<label style={{ width: "15%" }}>Current Location: </label>
					<span style={{ width: "85%", overflowX: "auto", display: "flex", flexWrap: "nowrap", gap: "10px", alignItems: "center" }}>
						{folderPath.split("/").map((folder, index, arr) => {
							return (
								<pre onClick={() => makeTree(arr.slice(0, index + 1).join("/"))} key={folder}>
									{folder + " >"}
								</pre>
							);
						})}
					</span>
				</span>
				{/* <input type="text" value={folderPath} onChange={(e) => loadDataDebounced(e)} /> */}
				<span style={{ width: "12%" }}>
					<button onClick={() => openFolder(folderPath)} className="btn">
						Open in VS Code
					</button>
				</span>
			</header>

			<div className="status">
				<h3>Status:</h3>
				<pre>{status}</pre>
			</div>

			<div className="folder-selector">
				<select defaultValue={folderSelected} onChange={(e) => setFolderSelected(e.target.value)} className="dropdown">
					{foldersList.map((folder) => (
						<option key={folder}>{folder}</option>
					))}
				</select>
				<label>Git</label>
				<select defaultValue={gitType} onChange={(e) => setGitType(e.target.value)} className="dropdown">
					{gitAndNpmType.map((folder) => (
						<option key={folder}>{folder}</option>
					))}
				</select>
				<label>Npm</label>
				<select defaultValue={npmType} onChange={(e) => sectNpmType(e.target.value)} className="dropdown">
					{gitAndNpmType.map((folder) => (
						<option key={folder}>{folder}</option>
					))}
				</select>
			</div>

			<div className="folder-container">
				<FolderList
					title={`Folders in ${folderSelected}`}
					items={filteredFolders}
					searchQuery={folderSearchQuery}
					onSearchChange={setFolderSearchQuery}
					onSingleClick={(path) => {
						setFolderPath(path);
						getFolder(path);
					}}
					onDoubleClick={(path) => openFolder(path)}
					onRightClick={(folder) => rightClicked(folder)}
				/>

				<FolderList
					title={`Sub Folders in ${folderSelected}`}
					items={filteredSubFolders}
					searchQuery={subFolderSearchQuery}
					onSearchChange={setSubFolderSearchQuery}
					onSingleClick={(path) => {
						setFolderPath(path);
						getFolder(path);
					}}
					onDoubleClick={(path) => openFolder(path)}
					onRightClick={(folder) => rightClicked(folder)}
				/>
			</div>
		</div>
	);
}

export default App;
