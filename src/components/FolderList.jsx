import PropTypes from "prop-types";

export default function FolderList({ title, items, searchQuery, onSearchChange, onSingleClick, onDoubleClick, onRightClick }) {
	return (
		<div className="folder-list">
			<span className="search-bar">
				<h4>{title}</h4>
				<input type="search" placeholder={`Search ${title.toLowerCase()}...`} value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} />
			</span>
			<div>
				{items.length > 0 ? (
					<ul>
						{items.map((folder, index) => (
							<li className="folder-item" key={index} onDoubleClick={() => onDoubleClick(folder.path)} onContextMenu={() => onRightClick(folder)}>
								<div className="folder-item-content" onClick={() => onSingleClick(folder.path)}>
									<span>{folder.name}</span>
								</div>
							</li>
						))}
					</ul>
				) : (
					<p>No items found.</p>
				)}
			</div>
		</div>
	);
}

// PropTypes validation
FolderList.propTypes = {
	title: PropTypes.string.isRequired,
	items: PropTypes.arrayOf(
		PropTypes.shape({
			name: PropTypes.string.isRequired,
			path: PropTypes.string.isRequired
		})
	).isRequired,
	searchQuery: PropTypes.string.isRequired,
	onSearchChange: PropTypes.func.isRequired,
	onSingleClick: PropTypes.func.isRequired,
	onDoubleClick: PropTypes.func.isRequired,
	onRightClick: PropTypes.func.isRequired
};
