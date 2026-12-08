// src/pages/Home.jsx
import React, { useState, useEffect, useContext } from "react";
import { Box, Typography, Autocomplete, TextField, Paper, CircularProgress, Button, IconButton, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { ToastContext } from "../../context/ToastContext";
import { getProjects } from "../../api/project/projects";
import { getTasksByProject, updateTask } from "../../api/task/tasks";
import AddIcon from "@mui/icons-material/Add";
import scrumBoardImg from "../../assets/scrum_board.png";
import CreateAndUpdateTask from "../../components/CreateAndUpdateTask";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import InfoOutlineIcon from "@mui/icons-material/InfoOutline";
import PageLayout from "../../components/layout/PageLayout";
import TaskStatus from "../../components/TaskStatus";
import TaskTimeline from "../../components/TaskTimeline";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import { TASK_STATUS } from "../../components/taskStatusMeta";
import { dueDateStat } from "../../utils/dateUtils";
import { useNavigate } from "react-router-dom";
import { ProjectContext } from "../../context/ProjectContext";

const PAGE_SUBTITLE = "Pick a project to see its tasks, then move work between columns as it progresses.";

const Home = () => {
	const { showToast } = useContext(ToastContext);
	// fetch project from context
	const { selectedProject, setSelectedProject } = useContext(ProjectContext);
	const [projects, setProjects] = useState([]);
	const [tasks, setTasks] = useState([]);
	const [tasksLoading, setTasksLoading] = useState(false);
	const [openCreateAndUpdateTaskDialog, setOpenCreateAndUpdateTaskDialog] = useState(false);
	const [taskState, setTaskState] = useState(null);
	// Presentation-only: "dashboard" (kanban board) or "timeline" of the tasks already loaded.
	const [view, setView] = useState("dashboard");
	// flag that denotes tasks created in the current session - irrespective of the number of "tasks"
	const [taskCreatedFlag, setTaskCreatedFlag] = useState(0);
	const navigate = useNavigate();

	// Fetch projects
	useEffect(() => {
		const fetchProjects = async () => {
			try {
				const response = await getProjects(1, 10);
				setProjects(response.data.projects || []);
			} catch (error) {
				showToast(error.message || "Failed to load projects", "error");
				setSelectedProject(null);
			}
		};
		fetchProjects();
	}, []);

	// Fetch tasks for selected project
	useEffect(() => {
		if (selectedProject) {
			setTasksLoading(true);
			const fetchTasks = async () => {
				try {
					const response = await getTasksByProject(selectedProject.id, 1, 100);
					setTasks(response.data.tasks || []);
				} catch (error) {
					showToast(error.message || "Failed to load tasks", "error");
					setSelectedProject(null);
				} finally {
					setTasksLoading(false);
				}
			};
			fetchTasks();
		}
	}, [selectedProject, taskCreatedFlag]); // useEffect is triggered when taskCount changes in order to fetch the tasks for the selected project

	// Group tasks by state
	const groupedTasks = {
		NEW: [],
		IN_PROGRESS: [],
		COMPLETE: [],
		BACKLOG: [],
	};

	tasks.forEach((task) => {
		if (task.state) {
			groupedTasks[task.state]?.push(task);
		}
	});

	const createTask = (taskState) => {
		setTaskState(taskState);
		setOpenCreateAndUpdateTaskDialog(true);
	};

	const onTaskCreationSuccess = () => {
		setTaskCreatedFlag(taskCreatedFlag + 1);
		setOpenCreateAndUpdateTaskDialog(false);
	};

	const viewTask = (taskId) => {
		navigate(`/tasks/${taskId}`);
	};

	// Helper function to find the next/previous taskState
	const getNextState = (currentTaskState, direction) => {
		const currentIndex = Object.keys(groupedTasks).indexOf(currentTaskState);
		const newIndex = direction === "left" ? currentIndex - 1 : currentIndex + 1;

		// Return the new taskState if valid, otherwise return null
		return Object.keys(groupedTasks)[newIndex] || null;
	};

	// --- NEW FUNCTIONALITY: Optimistic taskState Update ---
	const updateTaskState = async (task, direction) => {
		const currentTaskState = task.state;
		const newStatus = getNextState(currentTaskState, direction);

		if (!newStatus) return; // Exit if movement is invalid (e.g., trying to move left from NEW)

		const prevTasks = tasks; // Capture current state for rollback

		// 1. Create the fully updated task object for the API payload
		const updatedTaskPayload = {
			...task, // Use the task object closed over by the function (all existing fields)
			state: newStatus, // OVERWRITE the state field with the correct new value
		};

		// 2. Optimistic UI Update (The correct version for immediate visual feedback)
		setTasks(
			prevTasks.map(
				(t) => (t.id === task.id ? updatedTaskPayload : t) // Use the new object here too
			)
		);
		// 3. Trigger API Request
		try {
			// The existing updateTask API expects taskPayload as the second argument
			const response = await updateTask(task.id, updatedTaskPayload);

			if (response.error) {
				throw new Error(response.message || "Unknown API error");
			}
			// If API successful (200), no toast or further action needed
		} catch (error) {
			// 3. If API fails, rollback state and show error
			showToast(error.message || "Failed to move task. Reverting state.", "error");

			// Revert the task state by setting tasks back to previous state
			setTasks(
				prevTasks.map(
					(t) => (t.id === task.id ? task : t) // Use the new object here too
				)
			);
		}
	};

	const createAndUpdateTaskProps = {
		open: openCreateAndUpdateTaskDialog,
		onClose: () => setOpenCreateAndUpdateTaskDialog(false),
		projectId: selectedProject ? selectedProject.id : "",
		projectName: selectedProject ? selectedProject.title : "",
		projectDueDate: selectedProject ? selectedProject.dueDate : "",
		taskState: taskState,
		onTaskSave: onTaskCreationSuccess,
		task: null,
		mode: "create",
	};

	const stateKeys = Object.keys(groupedTasks);
	// Heading, subtitle and stat tile keep a fixed position and size whether or not a project is selected;
	// the selected project's name lives in the selector below the header.
	const pageStat = selectedProject
		? (dueDateStat(selectedProject.dueDate, "project") ?? { value: "–", label: "project due date not set" })
		: { value: projects.length, label: projects.length === 1 ? "project available" : "projects available" };

	return (
		<PageLayout title="Task board" subtitle={PAGE_SUBTITLE} stat={pageStat} maxWidth={1600}>
			<Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, minWidth: 0 }}>
				{/* Project selector + status summary */}
				<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 3 }}>
					<Autocomplete
						options={projects}
						getOptionLabel={(option) => option.title}
						value={selectedProject}
						onChange={(event, newValue) => setSelectedProject(newValue)}
						renderInput={(params) => <TextField {...params} size="small" label="Select Project" placeholder="Search project..." />}
						sx={{ width: "100%", maxWidth: { sm: 360 } }}
					/>
					{selectedProject && (
						<ToggleButtonGroup
							value={view}
							exclusive
							size="small"
							color="primary"
							onChange={(event, nextView) => nextView && setView(nextView)}
							aria-label="Task view"
							sx={{ ml: { sm: "auto" } }}
						>
							<ToggleButton value="dashboard" aria-label="Dashboard view" sx={{ px: 1.75, gap: 0.75, fontWeight: 600 }}>
								<ViewColumnOutlinedIcon fontSize="small" />
								Dashboard
							</ToggleButton>
							<ToggleButton value="timeline" aria-label="Timeline view" sx={{ px: 1.75, gap: 0.75, fontWeight: 600 }}>
								<TimelineOutlinedIcon fontSize="small" />
								Timeline
							</ToggleButton>
						</ToggleButtonGroup>
					)}
				</Box>

				{/* Show image if no project selected */}
				{!selectedProject ? (
					<Box
						sx={{
							display: "flex",
							flexDirection: "column",
							justifyContent: "center",
							alignItems: "center",
							px: 2,
							py: 3,
							textAlign: "center",
						}}
					>
						<img
							src={scrumBoardImg}
							alt="Scrum Board"
							style={{
								width: "100%",
								maxWidth: "400px",
								height: "auto",
								borderRadius: "8px",
							}}
						/>
						<Typography variant="body1" color="text.secondary">
							No project selected. Please select a project to view the tasks.
						</Typography>
					</Box>
				) : tasksLoading ? (
					<Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
						<CircularProgress />
					</Box>
				) : view === "timeline" ? (
					<TaskTimeline tasks={tasks} projectDueDate={selectedProject.dueDate} onOpenTask={viewTask} />
				) : (
					<Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
						{Object.entries(groupedTasks).map(([taskState, taskList]) => (
							<Box key={taskState} sx={{ minWidth: 0, bgcolor: "background.default", border: 1, borderColor: "divider", borderRadius: 1, p: 1.5 }}>
								{/* Header row with taskState and + button */}
								<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1 }}>
									<TaskStatus state={taskState} count={taskList.length} size="medium" />
									<Button variant="outlined" size="small" onClick={() => createTask(taskState)} startIcon={<AddIcon />}>
										Add
									</Button>
								</Box>

								{/* Task list */}
								{taskList.length > 0 ? (
									<Box
										sx={{
											display: "flex",
											flexDirection: "column",
											gap: 1,
											maxHeight: "450px",
											overflowY: "auto",
										}}
									>
										{taskList.map((task) => (
											<Paper
												key={task.id}
												variant="outlined"
												sx={{
													display: "flex",
													justifyContent: "space-between",
													alignItems: "center",
													p: 1.25,
													borderLeft: 3,
													borderLeftColor: TASK_STATUS[task.state]?.color ?? "divider",
												}}
											>
												<Typography
													variant="body1"
													sx={{
														fontWeight: 600,
														flexGrow: 1,
														minWidth: 0,
														mr: 1,
														overflow: "hidden",
														display: "-webkit-box",
														WebkitLineClamp: 2,
														WebkitBoxOrient: "vertical",
														overflowWrap: "anywhere",
													}}
													title={task.title}
												>
													{task.title}
												</Typography>
												<Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
													<IconButton size="small" aria-label="move left" disabled={stateKeys.indexOf(taskState) === 0} onClick={() => updateTaskState(task, "left")}>
														<KeyboardArrowLeftIcon fontSize="small" />
													</IconButton>
													<IconButton size="small" aria-label="move right" disabled={stateKeys.indexOf(taskState) === stateKeys.length - 1} onClick={() => updateTaskState(task, "right")}>
														<KeyboardArrowRightIcon fontSize="small" />
													</IconButton>
													<IconButton size="small" aria-label="more options" onClick={() => viewTask(task.id)}>
														<InfoOutlineIcon fontSize="small" />
													</IconButton>
												</Box>
											</Paper>
										))}
									</Box>
								) : (
									<Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
										No tasks found.
									</Typography>
								)}
							</Box>
						))}
					</Box>
				)}
			</Paper>
			{openCreateAndUpdateTaskDialog && <CreateAndUpdateTask config={createAndUpdateTaskProps} />}
		</PageLayout>
	);
};

export default Home;
