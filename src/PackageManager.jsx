import { useState, useEffect, useRef } from "react";

function PackageManager() {
	// const [npmStatus, setNpmStatus] = useState("");
	const [receivedData, setReceivedData] = useState(null);
	const [branches, setBranches] = useState([]);
	const [defaultBranch, setDefaultBranch] = useState("");
	const [branchMerge, setBranchMerge] = useState("");
	const [pkgsStatus, setPkgsStatus] = useState("");
	const [megasets, setMegaSets] = useState(null);
	const [pkgsSelected, setPkgsSelected] = useState([]);
	const [otherPackages, setOtherPackages] = useState(null);
	const packages = ["@teresol-v2/ui-components", "@teresol-v2/usecase-hoc", "axios@0.26.1", "element-plus@2.1.8", "html-to-image@1.11.11", "html2canvas@1.4.1", "jspdf@2.5.1", "maska@1.5.0", "moment@2.29.3", "primeflex@3.3.0", "primeicons@6.0.1", "primevue@3.23.0", "v-mask@2.3.0", "v-viewer@3.0.13", "vee-validate@4.5.7", "viewerjs@1.11.6", "vue@3.0.0", "yup@0.32.11"];
	let path = useRef("");

	useEffect(() => {
		const handleDataFromMain = (event, data) => {
			setReceivedData(data);
			path.current = data;
			window?.ElectronAPI?.checkBranch(data);
		};

		window?.ElectronAPI?.onDataFromMain(handleDataFromMain);

		const getBranches = (event, data) => {
			console.log("🚀 -> file: PackageManager.jsx:26 -> getBranches -> data:", data);
			let activeBranch = data?.stdout?.split("\n")[0].trim();
			const branchList = data.stdout
				?.split("\n")
				?.slice(1)
				?.filter((branch) => !!branch && !branch?.includes("origin/HEAD")) // Remove empty strings
				?.map((branch) => branch.trim())
				.map((branch) => branch?.split("origin/").at(-1));
			if (branchList.length == 0 && !!activeBranch) {
				setBranches((prev) => [...prev, activeBranch]);
			} else setBranches(branchList);
			setBranchMerge(activeBranch);
			pullCode(activeBranch);
		};

		window?.ElectronAPI?.projectBranches(getBranches);
	}, []);
	if (!receivedData) {
		return <p>No folder selected. Please select a folder first.</p>;
	}
	function pullStatus(event, data) {
		setPkgsStatus((data?.error || "") + "\n" + (data?.stdout || ""));
	}
	function pullCode(branch) {
		setDefaultBranch(branch);
		window?.ElectronAPI?.pullCode({ branch, path: path.current });

		window?.ElectronAPI?.pullCodeStatus(pullStatus);
	}
	function getPackages(action, pkgs) {
		if (action === "uninstall") {
			if (Array.isArray(pkgs)) {
				return pkgs.map((pkg) => pkg.split("@")[0]);
			} else if (typeof pkgs === "string") {
				return pkgs
					.split(",")
					.map((pkg) => pkg.split("@")[0])
					.join(",");
			}
		} else if (typeof pkgs === "string" && action === "install") {
			return pkgs.replaceAll(",", " ");
		}

		return pkgs;
	}
	const openFolder = () => {
		if (!receivedData) {
			alert("Please select a folder.");
			return;
		}
		window?.ElectronAPI?.openFolder({ folderPath: receivedData });
		window?.ElectronAPI?.onFolderOpened((event,response) => {
		console.log("🚀 -> file: PackageManager.jsx:78 -> window?.ElectronAPI?.onFolderOpened -> response:", response);

			// setStatus(success ? "VS Code opened successfully!" : `Error: ${error}`);
		});
	};
	function packagesStatus(event, data) {
		setPkgsStatus((data?.error || "") + "\n" + (data?.stdout || ""));
	}
	async function performAction(action) {
		let res = megasets
			?.split(",")
			?.map((folder) => "@teresol-v2/mega-set" + folder)
			.join(" ");
		res ??= "";
		res += " " + getPackages(action, pkgsSelected)?.join(" ");
		res += " " + (getPackages(action, otherPackages) || "");
		if (res.trim()) {
			window?.ElectronAPI?.installPackages({ packages: res, path: receivedData, action });
			window?.ElectronAPI?.packagesInstalled(packagesStatus);
		} else alert("Please select a package to " + action);
	}
	const handleInstall = async () => {
		performAction("install");
	};

	const uninstallPackages = async () => {
		performAction("uninstall");
	};
	function addPackages(event) {
		const index = pkgsSelected.findIndex((p) => p == event.target.value);
		if (index == -1) setPkgsSelected((prev) => [...prev, event.target.value]);
		else setPkgsSelected((prev) => prev.filter((p) => p != event.target.value));
	}
	function mergeBranchExe() {
		try {
			window.ElectronAPI.mergeBranchExe({ defaultBranch, branchMerge, path: receivedData });
			window.ElectronAPI.mergedBranchExe((event, data) => {
				setPkgsStatus((data?.error || "") + "\n" + (data?.stdout || ""));
			});
		} catch (error) {
			setPkgsStatus(error.message);
		}
	}

	return (
		<div className="npm-manager">
			<div className="npm-left">
				{/* <p className="npm-status">{npmStatus}</p> */}
				<input onDoubleClick={openFolder} onChange={(event) => setReceivedData(event.target.value)} className="npm-received-data" type="text" value={receivedData} />
				<div className="npm-actions">
					<button className="npm-button" onClick={handleInstall}>
						Install Packages
					</button>
					<button className="npm-button" onClick={uninstallPackages}>
						Unistall Packages
					</button>
					<button className="npm-button">Push</button>
					<button className="npm-button">Pull</button>
					<button className="npm-button">Clone</button>
				</div>
				<span style={{ display: "flex", justifyContent: "space-between" }}>
					<select className="branch-selector" value={defaultBranch} onChange={(e) => pullCode(e.target.value)}>
						{branches?.map((branch, index) => (
							<option key={index} value={branch}>
								{branch}
							</option>
						))}
					</select>

					<select className="branch-selector" value={branchMerge} onChange={(e) => setBranchMerge(e.target.value)}>
						{branches?.map((branch, index) => (
							<option key={index} value={branch}>
								{branch}
							</option>
						))}
					</select>
					<button className="npm-button" onClick={() => mergeBranchExe()}>
						Merge
					</button>
				</span>

				<hr />
				<div style={{ overflowX: "auto" }}>
					<pre>{pkgsStatus}</pre>
				</div>
			</div>
			<div className="npm-right">
				<div className="package-list">
					{packages.map((pkg) => (
						<div key={pkg} className="package-item">
							<input onChange={addPackages} type="checkbox" id={pkg} value={pkg} name={pkg} />
							<label htmlFor={pkg}>{pkg}</label>
						</div>
					))}
				</div>
				<label htmlFor="mega-sets" className="textarea-label">
					MegaSets e.g 241,242,243
				</label>
				<textarea placeholder="123,124,125" onChange={(event) => setMegaSets(event.target.value || null)} id="mega-sets" cols={30} rows={5} className="textarea-input"></textarea>

				<label htmlFor="other-packages" className="textarea-label">
					Other Packages
				</label>
				<textarea placeholder="chakra-ui, electron, react-router-dom" onChange={(event) => setOtherPackages(event.target.value || null)} id="mega-sets" cols={30} rows={5} className="textarea-input"></textarea>
			</div>
		</div>
	);
}

export default PackageManager;
