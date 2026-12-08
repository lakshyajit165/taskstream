import React from "react";
import { Box } from "@mui/material";
import { TASK_STATUS } from "./taskStatusMeta";

/** Status icon + capitalised label, used in board column headers, summaries and task details. */
export const TaskStatus = ({ state, count, size = "small", sx }) => {
	const status = TASK_STATUS[state];
	if (!status) return null;
	const { Icon } = status;
	return (
		<Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, color: "text.primary", fontWeight: 600, ...sx }}>
			<Icon fontSize={size} sx={{ color: status.color }} />
			<Box component="span" sx={{ textTransform: "capitalize" }}>
				{status.label}
			</Box>
			{count !== undefined && (
				<Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}>
					{count}
				</Box>
			)}
		</Box>
	);
};

export default TaskStatus;
