import React from "react";
import { Box, Container, Typography, Button, Grid, Card, CardContent, AppBar, Toolbar, Stack, Paper } from "@mui/material";
import { CheckCircleOutline, Speed, Groups, Security, Insights, CloudQueue } from "@mui/icons-material";
import { styles } from "../../components/styles/Landing.styles";

const Landing = () => {
	const features = [
		{
			icon: <CheckCircleOutline sx={styles.featureIcon} />,
			title: "Intuitive Task Management",
			description: "Create, organize, and track tasks effortlessly with our clean and simple interface.",
		},
		{
			icon: <Groups sx={styles.featureIcon} />,
			title: "Team Collaboration",
			description: "Work seamlessly with your team, assign tasks, and keep everyone in sync.",
		},
		{
			icon: <Speed sx={styles.featureIcon} />,
			title: "Lightning Fast",
			description: "Built with modern tech stack for optimal performance and responsiveness.",
		},
		{
			icon: <Insights sx={styles.featureIcon} />,
			title: "Smart Analytics",
			description: "Gain insights into productivity trends and project progress with detailed analytics.",
		},
		{
			icon: <Security sx={styles.featureIcon} />,
			title: "Secure & Private",
			description: "Your data is protected with enterprise-grade security and encryption.",
		},
		{
			icon: <CloudQueue sx={styles.featureIcon} />,
			title: "Cloud Synced",
			description: "Access your tasks from anywhere, anytime with automatic cloud synchronization.",
		},
	];

	return (
		<Box sx={styles.root}>
			{/* Navigation Bar */}
			<AppBar position="static" elevation={0} sx={styles.appBar}>
				<Toolbar>
					<Typography variant="h5" sx={styles.logo}>
						TaskStream
					</Typography>
					<Stack direction="row" spacing={2}>
						<Button color="inherit" sx={styles.navButton}>
							Features
						</Button>
						<Button color="inherit" sx={styles.navButton}>
							About
						</Button>
						<Button variant="outlined" color="primary">
							Sign In
						</Button>
						<Button variant="contained" color="primary">
							Get Started
						</Button>
					</Stack>
				</Toolbar>
			</AppBar>

			{/* Hero Section */}
			<Box
				sx={styles.hero}
			>
				<Container maxWidth="lg">
					<Grid container spacing={4} alignItems="center">
						<Grid item xs={12} md={6}>
							<Typography variant="h2" component="h1" gutterBottom sx={styles.heroTitle}>
								Streamline Your Workflow
							</Typography>
							<Typography variant="h5" paragraph sx={styles.heroSubtitle}>
								The modern task management solution for teams that want to get things done efficiently.
							</Typography>
							<Stack direction="row" spacing={2}>
								<Button
									variant="contained"
									size="large"
									sx={styles.heroPrimaryButton}
								>
									Start Free Trial
								</Button>
								<Button
									variant="outlined"
									size="large"
									sx={styles.heroSecondaryButton}
								>
									Watch Demo
								</Button>
							</Stack>
						</Grid>
						<Grid item xs={12} md={6}>
							<Paper
								elevation={8}
								sx={styles.heroPanel}
							>
								<Typography variant="h6" gutterBottom>
									✨ Ready to boost productivity?
								</Typography>
								<Typography variant="body2" sx={styles.heroPanelText}>
									Join thousands of teams already using TaskStream to manage their projects efficiently.
								</Typography>
							</Paper>
						</Grid>
					</Grid>
				</Container>
			</Box>

			{/* Features Section */}
			<Container maxWidth="lg" sx={styles.featuresSection}>
				<Box sx={styles.featuresHeader}>
					<Typography variant="h3" component="h2" gutterBottom sx={styles.featuresTitle}>
						Everything You Need
					</Typography>
					<Typography variant="h6" color="text.secondary" sx={styles.featuresSubtitle}>
						Powerful features designed to help you and your team stay organized and productive.
					</Typography>
				</Box>

				<Grid container spacing={4}>
					{features.map((feature, index) => (
						<Grid item xs={12} sm={6} md={4} key={index}>
							<Card
								elevation={0}
								sx={styles.featureCard}
							>
								<CardContent>
									<Box sx={styles.featureIconWrapper}>{feature.icon}</Box>
									<Typography variant="h6" gutterBottom sx={styles.featureTitle}>
										{feature.title}
									</Typography>
									<Typography variant="body2" color="text.secondary">
										{feature.description}
									</Typography>
								</CardContent>
							</Card>
						</Grid>
					))}
				</Grid>
			</Container>

			{/* Stats Section */}
			<Box sx={styles.statsSection}>
				<Container maxWidth="lg">
					<Grid container spacing={4} textAlign="center">
						<Grid item xs={12} md={4}>
							<Typography variant="h3" sx={styles.statValue}>
								10K+
							</Typography>
							<Typography variant="h6">Active Users</Typography>
						</Grid>
						<Grid item xs={12} md={4}>
							<Typography variant="h3" sx={styles.statValue}>
								50K+
							</Typography>
							<Typography variant="h6">Tasks Completed</Typography>
						</Grid>
						<Grid item xs={12} md={4}>
							<Typography variant="h3" sx={styles.statValue}>
								99.9%
							</Typography>
							<Typography variant="h6">Uptime</Typography>
						</Grid>
					</Grid>
				</Container>
			</Box>

			{/* CTA Section */}
			<Container maxWidth="md" sx={styles.ctaSection}>
				<Paper
					elevation={0}
					sx={styles.ctaCard}
				>
					<Typography variant="h3" gutterBottom sx={styles.ctaTitle}>
						Ready to Get Started?
					</Typography>
					<Typography variant="h6" paragraph sx={styles.ctaSubtitle}>
						Join TaskStream today and transform the way you manage tasks.
					</Typography>
					<Button
						variant="contained"
						size="large"
						sx={styles.ctaButton}
					>
						Start Your Free Trial
					</Button>
				</Paper>
			</Container>

			{/* Footer */}
			<Box sx={styles.footer}>
				<Container maxWidth="lg">
					<Grid container spacing={4}>
						<Grid item xs={12} md={4}>
							<Typography variant="h6" gutterBottom sx={styles.footerBrand}>
								TaskStream
							</Typography>
							<Typography variant="body2" color="grey.400">
								Making task management simple and efficient for teams worldwide.
							</Typography>
						</Grid>
						<Grid item xs={12} md={4}>
							<Typography variant="h6" gutterBottom>
								Quick Links
							</Typography>
							<Stack spacing={1}>
								<Typography variant="body2" color="grey.400" sx={styles.footerLink}>
									Features
								</Typography>
								<Typography variant="body2" color="grey.400" sx={styles.footerLink}>
									Pricing
								</Typography>
								<Typography variant="body2" color="grey.400" sx={styles.footerLink}>
									Documentation
								</Typography>
							</Stack>
						</Grid>
						<Grid item xs={12} md={4}>
							<Typography variant="h6" gutterBottom>
								Contact
							</Typography>
							<Typography variant="body2" color="grey.400">
								support@taskstream.com
							</Typography>
						</Grid>
					</Grid>
					<Box sx={styles.footerBottom}>
						<Typography variant="body2" color="grey.500">
							© 2024 TaskStream. All rights reserved.
						</Typography>
					</Box>
				</Container>
			</Box>
		</Box>
	);
};

export default Landing;
