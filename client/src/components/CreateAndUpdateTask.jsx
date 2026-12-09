import React, { useState, useEffect, useRef, useMemo, useContext } from "react";
import {
	Dialog,
	AppBar,
	Toolbar,
	IconButton,
	Typography,
	Button,
	Container,
	TextField,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	Checkbox,
	FormControlLabel,
	Box,
	Tabs,
	Tab,
	Autocomplete,
	FormHelperText,
	Collapse,
	CircularProgress,
	Tooltip,
	Paper,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import ReactMarkdown from "react-markdown";
import { validateTaskPayload } from "../api/utils/formValidation";
import { createTask, updateTask } from "../api/task/tasks";
import { ToastContext } from "../context/ToastContext";
import { searchUsers } from "../api/user/users";
import CodeIcon from "@mui/icons-material/Code";
import { styles } from "./styles/CreateAndUpdateTask.styles";

const CreateAndUpdateTask = (props) => {
	const { open, onClose, projectId, projectName, projectDueDate, taskState, onTaskSave, task, mode } = props.config;
	const { showToast } = useContext(ToastContext);
	const taskId = task ? task.id : null;
	const setTaskAssignedTo = (() => {
		if (mode === "update" && task && task.assignedToId && task.assignedToName) {
			// ✅ Initialize with a full object structure
			return {
				id: task.assignedToId, // Assuming you have the ID in the task object
				name: task.assignedToName,
			};
		}
		return null; // Autocomplete prefers null or an object for its value
	})();
	const appBarTitle = mode === "create" ? "Create Task" : "Update Task";
	const [taskPayload, setTaskPayload] = useState({
		title: mode === "update" && task ? task.title : "",
		description: mode === "update" && task ? task.description : "",
		dueDate: mode === "update" && task ? task.dueDate : "",
		state: taskState || "",
		priority: mode === "update" && task ? task.priority : "",
		type: mode === "update" && task ? task.type : "",
		projectId: projectId || null,
		assignedTo: setTaskAssignedTo,
		targetVersion: mode === "update" && task ? task.targetVersion : "",
		restrictedEdit: mode === "update" && task ? task.restrictedEdit : false,
	});
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);

	// Markdown editor tab (write/preview)
	const [tab, setTab] = useState("write");

	const [userOptions, setUserOptions] = useState([]); // Start with mocks
	const [usersLoading, setUsersLoading] = useState(false);

	const searchTimeoutRef = useRef(null);

	// Cleanup the timeout on component unmount
	useEffect(() => {
		return () => {
			if (searchTimeoutRef.current) {
				clearTimeout(searchTimeoutRef.current);
			}
		};
	}, []);

	// --- Debounced User Search Function ---
	const searchUsersByName = useMemo(
		() => (query) => {
			if (searchTimeoutRef.current) {
				clearTimeout(searchTimeoutRef.current);
			}

			if (!query) {
				setUserOptions([]); // Clear options if query is empty
				setUsersLoading(false);
				return;
			}

			setUsersLoading(true);
			searchTimeoutRef.current = setTimeout(async () => {
				try {
					// Call the API
					const users = await searchUsers(query);
					setUserOptions(users?.data?.userSuggestions || []);
				} catch (error) {
					showToast(error.message || "Failed to load user options.", "error");
					setUserOptions([]);
				} finally {
					setUsersLoading(false);
				}
			}, 500); // 500ms debounce
		},
		[showToast],
	);

	const handleInputChange = (e) => {
		const { name, value } = e.target;

		// 1. Update the main payload state
		setTaskPayload((prevPayload) => ({ ...prevPayload, [name]: value }));

		// 2. Validate just the changed field
		let fieldErrors = validateTaskPayload({ [name]: value });

		// 3. Update the errors state:
		//    - If there's an error for the current field, use it.
		//    - If there's NO error, remove it from the errors state.
		setErrors((prevErrors) => {
			const newErrors = { ...prevErrors };

			if (fieldErrors[name]) {
				newErrors[name] = fieldErrors[name];
			} else {
				delete newErrors[name]; // Remove error if field is now valid
			}

			// Add this line to prevent returning the fieldErrors object.
			// The return value of setErrors determines the new state.
			return newErrors;
		});
	};

	const handleRestrictedEditChange = (e) => {
		const { name, checked } = e.target;
		setTaskPayload((prev) => ({ ...prev, [name]: checked }));
	};

	const submitTask = async (e) => {
		try {
			setLoading(true);
			e.preventDefault();

			// Create the API payload from the current state
			const apiPayload = { ...taskPayload };

			// If assignedTo is an object (which it is from Autocomplete),
			// extract only the 'id' for the API call.
			if (apiPayload.assignedTo && typeof apiPayload.assignedTo === "object") {
				apiPayload.assignedTo = apiPayload.assignedTo.id;
			}
			const validationErrors = validateTaskPayload(apiPayload);
			if (Object.keys(validationErrors).length === 0) {
				let saveTaskResponse;
				if (mode === "create") {
					saveTaskResponse = await createTask(apiPayload);
				} else if (mode === "update") {
					saveTaskResponse = await updateTask(taskId, apiPayload);
				} else {
					throw new Error("Could not save task");
				}
				showToast(saveTaskResponse.message, "success");
				onTaskSave();
				// close the modal here
			} else {
				setErrors(validationErrors);
			}
		} catch (error) {
			showToast(error.message || "Error logging in user", "error");
		} finally {
			setLoading(false);
		}

		// onClose();
	};
	return (
		<Dialog
			fullScreen
			open={open}
			onClose={onClose}
			slotProps={styles.dialogSlotProps}
		>
			<AppBar elevation={0} sx={styles.appBar}>
				<Toolbar sx={styles.toolbar}>
					<IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
						<CloseIcon />
					</IconButton>
					<Box sx={styles.titleWrap}>
						<Typography variant="h6" component="div" sx={styles.appBarTitle}>{appBarTitle}</Typography>
						<Typography variant="caption" sx={styles.appBarSubtitle}>{projectName || "Project task"}</Typography>
					</Box>
					<Button
						autoFocus
						color="inherit"
						onClick={submitTask}
						disabled={loading} // <--- DISABLE WHILE LOADING
						sx={styles.saveButton}
					>
						{loading ? ( // <--- CONDITIONAL CONTENT
							<Box sx={styles.savingContent}>
								<CircularProgress size={20} color="inherit" sx={styles.savingSpinner} />
								Saving...
							</Box>
						) : (
							"Save"
						)}
					</Button>
				</Toolbar>
			</AppBar>
			<Box sx={styles.scrollArea}>
			<Container maxWidth={false} sx={styles.container}>
				<form onSubmit={submitTask}>
					<Paper elevation={0} sx={styles.paper}>
					{/* Title */}
					<Box sx={styles.fieldWrap}>
						<TextField fullWidth label="Task title" name="title" value={taskPayload.title} onChange={handleInputChange} error={!!errors.title} />
						<Collapse in={!!errors.title} sx={styles.errorCollapse}>
							<FormHelperText error sx={styles.helperText}>{errors.title}</FormHelperText>
						</Collapse>
					</Box>
					{/* Markdown-enabled Description */}
					<Box sx={styles.descriptionSection}>
						<Box sx={styles.descriptionHeader}>
							<Box>
								<Typography variant="subtitle1" sx={styles.descriptionTitle}>Description</Typography>
							</Box>
							<Tabs value={tab} onChange={(e, newValue) => setTab(newValue)} sx={styles.tabs}>
								<Tab value="write" label="Write" />
								<Tab value="preview" label="Preview" />
							</Tabs>
						</Box>
						{tab === "write" ? (
							<>
								<Box sx={styles.descriptionFieldWrap}>
								<TextField
									label="Task description"
									name="description"
									multiline
									rows={6}
									fullWidth
									value={taskPayload.description}
									onChange={handleInputChange}
									error={!!errors.description}
								/>
								<Box sx={styles.descriptionFooter}>
									<Collapse in={!!errors.description} sx={styles.descriptionErrorCollapse}>
										<FormHelperText error sx={styles.descriptionHelperText}>{errors.description}</FormHelperText>
									</Collapse>
									<Box sx={styles.markdownHintInline}>
										<CodeIcon sx={styles.markdownIcon} />
										<Typography variant="caption">Markdown is enabled</Typography>
									</Box>
								</Box>
								</Box>
							</>
						) : (
							<>
								<Box sx={styles.preview}>
									<ReactMarkdown>{taskPayload.description || "Nothing to preview"}</ReactMarkdown>
								</Box>
								<Box sx={styles.previewHintRow}>
									<Box sx={styles.markdownHint}>
										<CodeIcon sx={styles.markdownIcon} />
										<Typography variant="caption">Markdown is enabled</Typography>
									</Box>
								</Box>
							</>
						)}
					</Box>
					<Typography variant="subtitle2" color="text.secondary" sx={styles.sectionTitle}>Planning and assignment</Typography>
					<Box sx={styles.grid}>
					<Box sx={styles.gridCell}>
					{/* Due date */}
					<DatePicker
						label="Due Date"
						format="dd/MM/yyyy"
						minDate={new Date()}
						maxDate={new Date(projectDueDate)}
						value={taskPayload.dueDate ? new Date(taskPayload.dueDate) : null}
						onChange={(newValue) => {
							const newDueDate = newValue ? newValue.toISOString() : "";

							// 1. Update payload
							setTaskPayload((prev) => ({
								...prev,
								dueDate: newDueDate,
							}));

							// 2. Validate just the dueDate field
							const fieldErrors = validateTaskPayload({ dueDate: newDueDate });

							// 3. Merge/clear errors
							setErrors((prevErrors) => {
								const newErrors = { ...prevErrors };
								if (fieldErrors.dueDate) {
									newErrors.dueDate = fieldErrors.dueDate;
								} else {
									delete newErrors.dueDate; // Remove error if valid
								}
								return newErrors;
							});
						}}
						slotProps={{
							textField: {
								fullWidth: true,
								margin: "none",
								error: !!errors.dueDate,
							},
						}}
					/>
					<Collapse in={!!errors.dueDate} sx={styles.errorCollapse}>
						<FormHelperText error sx={styles.helperText}>{errors.dueDate}</FormHelperText>
					</Collapse>
					</Box>
					<Box sx={styles.gridCell}>
					{/* State (read-only) */}
					<TextField fullWidth label="State" value={taskState || ""} readOnly />
					</Box>
					<Box sx={styles.gridCell}>
					{/* Priority */}
					<FormControl fullWidth error={!!errors.priority}>
						<InputLabel>Priority</InputLabel>
						<Select name="priority" value={taskPayload.priority} onChange={handleInputChange} label="Priority">
							<MenuItem value="LOW">Low</MenuItem>
							<MenuItem value="MEDIUM">Medium</MenuItem>
							<MenuItem value="HIGH">High</MenuItem>
						</Select>
					</FormControl>
					<Collapse in={!!errors.priority} sx={styles.errorCollapse}>
						<FormHelperText error sx={styles.helperText}>{errors.priority}</FormHelperText>
					</Collapse>
					</Box>
					<Box sx={styles.gridCell}>
					{/* Type */}
					<FormControl fullWidth error={!!errors.type}>
						<InputLabel>Type</InputLabel>
						<Select name="type" value={taskPayload.type} onChange={handleInputChange} label="Type">
							<MenuItem value="FEATURE">Feature</MenuItem>
							<MenuItem value="DEFECT">Defect</MenuItem>
							<MenuItem value="CUSTOMIZATION">Customization</MenuItem>
							<MenuItem value="BACKPORT">BackPort</MenuItem>
							<MenuItem value="FORWARDPORT">ForwardPort</MenuItem>
						</Select>
					</FormControl>
					<Collapse in={!!errors.type} sx={styles.errorCollapse}>
						<FormHelperText error sx={styles.helperText}>{errors.type}</FormHelperText>
					</Collapse>
					</Box>
					<Box sx={styles.gridCell}>
					{/* Assigned to */}
					<Autocomplete
						fullWidth
						// 1. Use dynamic options
						options={userOptions}
						getOptionLabel={(option) => option?.name || ""}
						value={taskPayload.assignedTo}
						onChange={(e, newValue) => {
							// ... (keep your existing state update and validation logic)
							// 1. Update payload
							setTaskPayload((prev) => ({ ...prev, assignedTo: newValue }));

							// 2. Validate just the assignedTo field
							const fieldErrors = validateTaskPayload({ assignedTo: newValue });

							// 3. Merge/clear errors
							setErrors((prevErrors) => {
								const newErrors = { ...prevErrors };
								if (fieldErrors.assignedTo) {
									newErrors.assignedTo = fieldErrors.assignedTo;
								} else {
									delete newErrors.assignedTo; // Remove error if valid
								}
								return newErrors;
							});
						}}
						// 2. Trigger search on input change
						// The second argument is the reason, we only want to search when "input" is changing
						onInputChange={(e, newInputValue, reason) => {
							if (reason === "input") {
								searchUsersByName(newInputValue);
							}
						}}
						sx={styles.autocomplete}
						renderInput={(params) => (
							<TextField
								{...params}
								label="Assigned To"
								error={!!errors.assignedTo}
								// Replace InputProps with slotProps targeting the 'input' component
								slotProps={{
									input: {
										// **CRITICAL**: Spread params.InputProps to keep Autocomplete's icons
										...params.InputProps,
										endAdornment: (
											<>
												{usersLoading ? <CircularProgress color="inherit" size={20} /> : null}
												{params.InputProps.endAdornment}
											</>
										),
									},
								}}
							/>
						)}
					/>
					<Collapse in={!!errors.assignedTo} sx={styles.errorCollapse}>
						<FormHelperText error sx={styles.helperText}>{errors.assignedTo}</FormHelperText>
					</Collapse>
					</Box>
					<Box sx={styles.gridCell}>
					{/* Target Version */}
					<TextField
						fullWidth
						label="Target Version"
						name="targetVersion"
						value={taskPayload.targetVersion}
						onChange={handleInputChange}
						error={!!errors.targetVersion}
						margin="none"
					/>
					<Collapse in={!!errors.targetVersion} sx={styles.errorCollapse}>
						<FormHelperText error sx={styles.helperText}>{errors.targetVersion}</FormHelperText>
					</Collapse>
					</Box>
					</Box>
					{/* Restricted Edit */}
					<Box sx={styles.restrictedRow}>
						<FormControlLabel control={<Checkbox checked={taskPayload.restrictedEdit} onChange={handleRestrictedEditChange} name="restrictedEdit" />} label="Restricted Edit" />
						<Tooltip title={<Typography sx={styles.tooltipText}>If checked, only task owners can modify this task.</Typography>} arrow>
							<InfoIcon color="action" sx={styles.infoIcon} />
						</Tooltip>
					</Box>
					</Paper>
				</form>
			</Container>
			</Box>
		</Dialog>
	);
};

export default CreateAndUpdateTask;
