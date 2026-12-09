const ROW_HEIGHT = 64;
const BAR_HEIGHT = 18;
const HEADER_HEIGHT = 60;
const COLUMNS = "minmax(170px, 0.9fr) 80px 124px 72px minmax(760px, 7fr)";
const MIN_WIDTH = 1180;

const hatched = {
	backgroundImage: (theme) => `repeating-linear-gradient(135deg, ${theme.palette.warning.main} 0 2px, transparent 2px 7px)`,
};

// Visual treatment of a bar per task state; shared by the chart and the legend so they always match.
const barStyle = (state) => {
	switch (state) {
		case "COMPLETE":
			return { bgcolor: "primary.main", borderColor: "primary.main" };
		case "IN_PROGRESS":
			return { bgcolor: "brand.rowSelected", borderColor: "primary.main" };
		case "BACKLOG":
			return { bgcolor: "background.paper", borderColor: "warning.main", ...hatched };
		default:
			return { bgcolor: "background.paper", borderColor: "text.secondary" };
	}
};

const barBase = { borderRadius: 1, boxSizing: "border-box", border: 2, overflow: "hidden" };

const markerPill = { position: "absolute", top: 30, px: 1, py: 0.25, borderRadius: 1, fontWeight: 700, whiteSpace: "nowrap", lineHeight: 1.5 };

export const styles = {
	// Empty state
	empty: { py: 3 },

	// Legend
	legend: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1, mb: 2 },
	legendItem: { display: "inline-flex", alignItems: "center", gap: 1 },
	legendSwatch: (state) => ({ width: 28, height: 12, ...barBase, ...barStyle(state) }),
	legendProgress: { width: "55%", height: "100%", bgcolor: "primary.main" },
	legendStateLabel: { textTransform: "capitalize" },
	legendTodayMark: { width: 2, height: 14, bgcolor: "error.main", borderRadius: 1 },
	legendRangeMark: { width: 28, height: 12, borderRadius: 1, bgcolor: "brand.rowHover", border: 1, borderColor: "divider" },

	// Bars
	barLabel: (left, width) => ({
		position: "absolute",
		bottom: `calc(50% + ${BAR_HEIGHT / 2 + 4}px)`,
		...(left + width > 70 ? { right: `${100 - left - width}%`, textAlign: "right" } : { left: `${left}%` }),
		whiteSpace: "nowrap",
		color: "text.secondary",
		fontWeight: 500,
		lineHeight: 1.2,
	}),
	bar: (left, width, state) => ({
		position: "absolute",
		top: "50%",
		left: `${left}%`,
		width: `${width}%`,
		height: BAR_HEIGHT,
		mt: `-${BAR_HEIGHT / 2 - 5}px`,
		...barBase,
		...barStyle(state),
	}),
	barProgress: (progress) => ({ width: `${progress}%`, height: "100%", bgcolor: "primary.main" }),

	// Chart backdrop (shading, gridlines, today line)
	backdropRange: (todayLeft, dueLeft) => ({ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, width: `${dueLeft - todayLeft}%`, bgcolor: "brand.rowHover" }),
	backdropGridline: (left) => ({ position: "absolute", top: 0, bottom: 0, left: `${left}%`, borderLeft: 1, borderColor: "divider", opacity: 0.5 }),
	backdropToday: (todayLeft) => ({ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, borderLeft: 2, borderColor: "error.main", opacity: 0.85 }),

	// Frame
	paper: { overflow: "hidden" },
	scroller: { overflowX: "auto" },
	inner: { minWidth: MIN_WIDTH },

	// Header
	headerRow: { display: "grid", gridTemplateColumns: COLUMNS, borderBottom: 1, borderColor: "divider", bgcolor: "background.default", color: "text.secondary" },
	headerCell: (index) => ({ display: "flex", alignItems: "center", pl: index === 0 ? 2.5 : 0, pr: 1, height: HEADER_HEIGHT, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }),
	headerChart: { position: "relative", height: HEADER_HEIGHT },
	tickLabel: (left) => ({ position: "absolute", top: 8, left: `${left}%`, pl: 1, whiteSpace: "nowrap", fontWeight: 600 }),
	markerToday: (todayLeft) => ({
		...markerPill,
		left: `${todayLeft}%`,
		transform: todayLeft > 85 ? "translateX(-100%)" : "translateX(-50%)",
		bgcolor: "error.main",
		color: "error.contrastText",
	}),
	markerDue: (dueLeft) => ({
		...markerPill,
		left: `${dueLeft}%`,
		transform: dueLeft > 88 ? "translateX(-100%)" : "translateX(-50%)",
		border: 1,
		borderColor: "primary.main",
		color: "primary.main",
	}),

	// Rows
	row: (isLast) => ({
		display: "grid",
		gridTemplateColumns: COLUMNS,
		alignItems: "center",
		minHeight: ROW_HEIGHT,
		borderBottom: isLast ? 0 : 1,
		borderColor: "divider",
		cursor: "pointer",
		transition: "background-color 120ms ease",
		"&:hover": { bgcolor: "brand.rowHover" },
		"&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
	}),
	rowTitle: { fontWeight: 600, py: 1.25, pl: 2.5, pr: 2, overflowWrap: "anywhere" },
	rowCell: { pr: 1 },
	rowStatus: { fontWeight: 500 },
	rowChart: { position: "relative", minHeight: ROW_HEIGHT, alignSelf: "stretch" },
};
