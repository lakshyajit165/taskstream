import React from "react";
import { Box } from "@mui/material";
import { TASK_STATUS } from "./taskStatusMeta";

import { styles } from "./styles/TaskStatus.styles";

/** Status icon + capitalised label, used in board column headers, summaries and task details. */
export const TaskStatus = ({ state, count, size = "small", sx }) => {
	const status = TASK_STATUS[state];
	if (!status) return null;
	const { Icon } = status;
	return (
		<Box component="span" sx={[styles.root, sx]}>
			<Icon fontSize={size} sx={styles.icon(status.color)} />
			<Box component="span" sx={styles.label}>
				{status.label}
			</Box>
			{count !== undefined && (
				<Box component="span" sx={styles.count}>
					{count}
				</Box>
			)}
		</Box>
	);
};

export default TaskStatus;
