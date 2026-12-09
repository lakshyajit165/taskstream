export const styles = {
	link: (active) => ({
		display: "block",
		width: { xs: "auto", lg: "100%" },
		flexShrink: 0,
		whiteSpace: { xs: "nowrap", lg: "normal" },
		textAlign: "left",
		cursor: "pointer",
		fontWeight: active ? 700 : 400,
		lineHeight: 1.4,
		py: 1,
		px: { xs: 1.5, lg: 0 },
		pl: { lg: 1.5 },
		color: active ? "primary.main" : "text.primary",
		// Only the selected section gets a border (accent colour); the others have none at all.
		// Padding is reduced by the border width so the text doesn't shift when the selection moves.
		...(active && {
			borderStyle: "solid",
			borderColor: "primary.main",
			borderWidth: 0,
			borderLeftWidth: { xs: 0, lg: 2 },
			borderBottomWidth: { xs: 2, lg: 0 },
			pl: { lg: "10px" },
			pb: { xs: "6px", lg: 1 },
		}),
		transition: "color 150ms ease, border-color 150ms ease",
		"&:hover": { color: "primary.main", textDecoration: "none" },
	}),

	nav: {
		width: { xs: "100%", lg: 250 },
		flexShrink: 0,
		// Pinned under the fixed app bar (56px on phones, 64px from sm up); a vertical rail on large screens.
		position: "sticky",
		top: { xs: 56, sm: 64, lg: 90 },
		zIndex: 2,
		display: "flex",
		flexDirection: { xs: "row", lg: "column" },
		gap: { xs: 0.5, lg: 0.5 },
		overflowX: { xs: "auto", lg: "visible" },
		p: 1.5,
		boxSizing: "border-box",
		scrollbarWidth: "none",
		"&::-webkit-scrollbar": { display: "none" },
	},

	content: {
		width: "100%",
		flex: { xs: "0 1 auto", lg: "1 1 0%" },
		minWidth: 0,
		p: { xs: 2, sm: 4 },
		boxSizing: "border-box",
	},

	section: { scrollMarginTop: { xs: 130, sm: 140, lg: 90 } },

	divider: { my: 4 },

	heading: { fontWeight: "bold", mb: 1 },

	introText: { mb: 3 },

	text: { mb: 2 },

	textAfter: { mt: 2 },

	callbackText: { mb: 2, overflowWrap: "anywhere" },

	list: { pl: 3 },

	externalLink: { display: "inline-block", mt: 2 },

	serverUrl: {
		p: 1.5,
		mt: 1,
		bgcolor: "action.hover",
		fontFamily: "monospace",
	},

	callbackUrl: {
		p: 1.5,
		bgcolor: "action.hover",
		fontFamily: "monospace",
		wordBreak: "break-all",
	},

	scopeCard: { p: 1.5 },

	code: { fontFamily: "monospace" },
};
