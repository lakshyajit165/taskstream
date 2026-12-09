// Styles shared by more than one component. Components reference these from their own `<Name>.styles.js`.

export const common = {
	paperPadded: { p: { xs: 2, sm: 4 } },
	formDescriptionHeader: { display: "flex", justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 1, flexWrap: "wrap", mb: 1 },
	formTabs: {
		minHeight: 36,
		"& .MuiTabs-indicator": { height: 2, borderRadius: 1 },
		"& .MuiTab-root": { minHeight: 36, minWidth: 64, px: 1, color: "text.secondary", textTransform: "none" },
		"& .MuiTab-root.Mui-selected": { color: "primary.main", fontWeight: 600 },
	},
	formDescriptionFooter: { position: "absolute", top: "calc(100% + 2px)", left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 },
	paperShrinkable: { p: { xs: 2, sm: 4 }, minWidth: 0 },
	authRoot: {
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		minHeight: "85vh",
		bgcolor: "background.default",
		px: 1,
	},
	authCard: {
		px: { xs: 2, sm: 4 },
		pb: 4,
		pt: 0,
		width: "100%",
		maxWidth: { xs: "100%", sm: 500 },
	},
	authTitle: { pt: 2, my: 2, fontWeight: "bold" },
	authErrorCollapse: { position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 1 },
	authStack: {
		justifyContent: "center",
		gap: { xs: 6, sm: 12 },
		p: 2,
		mx: "auto",
	},
	authEmailField: { position: "relative", mt: 2, mb: 4 },
	authErrorText: { m: 0, lineHeight: "14px", whiteSpace: "nowrap" },
	authOauthButton: {
		color: "text.primary",
		borderColor: "divider",
		textTransform: "none",
		"&:hover": {
			borderColor: "text.primary",
			backgroundColor: "action.hover",
		},
	},
	detailLoadingContainer: { maxWidth: { xs: 400, sm: 600 } },
	detailNotFound: {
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
		minHeight: "50vh", // Adjust this value (e.g., 100vh, 80vh) based on your layout needs

		// Remove the redundant my: 4 style as centering handles the placement
	},
	detailNotFoundImg: {
		maxWidth: "300px",
		marginBottom: "5px",
	},
	detailDialog: {
		"& .MuiPaper-root": {
			minWidth: "350px",
		},
	},
	detailDialogActions: {
		justifyContent: "flex-start",
		padding: "22px",
	},
};
