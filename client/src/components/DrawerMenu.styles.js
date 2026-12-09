const drawerWidth = 240;

export const styles = {
	root: { display: "flex", minHeight: "100vh", bgcolor: "background.default", overflowX: "clip" },

	menuButton: { mr: 2 },

	title: { fontWeight: 700, letterSpacing: "-0.01em" },

	avatar: {
		ml: "auto",
		width: 36,
		height: 36,
		fontSize: "0.9rem",
		fontWeight: "bold",
		color: "brand.onAccent",
		bgcolor: "brand.accent",
	},

	drawer: {
		"& .MuiDrawer-paper": {
			width: drawerWidth,
			display: "flex",
			flexDirection: "column",
		},
	},

	drawerHeader: { justifyContent: "space-between", bgcolor: "brand.bar", color: "brand.onBar", borderBottom: 1, borderColor: "brand.barBorder" },

	drawerBody: { flexGrow: 1 },

	dialog: {
		"& .MuiPaper-root": {
			minWidth: "350px",
		},
	},

	dialogActions: {
		justifyContent: "flex-start",
		padding: "22px",
	},

	main: { flexGrow: 1, minWidth: 0 },
};
