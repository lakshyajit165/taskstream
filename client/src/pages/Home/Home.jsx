// src/pages/Home.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { Box, Typography, Autocomplete, TextField, Paper, CircularProgress, Button, IconButton, ToggleButton, ToggleButtonGroup, Pagination } from "@mui/material";
import { ToastContext } from "../../context/ToastContext";
import { getAllProjects, searchProjects } from "../../api/project/projects";
import { buildQueryParams } from "../../api/utils/apiUtils";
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
import { styles } from "../../components/styles/Home.styles";

const PAGE_SUBTITLE = "Pick a project to see its tasks, then move work between columns as it progresses.";
const PROJECTS_PAGE_SIZE = 10;

// Dropdown container for the project selector: the option list plus a pagination footer.
// Defined at module level so its identity is stable across renders (otherwise the popup remounts).
const ProjectListPaper = ({ children, projectPage, projectTotalPages, projectResultsTotal, onProjectPageChange, ...paperProps }) => (
	<Paper {...paperProps}>
		{children}
		{projectResultsTotal > 0 && (
			// preventDefault on mousedown keeps focus in the input; otherwise the blur closes the dropdown before the click lands.
			<Box sx={styles.projectPagination} onMouseDown={(event) => event.preventDefault()}>
				<Typography variant="caption" color="text.secondary">
					{projectResultsTotal} {projectResultsTotal === 1 ? "project" : "projects"}
				</Typography>
				<Pagination size="small" color="primary" count={Math.max(projectTotalPages, 1)} page={projectPage} onChange={onProjectPageChange} siblingCount={0} />
			</Box>
		)}
	</Paper>
);

const Home = () => {
	const { showToast } = useContext(ToastContext);
	// fetch project from context
	const { selectedProject, setSelectedProject } = useContext(ProjectContext);
	const [projects, setProjects] = useState([]);
	const [projectsTotalElements, setProjectsTotalElements] = useState(0);
	const [projectsLoading, setProjectsLoading] = useState(false);
	const [projectSearchText, setProjectSearchText] = useState("");
	const [projectPage, setProjectPage] = useState(1);
	const [projectTotalPages, setProjectTotalPages] = useState(0);
	// Total matches for the current query (search text or all); drives the dropdown footer.
	const [projectResultsTotal, setProjectResultsTotal] = useState(0);
	const [projectInputValue, setProjectInputValue] = useState(selectedProject?.title ?? "");
	const projectSearchTimeoutRef = useRef(null);
	const [tasks, setTasks] = useState([]);
	const [tasksLoading, setTasksLoading] = useState(false);
	const [openCreateAndUpdateTaskDialog, setOpenCreateAndUpdateTaskDialog] = useState(false);
	const [taskState, setTaskState] = useState(null);
	// Presentation-only: "dashboard" (kanban board) or "timeline" of the tasks already loaded.
	const [view, setView] = useState("dashboard");
	// flag that denotes tasks created in the current session - irrespective of the number of "tasks"
	const [taskCreatedFlag, setTaskCreatedFlag] = useState(0);
	const navigate = useNavigate();

	// Keep the selector input in sync when a project is selected elsewhere.
	useEffect(() => {
		setProjectInputValue(selectedProject?.title ?? "");
	}, [selectedProject?.id, selectedProject?.title]);

	useEffect(() => () => clearTimeout(projectSearchTimeoutRef.current), []);

	// Fetch projects for the selector and search across the full result set when text is entered.
	useEffect(() => {
		let isCurrentRequest = true;

		const fetchProjects = async () => {
			setProjectsLoading(true);
			try {
				const queryParams = buildQueryParams({ searchText: projectSearchText }, projectPage, PROJECTS_PAGE_SIZE);
				const response = projectSearchText
					? await searchProjects(queryParams)
					: await getAllProjects(projectPage, PROJECTS_PAGE_SIZE);
				if (!isCurrentRequest) return;

				setProjects(response.data.projects || []);
				setProjectTotalPages(response.data.totalPages ?? 0);
				setProjectResultsTotal(response.data.totalElements ?? 0);
				if (!projectSearchText) {
					setProjectsTotalElements(response.data.totalElements ?? 0);
				}
			} catch (error) {
				if (!isCurrentRequest) return;
				setProjects([]);
				setProjectTotalPages(0);
				setProjectResultsTotal(0);
				if (!projectSearchText) {
					setProjectsTotalElements(0);
					setSelectedProject(null);
				}
				showToast(error.message || "Failed to load projects", "error");
			} finally {
				if (isCurrentRequest) setProjectsLoading(false);
			}
		};

		fetchProjects();
		return () => {
			isCurrentRequest = false;
		};
	}, [projectSearchText, projectPage, setSelectedProject, showToast]);

	const handleProjectInputChange = (event, value, reason) => {
		setProjectInputValue(value);

		if (reason === "reset") return;

		if (projectSearchTimeoutRef.current) {
			clearTimeout(projectSearchTimeoutRef.current);
		}

		if (reason === "clear") {
			setProjectSearchText("");
			setProjectPage(1);
			return;
		}

		if (reason === "input") {
			projectSearchTimeoutRef.current = setTimeout(() => {
				setProjectSearchText(value.trim());
				setProjectPage(1);
			}, 300);
		}
	};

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
	const projectOptions = selectedProject && !projects.some((project) => project.id === selectedProject.id) ? [selectedProject, ...projects] : projects;
	const handleProjectChange = (event, newValue) => {
		if (projectSearchTimeoutRef.current) {
			clearTimeout(projectSearchTimeoutRef.current);
		}
		setSelectedProject(newValue);
		setProjectInputValue(newValue?.title ?? "");
		setProjectSearchText("");
		setProjectPage(1);
	};
	const handleProjectPageChange = (event, newPage) => setProjectPage(newPage);
	// Heading, subtitle and stat tile keep a fixed position and size whether or not a project is selected;
	// the selected project's name lives in the selector below the header.
	const pageStat = selectedProject
		? (dueDateStat(selectedProject.dueDate, "project") ?? { value: "–", label: "project due date not set" })
		: { value: projectsTotalElements, label: projectsTotalElements === 1 ? "project available" : "projects available" };

	return (
		<PageLayout title="Task board" subtitle={PAGE_SUBTITLE} stat={pageStat} maxWidth={1600}>
			<Paper elevation={0} sx={styles.paper}>
				{/* Project selector + status summary */}
				<Box sx={styles.toolbar}>
					<Autocomplete
						options={projectOptions}
						getOptionLabel={(option) => option.title}
						isOptionEqualToValue={(option, value) => option.id === value.id}
						filterOptions={(options) => options}
						filterSelectedOptions
						value={selectedProject}
						inputValue={projectInputValue}
						onChange={handleProjectChange}
						onInputChange={handleProjectInputChange}
						loading={projectsLoading}
						slots={{ paper: ProjectListPaper }}
						slotProps={{ paper: { projectPage, projectTotalPages, projectResultsTotal, onProjectPageChange: handleProjectPageChange } }}
						renderInput={(params) => <TextField {...params} size="small" label="Select Project" placeholder="Search project..." />}
						sx={styles.projectSelect}
					/>
					{selectedProject && (
						<ToggleButtonGroup
							value={view}
							exclusive
							size="small"
							color="primary"
							onChange={(event, nextView) => nextView && setView(nextView)}
							aria-label="Task view"
							sx={styles.viewToggleGroup}
						>
							<ToggleButton value="dashboard" aria-label="Dashboard view" sx={styles.viewToggleButton}>
								<ViewColumnOutlinedIcon fontSize="small" />
								Dashboard
							</ToggleButton>
							<ToggleButton value="timeline" aria-label="Timeline view" sx={styles.viewToggleButton}>
								<TimelineOutlinedIcon fontSize="small" />
								Timeline
							</ToggleButton>
						</ToggleButtonGroup>
					)}
				</Box>
				{/* Show image if no project selected */}
				{!selectedProject ? (
					<Box sx={styles.emptyState}>
						<img src={scrumBoardImg} alt="Scrum Board" style={styles.emptyStateImg} />
						<Typography variant="body1" color="text.secondary">
							No project selected. Please select a project to view the tasks.
						</Typography>
					</Box>
				) : tasksLoading ? (
					<Box sx={styles.loading}>
						<CircularProgress />
					</Box>
				) : view === "timeline" ? (
					<TaskTimeline tasks={tasks} projectDueDate={selectedProject.dueDate} onOpenTask={viewTask} />
				) : (
					<Box sx={styles.board}>
						{Object.entries(groupedTasks).map(([taskState, taskList]) => (
							<Box key={taskState} sx={styles.column}>
								{/* Header row with taskState and + button */}
								<Box sx={styles.columnHeader}>
									<TaskStatus state={taskState} count={taskList.length} size="medium" />
									<Button variant="outlined" size="small" onClick={() => createTask(taskState)} startIcon={<AddIcon />}>
										Add
									</Button>
								</Box>

								{/* Task list */}
								{taskList.length > 0 ? (
									<Box sx={styles.taskList}>
										{taskList.map((task) => (
											<Paper
												key={task.id}
												variant="outlined"
												sx={styles.taskCard(TASK_STATUS[task.state]?.color ?? "divider")}
											>
												<Typography
													variant="body1"
													sx={styles.taskTitle}
													title={task.title}
												>
													{task.title}
												</Typography>
												<Box sx={styles.taskActions}>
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
									<Typography variant="body2" color="text.secondary" sx={styles.noTasks}>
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
