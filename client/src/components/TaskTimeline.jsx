import React, { useMemo } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { differenceInCalendarDays, eachMonthOfInterval, format, startOfDay } from "date-fns";
import TaskStatus from "./TaskStatus";
import { TASK_STATUS } from "./taskStatusMeta";

/**
 * Timeline (Gantt-style) representation of the tasks that are already loaded for a project.
 * Presentation only: it receives the tasks as props and never calls the API.
 *
 * Each bar runs from the task's creation date to its due date. Rows are clickable and open the task.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_SPAN_DAYS = 14;
const PAD_START_DAYS = 2;
const PAD_END_DAYS = 3;
const ROW_HEIGHT = 64;
const BAR_HEIGHT = 18;
const HEADER_HEIGHT = 60;
const COLUMNS = "minmax(170px, 0.9fr) 80px 124px 72px minmax(760px, 7fr)";
const MIN_WIDTH = 1180;

const toDate = (value) => {
	if (!value) return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
};

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const capitalise = (value) => (value ? value.charAt(0) + value.slice(1).toLowerCase() : "");

const barLabel = (state, end, today) => {
	if (state === "COMPLETE") return "Done";
	if (!end) return "No due date";
	const days = differenceInCalendarDays(end, today);
	if (days === 0) return "Due today";
	return days > 0 ? `${plural(days, "day")} left` : `Overdue by ${plural(Math.abs(days), "day")}`;
};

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

const LegendItem = ({ state }) => (
	<Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
		<Box sx={{ width: 28, height: 12, ...barBase, ...barStyle(state) }}>
			{state === "IN_PROGRESS" && <Box sx={{ width: "55%", height: "100%", bgcolor: "primary.main" }} />}
		</Box>
		<Typography variant="body2" sx={{ textTransform: "capitalize" }}>
			{TASK_STATUS[state].label}
		</Typography>
	</Box>
);

const Legend = () => (
	<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1, mb: 2 }} aria-label="Timeline legend">
		{Object.keys(TASK_STATUS).map((state) => (
			<LegendItem key={state} state={state} />
		))}
		<Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
			<Box sx={{ width: 2, height: 14, bgcolor: "error.main", borderRadius: 1 }} />
			<Typography variant="body2">Today</Typography>
		</Box>
		<Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
			<Box sx={{ width: 28, height: 12, borderRadius: 1, bgcolor: "brand.rowHover", border: 1, borderColor: "divider" }} />
			<Typography variant="body2">Until project due date</Typography>
		</Box>
	</Box>
);

const Bar = ({ row, left, width, today, progress }) => {
	const { task, end } = row;
	const label = barLabel(task.state, end, today);
	const anchorRight = left + width > 70;

	return (
		<>
			<Typography
				variant="caption"
				sx={{
					position: "absolute",
					bottom: `calc(50% + ${BAR_HEIGHT / 2 + 4}px)`,
					...(anchorRight ? { right: `${100 - left - width}%`, textAlign: "right" } : { left: `${left}%` }),
					whiteSpace: "nowrap",
					color: "text.secondary",
					fontWeight: 500,
					lineHeight: 1.2,
				}}
			>
				{label}
			</Typography>
			<Box
				sx={{ position: "absolute", top: "50%", left: `${left}%`, width: `${width}%`, height: BAR_HEIGHT, mt: `-${BAR_HEIGHT / 2 - 5}px`, ...barBase, ...barStyle(task.state) }}
				role="img"
				aria-label={`${task.title}: ${label}`}
			>
				{task.state === "IN_PROGRESS" && <Box sx={{ width: `${progress}%`, height: "100%", bgcolor: "primary.main" }} />}
			</Box>
		</>
	);
};

const TaskTimeline = ({ tasks, projectDueDate, onOpenTask }) => {
	const model = useMemo(() => {
		const today = new Date();
		const projectDue = toDate(projectDueDate);
		const rows = tasks.map((task) => ({ task, start: toDate(task.createdAt), end: toDate(task.dueDate) }));

		const points = [today, projectDue, ...rows.flatMap((row) => [row.start, row.end])].filter(Boolean);
		// Breathing room on both sides so the first and last bars (and their labels) never touch the edges.
		const min = new Date(startOfDay(new Date(Math.min(...points))).getTime() - PAD_START_DAYS * MS_PER_DAY);
		let max = new Date(Math.max(...points) + PAD_END_DAYS * MS_PER_DAY);
		if ((max - min) / MS_PER_DAY < MIN_SPAN_DAYS) {
			max = new Date(min.getTime() + MIN_SPAN_DAYS * MS_PER_DAY);
		}
		const span = max - min;
		const pct = (date) => Math.min(100, Math.max(0, ((date - min) / span) * 100));

		const monthStarts = eachMonthOfInterval({ start: min, end: max }).filter((month) => month > min);
		const ticks = [{ date: min, left: 0 }, ...monthStarts.map((month) => ({ date: month, left: pct(month) }))];
		// The first label is the month the range starts in; drop it when the next month begins right after it
		// so the two labels do not overlap.
		const labelledTicks = ticks.filter((tick, index) => !(index === 0 && ticks[1] && ticks[1].left < 9));

		return { rows, today, projectDue, pct, ticks, labelledTicks };
	}, [tasks, projectDueDate]);

	const { rows, today, projectDue, pct, ticks, labelledTicks } = model;
	const todayLeft = pct(today);
	const dueLeft = projectDue ? pct(projectDue) : null;
	const crossesYears = ticks.length > 0 && ticks[0].date.getFullYear() !== ticks[ticks.length - 1].date.getFullYear();

	if (rows.length === 0) {
		return (
			<Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
				No tasks to show on the timeline yet.
			</Typography>
		);
	}

	// Month gridlines, the "today" line and the today→project-due shading, drawn inside each row's chart cell
	// so they read as one continuous layer behind the bars.
	const chartBackdrop = (
		<>
			{dueLeft !== null && dueLeft > todayLeft && (
				<Box sx={{ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, width: `${dueLeft - todayLeft}%`, bgcolor: "brand.rowHover" }} />
			)}
			{ticks.slice(1).map(({ date, left }) => (
				<Box key={date.toISOString()} sx={{ position: "absolute", top: 0, bottom: 0, left: `${left}%`, borderLeft: 1, borderColor: "divider", opacity: 0.5 }} />
			))}
			<Box sx={{ position: "absolute", top: 0, bottom: 0, left: `${todayLeft}%`, borderLeft: 2, borderColor: "error.main", opacity: 0.85 }} />
		</>
	);

	const markerPill = { position: "absolute", top: 30, px: 1, py: 0.25, borderRadius: 1, fontWeight: 700, whiteSpace: "nowrap", lineHeight: 1.5 };

	return (
		<Box>
			<Legend />

			<Paper variant="outlined" sx={{ overflow: "hidden" }}>
				<Box sx={{ overflowX: "auto" }}>
					<Box sx={{ minWidth: MIN_WIDTH }}>
						{/* Header */}
						<Box sx={{ display: "grid", gridTemplateColumns: COLUMNS, borderBottom: 1, borderColor: "divider", bgcolor: "background.default", color: "text.secondary" }}>
							{["Task", "Priority", "Status", "Due"].map((heading, index) => (
								<Typography
									key={heading}
									variant="caption"
									sx={{ display: "flex", alignItems: "center", pl: index === 0 ? 2.5 : 0, pr: 1, height: HEADER_HEIGHT, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}
								>
									{heading}
								</Typography>
							))}
							<Box sx={{ position: "relative", height: HEADER_HEIGHT }}>
								{labelledTicks.map(({ date, left }) => (
									<Typography key={date.toISOString()} variant="caption" sx={{ position: "absolute", top: 8, left: `${left}%`, pl: 1, whiteSpace: "nowrap", fontWeight: 600 }}>
										{format(date, crossesYears && (date.getMonth() === 0 || date === ticks[0].date) ? "MMM yyyy" : "MMM")}
									</Typography>
								))}
								<Typography
									variant="caption"
									sx={{
										...markerPill,
										left: `${todayLeft}%`,
										transform: todayLeft > 85 ? "translateX(-100%)" : "translateX(-50%)",
										bgcolor: "error.main",
										color: "error.contrastText",
									}}
								>
									Today
								</Typography>
								{dueLeft !== null && Math.abs(dueLeft - todayLeft) > 10 && (
									<Typography
										variant="caption"
										sx={{
											...markerPill,
											left: `${dueLeft}%`,
											transform: dueLeft > 88 ? "translateX(-100%)" : "translateX(-50%)",
											border: 1,
											borderColor: "primary.main",
											color: "primary.main",
										}}
									>
										Project due {format(projectDue, "MMM d")}
									</Typography>
								)}
							</Box>
						</Box>

						{/* Rows */}
						{rows.map((row, rowIndex) => {
							const { task, start, end } = row;
							const status = TASK_STATUS[task.state];
							const anchor = start ?? end;
							const left = anchor ? pct(anchor) : 0;
							const width = start && end ? Math.max(pct(end) - pct(start), 1.5) : 1.5;
							const progress = start && end && end > start ? Math.min(100, Math.max(0, ((today - start) / (end - start)) * 100)) : 0;
							const open = () => onOpenTask(task.id);

							return (
								<Box
									key={task.id}
									role="button"
									tabIndex={0}
									aria-label={`Open task ${task.title}`}
									onClick={open}
									onKeyDown={(event) => {
										if (event.key === "Enter" || event.key === " ") {
											event.preventDefault();
											open();
										}
									}}
									sx={{
										display: "grid",
										gridTemplateColumns: COLUMNS,
										alignItems: "center",
										minHeight: ROW_HEIGHT,
										borderBottom: rowIndex === rows.length - 1 ? 0 : 1,
										borderColor: "divider",
										cursor: "pointer",
										transition: "background-color 120ms ease",
										"&:hover": { bgcolor: "brand.rowHover" },
										"&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
									}}
								>
									<Typography variant="body1" sx={{ fontWeight: 600, py: 1.25, pl: 2.5, pr: 2, overflowWrap: "anywhere" }} title={task.title}>
										{task.title}
									</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ pr: 1 }}>
										{capitalise(task.priority)}
									</Typography>
									<Box sx={{ pr: 1 }}>
										<TaskStatus state={task.state} sx={{ fontWeight: 500 }} />
									</Box>
									<Typography variant="body2" color="text.secondary" sx={{ pr: 1 }}>
										{end ? format(end, "MMM d") : "–"}
									</Typography>
									<Box sx={{ position: "relative", minHeight: ROW_HEIGHT, alignSelf: "stretch" }}>
										{chartBackdrop}
										{status && anchor && <Bar row={row} left={left} width={width} today={today} progress={progress} />}
									</Box>
								</Box>
							);
						})}
					</Box>
				</Box>
			</Paper>
		</Box>
	);
};

export default TaskTimeline;
