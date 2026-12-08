import { createTheme } from "@mui/material/styles";

/**
 * Theme for the signed-in product UI (everything rendered inside DrawerMenu).
 *
 * It is applied through a nested ThemeProvider so that the authentication screens
 * (Login, Signup, Forgot password, ...) keep using the app-wide theme untouched.
 * Material UI's default shape (border radius) is intentionally kept.
 */
const brandTokens = {
	light: {
		bar: "#f5f5f5", // same grey as the page body (palette.background.default) so it reads as separate from the blue hero band
		onBar: "rgba(0, 0, 0, 0.87)",
		barBorder: "rgba(0, 0, 0, 0.12)",
		band: "#1976d2", // Material UI default primary
		bandBorder: "rgba(255, 255, 255, 0.18)",
		onBand: "#ffffff",
		onBandMuted: "rgba(255, 255, 255, 0.85)",
		accent: "#e3f2fd",
		onAccent: "#0d47a1",
		rowHover: "rgba(25, 118, 210, 0.06)",
		rowSelected: "rgba(25, 118, 210, 0.14)",
	},
	dark: {
		bar: "#121212", // same as the page body (palette.background.default)
		onBar: "#ffffff",
		barBorder: "rgba(255, 255, 255, 0.12)",
		band: "#1565c0",
		bandBorder: "rgba(255, 255, 255, 0.18)",
		onBand: "#ffffff",
		onBandMuted: "rgba(255, 255, 255, 0.85)",
		accent: "#90caf9",
		onAccent: "#0a1929",
		rowHover: "rgba(255, 255, 255, 0.06)",
		rowSelected: "rgba(144, 202, 249, 0.16)",
	},
};

export const createAppTheme = (mode) => {
	const isLight = mode === "light";
	const brand = brandTokens[isLight ? "light" : "dark"];

	return createTheme({
		palette: {
			mode,
			primary: isLight ? { main: "#1976d2", dark: "#1565c0", light: "#42a5f5", contrastText: "#ffffff" } : { main: "#90caf9", dark: "#42a5f5", light: "#e3f2fd", contrastText: "rgba(0, 0, 0, 0.87)" },
			secondary: { main: brand.accent, contrastText: brand.onAccent },
			background: isLight ? { default: "#f5f5f5", paper: "#ffffff" } : { default: "#121212", paper: "#1e1e1e" },
			divider: isLight ? "rgba(0, 0, 0, 0.12)" : "rgba(255, 255, 255, 0.12)",
			brand,
		},
		typography: {
			fontFamily: '"Lato", sans-serif',
			h4: { fontWeight: 600 },
			h5: { fontWeight: 600 },
			h6: { fontWeight: 600 },
			button: { textTransform: "none", fontWeight: 600 },
		},
		components: {
			MuiCssBaseline: {
				styleOverrides: {
					body: { overflowX: "hidden" },
				},
			},
			MuiButton: {
				defaultProps: { disableElevation: true },
				styleOverrides: { root: { textTransform: "none" } },
			},
			MuiTab: { styleOverrides: { root: { textTransform: "none" } } },
			MuiAppBar: {
				defaultProps: { elevation: 0 },
				styleOverrides: {
					colorPrimary: {
						backgroundColor: brand.bar,
						color: brand.onBar,
						borderBottom: `1px solid ${brand.barBorder}`,
					},
				},
			},
			MuiDrawer: {
				styleOverrides: {
					paper: { backgroundImage: "none" },
				},
			},
			MuiPaper: {
				styleOverrides: {
					root: { backgroundImage: "none" },
					outlined: { borderColor: isLight ? "rgba(0, 0, 0, 0.12)" : "rgba(255, 255, 255, 0.12)" },
				},
			},
			MuiListItemButton: {
				styleOverrides: {
					root: {
						"&.Mui-selected": {
							backgroundColor: brand.rowSelected,
							"&:hover": { backgroundColor: brand.rowSelected },
						},
					},
				},
			},
			MuiChip: {
				styleOverrides: { root: { fontWeight: 600 } },
			},
			MuiTabs: {
				styleOverrides: { indicator: { height: 3 } },
			},
			MuiPaginationItem: {
				styleOverrides: {
					root: { fontWeight: 600 },
				},
			},
			MuiDialogTitle: {
				styleOverrides: { root: { fontWeight: 700 } },
			},
		},
	});
};

export default createAppTheme;
