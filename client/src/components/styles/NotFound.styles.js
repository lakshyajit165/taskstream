export const styles = {
	root: {
		// 1. Enable Flexbox for alignment
		display: "flex",
		// 2. Set direction to column so items stack vertically
		flexDirection: "column",
		// 3. Vertically center the content
		justifyContent: "center",
		// 4. Horizontally center the content (for the Typography and image)
		alignItems: "center",
		// 5. Ensure the box takes up the full viewport height minus any header/footer
		//    (or 100% of its parent container, e.g., the DrawerMenu content area)
		minHeight: "80vh",
		px: 3,
		boxSizing: "border-box", // Adjust this value (e.g., 100vh, 80vh) based on your layout needs

		// Remove the redundant my: 4 style as centering handles the placement
	},
	// Plain DOM <img>, so this is a CSS style object (not sx)
	image: {
		maxWidth: "300px",
		marginBottom: "16px",
	},
	message: { textAlign: "center" },
};
