const ROW_HEIGHT = 64;
const BAR_HEIGHT = 18;
const HEADER_HEIGHT = 60;
// Desktop shows Priority / Status / Due as their own columns. Below `md` they fold into a meta line under the task
// title, so the pinned task column stays narrow and the chart gets the room.
const COLUMNS = { xs: "152px minmax(560px, 1fr)", md: "minmax(220px, 1.2fr) 112px 152px 96px minmax(480px, 7fr)" };
const MIN_WIDTH = { xs: 712, md: 1060 };
const desktopOnly = (display) => ({ xs: "none", md: display });

const hatched = {
	backgroundImage: (theme) => `repeating-linear-gradient(135deg, ${theme.palette.warning.main} 0 2px, transparent 2px 7px)`,
};

// Visual treatment of a bar per task state; shared by the chart and the legend so they always match.
// Overdue (unfinished past due) bars swap their outline for the error colour so they stand out at a glance.
const barStyle = (state, overdue = false) => {
	const style = (() => {
		switch (state) {
			case "COMPLETE":
				return { bgcolor: "success.main", borderColor: "success.main" };
			case "IN_PROGRESS":
				return { bgcolor: "brand.rowSelected", borderColor: "primary.main" };
			case "BACKLOG":
				return { bgcolor: "background.paper", borderColor: "warning.main", ...hatched };
			default:
				return { bgcolor: "background.paper", borderColor: "text.secondary" };
		}
	})();
	return overdue ? { ...style, borderColor: "error.main" } : style;
};

const barBase = { borderRadius: 1, boxSizing: "border-box", border: 2, overflow: "hidden" };

const PRIORITY_COLOR = { HIGH: "error.main", MEDIUM: "warning.main", LOW: "success.main" };

// Opaque so scrolling content never shows through the pinned first column; hover tint is layered on top as an image.
const stickyCell = { position: "sticky", left: 0, bgcolor: "background.paper", borderRight: 1, borderColor: "divider" };
const hoverTint = (theme) => `linear-gradient(${theme.palette.brand.rowHover}, ${theme.palette.brand.rowHover})`;

const markerPill = { position: "absolute", top: 30, px: 1, py: 0.25, borderRadius: 1, fontWeight: 700, whiteSpace: "nowrap", lineHeight: 1.5 };

export const styles = {
	// Empty state
	empty: { py: 3 },

	// Summary
	toolbar: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: 2, rowGap: 1, mb: 1.5 },
	summary: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 2.5, rowGap: 0.5 },
	summaryItem: (color) => ({ display: "inline-flex", alignItems: "baseline", gap: 0.75, color: color ?? "text.primary" }),
	summaryCount: { fontWeight: 700, fontSize: "1.25rem", lineHeight: 1 },

	// Legend
	legend: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1, mb: 1.5 },
	legendItem: { display: "inline-flex", alignItems: "center", gap: 1 },
	legendSwatch: (state, overdue) => ({ width: 28, height: 12, ...barBase, ...barStyle(state, overdue) }),
	legendProgress: { width: "55%", height: "100%", bgcolor: "primary.main" },
	legendStateLabel: { textTransform: "capitalize" },
	legendTodayMark: { width: 2, height: 14, bgcolor: "error.main", borderRadius: 1 },
	legendRangeMark: { width: 28, height: 12, borderRadius: 1, bgcolor: "brand.rowHover", border: 1, borderColor: "divider" },

	// Bars
	barLabel: (left, width, overdue) => ({
		position: "absolute",
		bottom: `calc(50% + ${BAR_HEIGHT / 2 + 4}px)`,
		...(left + width > 70 ? { right: `${100 - left - width}%`, textAlign: "right" } : { left: `${left}%` }),
		whiteSpace: "nowrap",
		color: overdue ? "error.main" : "text.secondary",
		fontWeight: overdue ? 700 : 500,
		lineHeight: 1.2,
		pointerEvents: "none",
	}),
	bar: (left, width, state, overdue) => ({
		position: "absolute",
		top: "50%",
		left: `${left}%`,
		width: `${width}%`,
		height: BAR_HEIGHT,
		mt: `-${BAR_HEIGHT / 2 - 5}px`,
		...barBase,
		...barStyle(state, overdue),
		transition: "filter 120ms ease, box-shadow 120ms ease",
		"&:hover": { filter: "brightness(0.95)", boxShadow: 2 },
	}),
	barProgress: (progress, overdue) => ({ width: `${progress}%`, height: "100%", bgcolor: overdue ? "error.main" : "primary.main" }),

	// Chart backdrop (shading, gridlines, today line)
	backdropRange: (todayLeft, dueLeft) => ({ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, width: `${dueLeft - todayLeft}%`, bgcolor: "brand.rowHover" }),
	backdropGridline: (left) => ({ position: "absolute", top: 0, bottom: 0, left: `${left}%`, borderLeft: 1, borderColor: "divider", opacity: 0.5 }),
	backdropToday: (todayLeft) => ({ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, borderLeft: 2, borderColor: "error.main", opacity: 0.85 }),

	// Frame
	paper: { overflow: "hidden", borderRadius: 2 },
	// Horizontal scroll only; the height follows the number of tasks. The task column stays pinned while scrolling sideways.
	scroller: { overflowX: "auto" },
	inner: { minWidth: MIN_WIDTH },

	// Header
	headerRow: { display: "grid", gridTemplateColumns: COLUMNS, borderBottom: 1, borderColor: "divider", bgcolor: "background.default", color: "text.secondary" },
	headerCell: (index) => ({ ...(index === 0 && { ...stickyCell, zIndex: 4, bgcolor: "background.default" }), display: index === 0 ? "flex" : desktopOnly("flex"), alignItems: "center", pl: index === 0 ? { xs: 1.5, md: 2.5 } : 2, pr: 1, height: HEADER_HEIGHT, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }),
	headerChart: { position: "relative", height: HEADER_HEIGHT, borderLeft: 2, borderColor: "divider" },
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
		"&:hover": { bgcolor: "brand.rowHover", "& .timeline-sticky": { backgroundImage: hoverTint } },
		"&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
	}),
	taskCell: { ...stickyCell, zIndex: 2, alignSelf: "stretch", display: "flex", flexDirection: "column", justifyContent: "center", gap: 0.5, py: 1.25, pl: { xs: 1.5, md: 2.5 }, pr: { xs: 1.5, md: 3 } },
	rowTitle: { fontWeight: 600, overflowWrap: "anywhere", fontSize: { xs: "0.9rem", md: "1rem" } },
	// Mobile-only summary of the columns that are hidden below `md`.
	rowMeta: { display: { xs: "flex", md: "none" }, flexDirection: "column", alignItems: "flex-start", gap: 0.25 },
	rowCell: { display: desktopOnly("block"), pl: 2, pr: 1 },
	rowDue: (overdue) => ({ display: desktopOnly("block"), pl: 2, pr: 1, ...(overdue && { color: "error.main", fontWeight: 700 }) }),
	priority: { display: desktopOnly("inline-flex"), alignItems: "center", gap: 0.75, pl: 2, pr: 1 },
	metaDue: (overdue) => ({ fontWeight: overdue ? 700 : 400 }),
	metaPriority: { display: "inline-flex", alignItems: "center", gap: 0.5 },
	priorityDot: (priority) => ({ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, bgcolor: PRIORITY_COLOR[priority] ?? "text.disabled" }),
	rowStatus: { fontWeight: 500, fontSize: { xs: "0.75rem", md: "1rem" } },
	rowChart: { position: "relative", minHeight: ROW_HEIGHT, alignSelf: "stretch", borderLeft: 2, borderColor: "divider" },
};
