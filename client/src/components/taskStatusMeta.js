import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import TimelapseIcon from "@mui/icons-material/Timelapse";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";

// Presentation of each task state: icon, accent colour (theme palette path) and label.
// The state keys are the existing API values; nothing here changes how states work.
export const TASK_STATUS = {
	NEW: { label: "new", Icon: RadioButtonUncheckedIcon, color: "text.secondary" },
	IN_PROGRESS: { label: "in progress", Icon: TimelapseIcon, color: "primary.main" },
	COMPLETE: { label: "complete", Icon: CheckCircleIcon, color: "success.main" },
	BACKLOG: { label: "backlog", Icon: PauseCircleOutlineIcon, color: "warning.main" },
};
