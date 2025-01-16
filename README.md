# Linux GUI Command Helper App

This project is a React-based **GUI application** designed to run on Linux systems. It serves as a convenient interface for managing system commands, folder operations, Git repositories, and NPM configurations.

**Note:** _Electron.js is cross-platform tool._
## Purpose
The application acts as a developer-friendly tool that eliminates the need for manual command-line interactions for repetitive tasks like:

- **Managing folders and subfolders.**
- **Executing Git and NPM commands.**
- **Opening projects in VS Code.**
- **Fetching directories dynamically.**

---

## Key Features

### 1. Folder Operations
- **Select a Folder:**
  - Users can choose a folder from their Linux file system.
  - Displays the current folder path as a breadcrumb-style navigation.

- **List Subfolders:**
  - Dynamically fetches and displays subfolders within a selected directory.

- **Open in VS Code:**
  - Provides a button to open the currently selected folder directly in Visual Studio Code.

### 2. Git Integration
- Allows users to switch between **"Personal"** and **"Office"** Git configurations.
- Git operations can be linked to predefined paths or configurations based on user selection.

### 3. NPM Integration
- Manage `.npmrc` configurations dynamically using the "Personal" or "Office" modes.
- Supports package management actions such as fetching and manipulating NPM packages for specific projects.

### 4. Dynamic Folder Search
- Includes a **search bar** for filtering folders and subfolders in real-time.
- Provides separate search inputs for primary folders and their subfolders.

### 5. Status Monitoring
- Displays real-time status updates based on executed operations (e.g., folder fetching errors, successful VS Code launches).

---

## Code Highlights

### State Management
Uses `useState` hooks to manage application state, such as:

- Selected folder and path (`folderSelected`, `folderPath`).
- Folders and subfolders (`folders`, `subFolders`).
- Search query states (`folderSearchQuery`, `subFolderSearchQuery`).

Example:
```javascript
const [folderSelected, setFolderSelected] = useState("Documents");
const [folderPath, setFolderPath] = useState(folderSelected);
const [folders, setFolders] = useState([]);
const [subFolders, setSubFolders] = useState([]);
```

### IPC Communication
Leverages Electron's IPC API (`ElectronAPI`) for backend communication:

- Fetching folders: `ElectronAPI.getDocumentsFolders(folderSelected)`
- Opening VS Code: `ElectronAPI.openFolder({ folderPath: newFolderPath })`
- Handling `.npmrc`: `ElectronAPI.writeNpmRc(npmType)`

Example:
```javascript
const fetchFolders = async () => {
  try {
    const result = await window?.ElectronAPI?.getDocumentsFolders(folderSelected);
    setFolders(result);
    setFilteredFolders(result);
  } catch (error) {
    setStatus(`Error: Failed to fetch folders - ${error.message}`);
  }
};
```

### Folder Navigation and Interaction
Implements breadcrumb navigation to allow users to traverse directories visually:

```javascript
{folderPath.split("/").map((folder, index, arr) => {
  return (
    <pre onClick={() => makeTree(arr.slice(0, index + 1).join("/"))} key={folder}>
      {folder + " >"}
    </pre>
  );
})}
```

---

## Usage

1. **Select a Folder:**
   - Use the "Select Folder" button to choose a folder.
   - Displays its path and allows navigation through subfolders.

2. **Open in VS Code:**
   - Click "Open in VS Code" to launch the selected folder in the editor.

3. **Git and NPM Modes:**
   - Use the dropdowns to toggle between "Personal" and "Office" modes for Git and NPM configurations.

4. **Search Folders:**
   - Enter keywords in the search bars to filter folders and subfolders dynamically.

---

## Linux Compatibility
- Designed specifically for Linux systems.
- Uses native Linux paths and Electron for file and folder interactions.

---

## Future Enhancements

1. **Improved Error Handling:**
   - Provide detailed error messages for failed operations.

2. **Cross-Platform Support:**
   - Expand compatibility to Windows and macOS.

3. **Additional Features:**
   - Integrate with Docker for managing containers.
   - Add Git commit/push functionality directly from the GUI.

---

## Conclusion
This GUI application streamlines folder and project management on Linux, offering a visual alternative to complex command-line operations. By integrating Electron and React, it ensures a seamless experience for developers working in Git and Node.js environments.

