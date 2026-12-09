export const styles = {
	icon: (color) => ({ mr: 1, color }),

	message: { display: "flex", alignItems: "center", minWidth: 0, gap: 1 },

	messageText: { minWidth: 0, whiteSpace: "normal", overflowWrap: "anywhere" },

	content: (severity) => ({
		// Apply fixed width (or minWidth/maxWidth range)
		width: {
			xs: "calc(100vw - 32px)",
			sm: "400px",
		},
		maxWidth: "calc(100vw - 32px)",
		boxSizing: "border-box",
		borderLeft: 4,
		borderLeftColor: `${severity === "success" ? "success" : severity === "error" ? "error" : "info"}.main`,
		display: "flex",
		flexWrap: "nowrap",
		alignItems: "center",
		"& .MuiSnackbarContent-message": {
			flex: "1 1 0%",
			minWidth: 0,
			padding: "8px 0",
		},
		"& .MuiSnackbarContent-action": {
			display: "flex",
			alignItems: "center",
			alignSelf: "center",
			flex: "0 0 auto",
			marginLeft: 1,
		},
	}),
};
