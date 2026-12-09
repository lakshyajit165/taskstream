// src/pages/ProjectDetails.jsx
import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Box, Typography, CircularProgress, Button, Chip, Stack, Paper, Divider, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from "@mui/material";
import ReactMarkdown from "react-markdown";
import { ToastContext } from "../../context/ToastContext";
import { deleteProject, getProjectById } from "../../api/project/projects";
import resourceNotFoundLightTheme from "../../assets/resource_not_found_light_theme.png";
import resourceNotFoundDarkTheme from "../../assets/resource_not_foun_dark_theme.png";
import { CustomThemeContext } from "../../context/CustomThemeContext";
import { markdownComponents } from "../../components/markdownComponents";
import PageLayout from "../../components/layout/PageLayout";
import { dueDateStat } from "../../utils/dateUtils";
import { styles } from "../../components/styles/ProjectDetails.styles";

const ProjectDetails = () => {
	const { mode } = useContext(CustomThemeContext);
	const { id } = useParams();
	const navigate = useNavigate();
	const { showToast } = useContext(ToastContext);

	const [projectDetailsLoading, setProjectDetailsLoading] = useState(false);
	const [deleteProjectLoading, setDeleteProjectLoading] = useState(false);
	const [project, setProject] = useState(null);

	const [deleteProjectDialogOpen, setDeleteProjectDialogOpen] = useState(false);

	const handleDeleteProject = async () => {
		setDeleteProjectLoading(true);
		try {
			const response = await deleteProject(id);
			showToast(response.message, "success");
		} catch (error) {
			showToast(error.message || "Error deleting project", "error");
		} finally {
			setDeleteProjectLoading(false);
			setDeleteProjectDialogOpen(false);
			navigate("/projects");
		}
	};

	useEffect(() => {
		const fetchProject = async () => {
			setProjectDetailsLoading(true);
			try {
				const response = await getProjectById(id);
				setProject(response.data);
			} catch (error) {
				showToast(error.message || "Error fetching project", "error");
			} finally {
				setProjectDetailsLoading(false);
			}
		};

		fetchProject();
	}, [id]);

	if (projectDetailsLoading) {
		return (
			<Container sx={styles.loadingContainer}>
				<Box sx={styles.loading}>
					<CircularProgress />
				</Box>
			</Container>
		);
	}

	if (!project) {
		return (
			<Box sx={styles.notFound}>
				<img
					src={mode === "light" ? resourceNotFoundLightTheme : resourceNotFoundDarkTheme}
					alt="Page not found illustration" // Improved alt text
					style={styles.notFoundImg}
				/>
				<Typography variant="body1" color="text.secondary" sx={styles.notFoundText}>
					Project not found
				</Typography>
			</Box>
		);
	}

	const tagChips =
		project.tags && project.tags.length > 0 ? (
			<Stack direction="row" sx={styles.tagList}>
				{project.tags.map((tag, index) => (
					<Chip key={index} label={tag} size="small" sx={styles.tagChip} />
				))}
			</Stack>
		) : undefined;

	return (
		<PageLayout title={project.title} meta={tagChips} stat={dueDateStat(project.dueDate, "project")} maxWidth={900}>
			<Paper elevation={0} sx={styles.paper}>
				<Typography variant="overline" color="text.secondary" sx={styles.descriptionLabel}>
					Description
				</Typography>
				{/* Description (Markdown, no border) */}
				<Box sx={styles.description}>
					<ReactMarkdown components={markdownComponents}>{project.description}</ReactMarkdown>
				</Box>

				<Divider sx={styles.divider} />

				{/* Due Date */}
				<Typography variant="body1" sx={styles.dueDate}>
					<strong>Due Date:</strong> {new Date(project.dueDate).toLocaleDateString()}
				</Typography>

				{/* Buttons */}
				{project && project.additionalParams && project.additionalParams.isEditable ? (
					<Box sx={styles.actions}>
						<Button variant="contained" color="primary" onClick={() => navigate(`/projects/edit/${project.id}`)}>
							Update
						</Button>
						<Button variant="outlined" color="error" onClick={() => setDeleteProjectDialogOpen(true)}>
							Delete
						</Button>{" "}
					</Box>
				) : (
					<></>
				)}

				<Dialog
					open={deleteProjectDialogOpen}
					onClose={() => setDeleteProjectDialogOpen(false)}
					aria-labelledby="delete-project-dialog-title"
					aria-describedby="delete-project-dialog-description"
					sx={styles.dialog}
					maxWidth="sm"
				>
					<DialogTitle id="delete-project-dialog-title">{"Delete Project"}</DialogTitle>
					<DialogContent>
						<DialogContentText id="delete-project-dialog-description">
							Deleting this project will permanently delete all linked tasks. Are you sure you wish to delete this project?
						</DialogContentText>
					</DialogContent>
					<DialogActions sx={styles.dialogActions}>
						<Button variant="contained" onClick={handleDeleteProject} loading={deleteProjectLoading} loadingIndicator="Deleting project...">
							Yes
						</Button>
						<Button variant="outlined" onClick={() => setDeleteProjectDialogOpen(false)} autoFocus>
							Cancel
						</Button>
					</DialogActions>
				</Dialog>
			</Paper>
		</PageLayout>
	);
};

export default ProjectDetails;
