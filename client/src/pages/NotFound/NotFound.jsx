import React from "react";
import { Box, Typography } from "@mui/material";
import notFoundPage from "../../assets/page_not_found.png";
import { styles } from "../../components/styles/NotFound.styles";

const NotFound = () => {
	return (
		<Box sx={styles.root}>
			<img
				src={notFoundPage}
				alt="Page not found illustration" // Improved alt text
				style={styles.image}
			/>
			<Typography variant="body1" color="text.secondary" sx={styles.message}>
				The page you're looking for could not be found
			</Typography>
		</Box>
	);
};

export default NotFound;
