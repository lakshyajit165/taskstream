export const styles = {
	paper: { minWidth: 0, overflow: "hidden" },
	toolbar: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", p: { xs: 2, sm: 3 }, borderBottom: 1, borderColor: "divider" },
	searchField: { flex: "1 1 260px", minWidth: { xs: "100%", sm: 240 } },
	addButton: { width: 40, height: 40, flexShrink: 0, border: 1, borderColor: "divider", borderRadius: 1 },
	filterButton: { minWidth: 40, minHeight: 40, border: 1, borderColor: "divider", borderRadius: 1 },
	loading: { display: "flex", justifyContent: "center", py: 8 },
	emptyState: { py: { xs: 4, sm: 6 }, px: 2, textAlign: "center" },
	emptyStateImg: { maxWidth: "300px", width: "100%", marginBottom: "16px" },
	emptyStateTitle: { fontWeight: 600, mb: 0.75 },
	listItem: { listStyle: "none", borderBottom: 1, borderColor: "divider", "&:last-of-type": { borderBottom: 0 } },
	listItemButton: { px: { xs: 2, sm: 3 }, py: { xs: 1.75, sm: 2.25 }, alignItems: "flex-start", "&:hover": { bgcolor: "brand.rowHover" } },
	projectContent: { flex: 1, minWidth: 0 },
	projectHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1.5, flexWrap: "wrap" },
	projectTitle: { fontWeight: 600, lineHeight: 1.35, overflowWrap: "anywhere", minWidth: 0 },
	dueDateChip: { flexShrink: 0, borderRadius: 1 },
	tagList: { flexWrap: "wrap", gap: 0.75, mt: 1.25 },
	tagChip: { borderRadius: 1 },
	pagination: { display: "flex", justifyContent: "center", p: 2, borderTop: 1, borderColor: "divider" },
	description: {
		typography: "body1",
		overflow: "hidden",
		textOverflow: "ellipsis",
		display: "-webkit-box",
		WebkitLineClamp: 2,
		WebkitBoxOrient: "vertical",
		mt: 0.5,
		"& p": { m: 0 },
		"& h1, & h2, & h3, & h4, & h5, & h6": { m: 0, fontSize: "inherit" },

		// --- FIX: Prevent Horizontal Scroll for all content ---
		"& *": {
			// General rule for all descendants to help with wrapping
			wordBreak: "break-word",
			overflowWrap: "break-word",
		},
		"& ul, & ol": {
			// Specifically for lists to ensure they don't overflow
			ml: 0,
			paddingLeft: "20px",
		},
		"& img": {
			// Make images responsive within the container
			maxWidth: "100%",
			height: "auto",
			display: "block",
		},
		// Increased specificity to ensure link styling applies
		"& a": {
			// Ensure text decoration is removed across all states
			textDecoration: "none",
			// Set the link color
			color: (theme) => theme.palette.text.primary,
			cursor: "pointer",
		},
		// Explicitly cover hover, focus, and visited states to ensure no underline appears
		"& a:hover, & a:focus, & a:visited, & a:active": {
			textDecoration: "none",
			color: (theme) => theme.palette.text.primary,
		},
		// --- END FIX ---
	},
	filterSectionTitleFirst: { mt: 1, mb: 1, fontWeight: "bold" },
	filterSectionTitle: { mb: 1, fontWeight: "bold" },
	datePickerRow: { display: "flex", gap: 2, mb: 2 },
	datePicker: { flexGrow: 1 },
	filterTagList: { flexWrap: "wrap", rowGap: 1.5, columnGap: 1.5 },
	dialogActions: {
		justifyContent: "flex-start",
		padding: "16px 24px", // Standard MUI padding (slightly cleaner than 25px)
	},
};
