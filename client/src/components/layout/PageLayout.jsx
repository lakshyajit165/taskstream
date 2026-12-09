import React from "react";
import { Box, Typography } from "@mui/material";
import { styles } from "../styles/PageLayout.styles";

/**
 * Shared page frame for the signed-in screens: a hero band with a large
 * headline (and optional highlighted stat) followed by content that overlaps the
 * band, as in the approved design.
 *
 * Props:
 *  - title / subtitle: hero copy
 *  - stat: optional { value, label } rendered as the highlighted tile
 *  - meta: optional node rendered under the subtitle (chips, status, ...)
 *  - actions: optional node rendered under the hero copy (buttons)
 *  - maxWidth: max content width in px
 */
const PageLayout = ({ title, subtitle, stat, meta, actions, maxWidth = 1200, children }) => (
	<Box sx={styles.root}>
		<Box component="header" sx={styles.header}>
			<Box sx={styles.heroInner(maxWidth)}>
				<Box sx={styles.heroCopy}>
					<Typography variant="h1" component="h1" sx={styles.title}>
						{title}
					</Typography>
					{subtitle && (
						<Typography variant="body1" sx={styles.subtitle}>
							{subtitle}
						</Typography>
					)}
					{meta && <Box sx={styles.meta}>{meta}</Box>}
					{actions && <Box sx={styles.actions}>{actions}</Box>}
				</Box>

				{stat && (
					<Box sx={styles.stat}>
						<Typography component="span" sx={styles.statValue}>
							{stat.value}
						</Typography>
						<Typography component="span" sx={styles.statLabel}>
							{stat.label}
						</Typography>
					</Box>
				)}
			</Box>
		</Box>

		<Box sx={styles.content}>
			<Box sx={styles.contentInner(maxWidth)}>{children}</Box>
		</Box>
	</Box>
);

export default PageLayout;
