// import { StrictMode } from 'react'
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
// "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
// "vite && wait-on http://localhost:5173 && electron .",
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PackageManager from "./PackageManager.jsx";
createRoot(document.getElementById("root")).render(
	window.ElectronAPI ? (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<App />} />
				<Route path="/npm" element={<PackageManager />} />
			</Routes>
		</BrowserRouter>
	) : (
		<h3>ElectronAPI not working</h3>
	)
);
