import { create } from "zustand";

const useStore = create((set) => ({
	path: null,
	setPath: (folderPath, callback) => {
		set({ path: folderPath });
		if (callback) callback();
	},
}));

export default useStore;
