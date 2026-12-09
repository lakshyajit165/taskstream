import React from "react";
import { Snackbar, Box } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Slide from "@mui/material/Slide";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import InfoIcon from "@mui/icons-material/Info";

import { styles } from "./Toast.styles";

const maxMessageLength = 100;
function SlideTransition(props) {
	return <Slide {...props} direction="up" />;
}

const Toast = ({ open, onClose, severity = "info", message }) => {
	const action = (
		<React.Fragment>
			<IconButton size="small" aria-label="close" color="inherit" onClick={onClose}>
				<CloseIcon fontSize="small" />
			</IconButton>
		</React.Fragment>
	);

	const truncate = (str) => {
		if (str.length > maxMessageLength) {
			// Subtract 3 from maxLength to account for the '...' ellipsis
			return str.slice(0, maxMessageLength - 3) + "...";
		}
		return str;
	};
	const fullMessage = typeof message === "string" ? message : String(message ?? "");

	// choose icon based on severity
	const getIcon = () => {
		switch (severity) {
			case "success":
				return <CheckCircleIcon fontSize="small" sx={styles.icon("success.main")} />;
			case "error":
				return <CancelIcon fontSize="small" sx={styles.icon("error.main")} />;
			case "info":
			default:
				return <InfoIcon fontSize="small" sx={styles.icon("info.main")} />;
		}
	};

	return (
		<Snackbar
			open={open}
			autoHideDuration={3000}
			onClose={onClose}
			anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
			message={
				<Box sx={styles.message}>
					{getIcon()}
					<Box component="span" sx={styles.messageText}>
						{truncate(fullMessage)}
					</Box>
				</Box>
			}
			action={action}
			slots={{ transition: SlideTransition }}
			slotProps={{
				// Target the internal SnackbarContent root element
				content: {
					sx: styles.content(severity),
				},
			}}
		/>
	);
};

export default Toast;
