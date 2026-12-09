import React from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";

import { styles } from "./styles/ProductDescription.styles";

const items = [
	{
		icon: <LightbulbOutlinedIcon sx={styles.icon} />,
		title: "Lightweight & Free",
		description: "A lightweight and free tool to handle your project management needs.",
	},
	{
		icon: <GroupsOutlinedIcon sx={styles.icon} />,
		title: "Perfect for Agile Teams",
		description: "Suitable for task management across small to mid-sized teams.",
	},
	{
		icon: <RocketLaunchOutlinedIcon sx={styles.icon} />,
		title: "Quick Setup",
		description: "Easy to setup and get started with task management in minutes.",
	},
];

export default function ProductDescription() {
	return (
		<Stack sx={styles.root}>
			<Box sx={styles.logo}>
				{/* Replace SitemarkIcon with your logo component */}
				{/* <YourLogoComponent /> */}
			</Box>
			{items.map((item, index) => (
				<Stack key={index} direction="row" sx={styles.item}>
					{item.icon}
					<div>
						<Typography gutterBottom sx={styles.title}>
							{item.title}
						</Typography>
						<Typography variant="body2" sx={styles.description}>
							{item.description}
						</Typography>
					</div>
				</Stack>
			))}
		</Stack>
	);
}
