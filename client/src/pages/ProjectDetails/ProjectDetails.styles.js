import { common } from "../../styles/common.styles.js";

export const styles = {
	loadingContainer: common.detailLoadingContainer,
	loading: { display: "flex", justifyContent: "center", mt: 4 },
	notFound: common.detailNotFound,
	notFoundImg: common.detailNotFoundImg,
	notFoundText: { textAlign: "center" },
	tagList: { flexWrap: "wrap", gap: 1 },
	tagChip: { bgcolor: "brand.bandBorder", color: "brand.onBand", borderRadius: 1 },
	paper: common.paperShrinkable,
	descriptionLabel: { fontWeight: 700, letterSpacing: "0.08em" },
	description: {
		mb: 3,
		// --- General Markdown Styling Fixes ---
		"& *": {
			// Ensure all content wraps properly
			wordBreak: "break-word",
			overflowWrap: "break-word",
		},
		"& ul, & ol": {
			ml: 0,
			paddingLeft: "20px",
		},
		"& img": {
			// Make images responsive
			maxWidth: "100%",
			height: "auto",
			display: "block",
		},
		// --- FIX FOR LINKS (<a> tags) ---
		"& a": {
			textDecoration: "none",
			// Use primary color for visibility on a detail page
			color: (theme) => theme.palette.primary.main,
			cursor: "pointer",
		},
		// Ensure no underline appears on hover/focus/visited/active
		"& a:hover, & a:focus, & a:visited, & a:active": {
			textDecoration: "none",
			color: (theme) => theme.palette.primary.main, // Slightly darker on hover
		},
		// --- END FIX ---
	},
	divider: { mb: 2 },
	dueDate: { mb: 3 },
	actions: { display: "flex", gap: 2 },
	dialog: common.detailDialog,
	dialogActions: common.detailDialogActions,
};
