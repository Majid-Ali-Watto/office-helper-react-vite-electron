const useDebounce = (func, delay) => {
	let timeout = null;

	return (...args) => {
		if (timeout) clearTimeout(timeout);

		timeout = setTimeout(() => {
			console.log("timeout", ...args);
			func(...args);
		}, delay);
	};
};

export default useDebounce;
