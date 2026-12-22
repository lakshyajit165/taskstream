import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { Box, Button, Paper, Tooltip, Typography } from "@mui/material";
import TodayOutlinedIcon from "@mui/icons-material/TodayOutlined";
import { differenceInCalendarDays, eachMonthOfInterval, format, startOfDay, subMonths } from "date-fns";
import TaskStatus from "./TaskStatus";
import { TASK_STATUS } from "./taskStatusMeta";
import { styles } from "./styles/TaskTimeline.styles";

/**
 * Timeline (Gantt-style) representation of the tasks that are already loaded for a project.
 * Presentation only: it receives the tasks as props and never calls the API.
 *
 * Each bar runs from the task's creation date to its due date. Rows are clickable and open the task.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_SPAN_DAYS = 14;
const PAD_END_DAYS = 3;

const toDate = (value) => {
	if (!value) return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
};

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const capitalise = (value) => (value ? value.charAt(0) + value.slice(1).toLowerCase() : "");

const isOverdue = (state, end, today) => state !== "COMPLETE" && !!end && differenceInCalendarDays(end, today) < 0;

const barLabel = (state, end, today) => {
	if (state === "COMPLETE") return "Done";
	if (!end) return "No due date";
	const days = differenceInCalendarDays(end, today);
	if (days === 0) return "Due today";
	return days > 0 ? `${plural(days, "day")} left` : `Overdue by ${plural(Math.abs(days), "day")}`;
};

const LegendItem = ({ state }) => (
	<Box sx={styles.legendItem}>
		<Box sx={styles.legendSwatch(state)}>{state === "IN_PROGRESS" && <Box sx={styles.legendProgress} />}</Box>
		<Typography variant="body2" sx={styles.legendStateLabel}>
			{TASK_STATUS[state].label}
		</Typography>
	</Box>
);

const Legend = () => (
	<Box sx={styles.legend} aria-label="Timeline legend">
		{Object.keys(TASK_STATUS).map((state) => (
			<LegendItem key={state} state={state} />
		))}
		<Box sx={styles.legendItem}>
			<Box sx={styles.legendSwatch("NEW", true)} />
			<Typography variant="body2">Overdue</Typography>
		</Box>
		<Box sx={styles.legendItem}>
			<Box sx={styles.legendTodayMark} />
			<Typography variant="body2">Today</Typography>
		</Box>
		<Box sx={styles.legendItem}>
			<Box sx={styles.legendRangeMark} />
			<Typography variant="body2">Until project due date</Typography>
		</Box>
	</Box>
);

const Summary = ({ total, overdue, dueSoon }) => (
	<Box sx={styles.summary}>
		<Box sx={styles.summaryItem()}>
			<Typography component="span" sx={styles.summaryCount}>{total}</Typography>
			<Typography component="span" variant="body2" color="text.secondary">{total === 1 ? "task" : "tasks"}</Typography>
		</Box>
		<Box sx={styles.summaryItem(overdue > 0 ? "error.main" : undefined)}>
			<Typography component="span" sx={styles.summaryCount}>{overdue}</Typography>
			<Typography component="span" variant="body2" color={overdue > 0 ? "inherit" : "text.secondary"}>overdue</Typography>
		</Box>
		<Box sx={styles.summaryItem()}>
			<Typography component="span" sx={styles.summaryCount}>{dueSoon}</Typography>
			<Typography component="span" variant="body2" color="text.secondary">due in the next 7 days</Typography>
		</Box>
	</Box>
);

const Bar = ({ row, left, width, today, progress, overdue }) => {
	const { task, start, end } = row;
	const label = barLabel(task.state, end, today);
	const details = `${start ? `Created ${format(start, "MMM d, yyyy")}` : "No creation date"} → ${end ? `Due ${format(end, "MMM d, yyyy")}` : "no due date"}`;

	return (
		<>
			<Typography variant="caption" sx={styles.barLabel(left, width, overdue)}>
				{label}
			</Typography>
			<Tooltip title={details} describeChild arrow placement="top">
				<Box sx={styles.bar(left, width, task.state, overdue)} role="img" aria-label={`${task.title}: ${label}`}>
					{task.state === "IN_PROGRESS" && <Box sx={styles.barProgress(progress, overdue)} />}
				</Box>
			</Tooltip>
		</>
	);
};

const TaskTimeline = ({ tasks, projectDueDate, onOpenTask }) => {
	const model = useMemo(() => {
		const today = new Date();
		const projectDue = toDate(projectDueDate);
		const rows = tasks.map((task) => ({ task, start: toDate(task.createdAt), end: toDate(task.dueDate) }));

		const points = [today, projectDue, ...rows.flatMap((row) => [row.start, row.end])].filter(Boolean);
		// The range starts one month before the earliest creation date (or today). Due dates that fall before that
		// (e.g. long-overdue tasks) are clamped to the left edge by `dateToAxisPercent` instead of stretching the axis back months.
		const starts = [today, ...rows.map((row) => row.start)].filter(Boolean);
		const min = subMonths(startOfDay(new Date(Math.min(...starts))), 1);
		let max = new Date(Math.max(...points) + PAD_END_DAYS * MS_PER_DAY);
		if ((max - min) / MS_PER_DAY < MIN_SPAN_DAYS) {
			max = new Date(min.getTime() + MIN_SPAN_DAYS * MS_PER_DAY);
		}
		const span = max - min;
		// Position of a date along the timeline axis as 0-100 (%), clamped to the axis edges.
		const dateToAxisPercent = (date) => Math.min(100, Math.max(0, ((date - min) / span) * 100));

		const monthStarts = eachMonthOfInterval({ start: min, end: max }).filter((month) => month > min);
		const ticks = [{ date: min, left: 0 }, ...monthStarts.map((month) => ({ date: month, left: dateToAxisPercent(month) }))];
		// The first label is the month the range starts in; drop it when the next month begins right after it
		// so the two labels do not overlap.
		const labelledTicks = ticks.filter((tick, index) => !(index === 0 && ticks[1] && ticks[1].left < 15));

		const overdue = rows.filter(({ task, end }) => isOverdue(task.state, end, today)).length;
		const dueSoon = rows.filter(({ task, end }) => {
			if (task.state === "COMPLETE" || !end) return false;
			const days = differenceInCalendarDays(end, today);
			return days >= 0 && days <= 7;
		}).length;

		return { rows, today, projectDue, dateToAxisPercent, ticks, labelledTicks, overdue, dueSoon };
	}, [tasks, projectDueDate]);

	const { rows, today, projectDue, dateToAxisPercent, ticks, labelledTicks, overdue, dueSoon } = model;
	const scrollerRef = useRef(null);
	const todayMarkerRef = useRef(null);
	const hasRows = rows.length > 0;

	// Centre the "today" line in the visible area (the chart is wider than most screens).
	const scrollToToday = useCallback((behavior = "auto") => {
		const scroller = scrollerRef.current;
		const marker = todayMarkerRef.current;
		if (!scroller || !marker) return;
		const offset = marker.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
		scroller.scrollTo({ left: Math.max(0, offset - scroller.clientWidth / 2), behavior });
	}, []);

	useEffect(() => {
		if (hasRows) scrollToToday();
	}, [hasRows, scrollToToday]);

	const todayLeft = dateToAxisPercent(today);
	const dueLeft = projectDue ? dateToAxisPercent(projectDue) : null;
	const crossesYears = ticks.length > 0 && ticks[0].date.getFullYear() !== ticks[ticks.length - 1].date.getFullYear();

	if (rows.length === 0) {
		return (
			<Typography variant="body2" color="text.secondary" sx={styles.empty}>
				No tasks to show on the timeline yet.
			</Typography>
		);
	}

	// Month gridlines, the "today" line and the today→project-due shading, drawn inside each row's chart cell
	// so they read as one continuous layer behind the bars.
	const chartBackdrop = (
		<>
			{dueLeft !== null && dueLeft > todayLeft && <Box sx={styles.backdropRange(todayLeft, dueLeft)} />}
			{ticks.slice(1).map(({ date, left }) => (
				<Box key={date.toISOString()} sx={styles.backdropGridline(left)} />
			))}
			<Box sx={styles.backdropToday(todayLeft)} />
		</>
	);

	return (
		<Box>
			<Box sx={styles.toolbar}>
				<Summary total={rows.length} overdue={overdue} dueSoon={dueSoon} />
				<Button size="small" startIcon={<TodayOutlinedIcon />} onClick={() => scrollToToday("smooth")}>
					Jump to today
				</Button>
			</Box>
			<Legend />

			<Paper variant="outlined" sx={styles.paper}>
				<Box sx={styles.scroller} ref={scrollerRef}>
					<Box sx={styles.inner}>
						{/* Header */}
						<Box sx={styles.headerRow}>
							{["Task", "Priority", "Status", "Due"].map((heading, index) => (
								<Typography key={heading} variant="caption" sx={styles.headerCell(index)}>
									{heading}
								</Typography>
							))}
							<Box sx={styles.headerChart}>
								{labelledTicks.map(({ date, left }) => (
									<Typography key={date.toISOString()} variant="caption" sx={styles.tickLabel(left)}>
										{format(date, crossesYears && (date.getMonth() === 0 || date === ticks[0].date) ? "MMM yyyy" : "MMM")}
									</Typography>
								))}
								<Typography variant="caption" ref={todayMarkerRef} sx={styles.markerToday(todayLeft)}>
									Today
								</Typography>
								{dueLeft !== null && Math.abs(dueLeft - todayLeft) > 10 && (
									<Typography variant="caption" sx={styles.markerDue(dueLeft)}>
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
							const left = anchor ? dateToAxisPercent(anchor) : 0;
							const width = start && end ? Math.max(dateToAxisPercent(end) - dateToAxisPercent(start), 1.5) : 1.5;
							const progress = start && end && end > start ? Math.min(100, Math.max(0, ((today - start) / (end - start)) * 100)) : 0;
							const open = () => onOpenTask(task.id);
							const overdueRow = isOverdue(task.state, end, today);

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
									sx={styles.row(rowIndex === rows.length - 1)}
								>
									<Box className="timeline-sticky" sx={styles.taskCell}>
										<Typography variant="body1" sx={styles.rowTitle} title={task.title}>
											{task.title}
										</Typography>
										<Box sx={styles.rowMeta}>
											<Box sx={styles.metaPriority}>
												<Box sx={styles.priorityDot(task.priority)} />
												<Typography variant="caption" color="text.secondary">
													{capitalise(task.priority)}
												</Typography>
											</Box>
											<TaskStatus state={task.state} sx={styles.rowStatus} />
											{end && (
												<Typography variant="caption" color={overdueRow ? "error" : "text.secondary"} sx={styles.metaDue(overdueRow)}>
													Due {format(end, "MMM d")}
												</Typography>
											)}
										</Box>
									</Box>
									<Box sx={styles.priority}>
										<Box sx={styles.priorityDot(task.priority)} />
										<Typography variant="body2" color="text.secondary">
											{capitalise(task.priority)}
										</Typography>
									</Box>
									<Box sx={styles.rowCell}>
										<TaskStatus state={task.state} sx={styles.rowStatus} />
									</Box>
									<Typography variant="body2" color={overdueRow ? "error" : "text.secondary"} sx={styles.rowDue(overdueRow)}>
										{end ? format(end, "MMM d") : "–"}
									</Typography>
									<Box sx={styles.rowChart}>
										{chartBackdrop}
										{status && anchor && <Bar row={row} left={left} width={width} today={today} progress={progress} overdue={overdueRow} />}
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
