import React from "react";
import { Box, Typography } from "@mui/material";

/**
 * Shared page frame for the signed-in screens: a green hero band with a large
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
	<Box sx={{ minWidth: 0 }}>
		<Box
			component="header"
			sx={{
				bgcolor: "brand.band",
				color: "brand.onBand",
				px: { xs: 2, sm: 4 },
				pt: { xs: 3, sm: 5 },
				pb: { xs: 9, sm: 11 },
			}}
		>
			<Box
				sx={{
					maxWidth,
					mx: "auto",
					display: "flex",
					flexDirection: { xs: "column", md: "row" },
					alignItems: { xs: "stretch", md: "flex-end" },
					justifyContent: "space-between",
					gap: { xs: 3, md: 4 },
				}}
			>
				<Box sx={{ minWidth: 0, flex: 1 }}>
					<Typography
						variant="h1"
						component="h1"
						sx={{
							fontWeight: 400,
							fontSize: { xs: "2.25rem", sm: "3.25rem", md: "4rem" },
							lineHeight: 1.1,
							letterSpacing: "-0.02em",
							overflowWrap: "anywhere",
						}}
					>
						{title}
					</Typography>
					{subtitle && (
						<Typography variant="body1" sx={{ mt: 2, maxWidth: 640, color: "brand.onBandMuted", fontSize: { xs: "1rem", sm: "1.125rem" } }}>
							{subtitle}
						</Typography>
					)}
					{meta && <Box sx={{ mt: 2 }}>{meta}</Box>}
					{actions && <Box sx={{ mt: 3, display: "flex", gap: 1.5, flexWrap: "wrap" }}>{actions}</Box>}
				</Box>

				{stat && (
					<Box
						sx={{
							bgcolor: "brand.accent",
							color: "brand.onAccent",
							borderRadius: 1,
							px: { xs: 2.5, sm: 3.5 },
							py: { xs: 2, sm: 3 },
							display: "flex",
							alignItems: "baseline",
							gap: 2,
							flexShrink: 0,
							alignSelf: { xs: "stretch", md: "auto" },
							// Fixed footprint so the header never shifts when the tile's numbers or label change.
							boxSizing: "border-box",
							minWidth: { md: 340 },
							minHeight: { xs: 104, sm: 156 },
						}}
					>
						<Typography component="span" sx={{ fontSize: { xs: "3.5rem", sm: "5rem" }, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.03em" }}>
							{stat.value}
						</Typography>
						<Typography component="span" sx={{ fontSize: { xs: "0.95rem", sm: "1.1rem" }, maxWidth: 160, minHeight: "2.6em" }}>
							{stat.label}
						</Typography>
					</Box>
				)}
			</Box>
		</Box>

		<Box sx={{ px: { xs: 1.5, sm: 4 }, pb: 4, mt: { xs: -6, sm: -7 }, minWidth: 0 }}>
			<Box sx={{ maxWidth, mx: "auto", minWidth: 0 }}>{children}</Box>
		</Box>
	</Box>
);

export default PageLayout;
