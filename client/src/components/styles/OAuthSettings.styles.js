export const styles = {
	header: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 },
	headerText: { minWidth: 0 },
	headerSubtitle: { mt: 0.5 },
	masterSwitch: { mr: 0, flexShrink: 0 },
	loading: { py: 3 },
	divider: { my: 3 },
	sectionLabel: { fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1.5 },
	providerGroup: { mt: 1 },
	providerButton: { py: 1.25, fontWeight: 600 },
	providerIcon: { mr: 1 },
	gitlabIcon: { marginRight: 8 },
	connectionGrid: { display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2.5, mt: 1.5, alignItems: "start" },
	serverField: { gridColumn: { sm: "1 / -1" }, minWidth: 0 },
	field: { minWidth: 0 },
	saveRow: { display: "flex", justifyContent: "flex-start" },
	dialogActions: {
		justifyContent: "flex-start",
		padding: "22px",
	},

	// Styled-component rule set for the iOS-style switch; takes the theme.
	iosSwitch: (theme) => ({
		width: 42,
		height: 26,
		padding: 0,

		"& .MuiSwitch-switchBase": {
			padding: 0,
			margin: 2,
			transitionDuration: "300ms",

			"&.Mui-checked": {
				transform: "translateX(16px)",
				color: "#fff",

				"& + .MuiSwitch-track": {
					backgroundColor: theme.palette.primary.main,
					opacity: 1,
					border: 0,
				},

				"&.Mui-disabled + .MuiSwitch-track": {
					opacity: 0.5,
				},
			},

			"&.Mui-focusVisible .MuiSwitch-thumb": {
				color: theme.palette.primary.main,
				border: "6px solid #fff",
			},

			"&.Mui-disabled .MuiSwitch-thumb": {
				color: theme.palette.grey[300],
			},

			"&.Mui-disabled + .MuiSwitch-track": {
				backgroundColor: theme.palette.grey[400],
				opacity: 0.7,
			},
		},

		"& .MuiSwitch-thumb": {
			boxSizing: "border-box",
			width: 22,
			height: 22,
		},

		"& .MuiSwitch-track": {
			borderRadius: 26 / 2,
			backgroundColor: theme.palette.grey[400],
			opacity: 1,
			transition: theme.transitions.create(["background-color"], {
				duration: 500,
			}),
		},
	}),
};
