import React, { useEffect, useRef, useState } from "react";

import { Box, Divider, Link, Paper, Stack, Typography } from "@mui/material";
import PageLayout from "../../components/layout/PageLayout";

import { styles } from "../../components/styles/Documentation.styles";

const scrollToSection = (sectionId) => {
	document.getElementById(sectionId)?.scrollIntoView({
		behavior: "smooth",
		block: "start",
	});
};

const docSections = [
	{ id: "oauth-setup", label: "OAuth Setup" },
	{ id: "gitlab-setup", label: "GitLab OAuth App" },
	{ id: "github-setup", label: "GitHub OAuth App" },
	{ id: "taskstream-config", label: "TaskStream Configuration" },
	{ id: "callback-url", label: "Callback URL" },
	{ id: "oauth-scopes", label: "Required Scopes" },
	{ id: "oauth-flow", label: "OAuth Flow" },
	{ id: "github-docs", label: "GitHub Documentation" },
];

const DocLink = ({ id, children, active, onNavigate }) => (
	<Link
		component="button"
		id={`doc-nav-${id}`}
		onClick={() => onNavigate(id)}
		underline="none"
		aria-current={active ? "location" : undefined}
		sx={styles.link(active)}
	>
		{children}
	</Link>
);
const Documentation = () => {
	const [activeSection, setActiveSection] = useState("oauth-setup");
	const navRef = useRef(null);
	// True while a click-initiated smooth scroll is running, so the scroll spy doesn't highlight the sections passed on the way.
	const navigatingRef = useRef(false);
	const unlockTimerRef = useRef(null);

	// Release the lock once scrolling has been quiet for a moment (also covers the case where no scroll happens at all).
	const releaseWhenIdle = () => {
		clearTimeout(unlockTimerRef.current);
		unlockTimerRef.current = setTimeout(() => {
			navigatingRef.current = false;
		}, 250);
	};

	const handleNavigate = (id) => {
		setActiveSection(id);
		navigatingRef.current = true;
		releaseWhenIdle();
		scrollToSection(id);
	};

	useEffect(() => {
		const onScroll = () => {
			if (navigatingRef.current) releaseWhenIdle();
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			clearTimeout(unlockTimerRef.current);
		};
	}, []);

	// On small screens the section list is a horizontal bar; keep the active section visible in it.
	useEffect(() => {
		const nav = navRef.current;
		const activeLink = document.getElementById(`doc-nav-${activeSection}`);
		if (!nav || !activeLink || nav.scrollWidth <= nav.clientWidth) return;
		nav.scrollTo({ left: activeLink.offsetLeft - (nav.clientWidth - activeLink.offsetWidth) / 2, behavior: "smooth" });
	}, [activeSection]);

	useEffect(() => {
		if (!("IntersectionObserver" in window)) return undefined;

		const visibleSections = new Set();
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						visibleSections.add(entry.target.id);
					} else {
						visibleSections.delete(entry.target.id);
					}
				});

				const topSection = [...visibleSections]
					.map((id) => document.getElementById(id))
					.filter(Boolean)
					.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
				if (topSection && !navigatingRef.current) setActiveSection(topSection.id);
			},
			{ rootMargin: "-130px 0px -70% 0px", threshold: 0 },
		);

		docSections.forEach(({ id }) => {
			const section = document.getElementById(id);
			if (section) observer.observe(section);
		});

		return () => observer.disconnect();
	}, []);

	return (
		<PageLayout title="Documentation" subtitle="Guides and setup instructions for configuring and using TaskStream." maxWidth={1100}>
			<Stack
				direction={{ xs: "column", lg: "row" }}
				spacing={{ xs: 2, lg: 3 }}
				justifyContent="center"
				alignItems={{ xs: "stretch", lg: "flex-start" }}
			>
				<Paper
					component="nav"
					elevation={0}
					aria-label="Documentation sections"
					ref={navRef}
					sx={styles.nav}
				>
					{docSections.map(({ id, label }) => (
						<DocLink key={id} id={id} active={activeSection === id} onNavigate={handleNavigate}>
							{label}
						</DocLink>
					))}
				</Paper>

				<Paper elevation={0} sx={styles.content}>
					<Box id="oauth-setup" sx={styles.section}>
						<Typography variant="h5" sx={styles.heading}>
							OAuth Setup
						</Typography>

						<Typography color="text.secondary" sx={styles.introText}>
							TaskStream supports OAuth-based authentication through external identity providers. OAuth configuration is managed from the TaskStream Settings page.
						</Typography>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="gitlab-setup" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							Create a GitLab OAuth application
						</Typography>
						<Typography color="text.secondary" sx={styles.text}>
							In GitLab, open your avatar menu → Edit profile → Access → Applications, then add a new application. Use the TaskStream callback URL below, enable the{" "}
							<strong>read_user</strong> scope, and save it. GitLab displays the Application ID and Secret; enter these as Client ID and Client Secret in TaskStream Settings, select
							GitLab, and use your GitLab server URL (https://gitlab.com for GitLab.com).
						</Typography>
						<Typography component="div" sx={styles.callbackText}>
							<strong>Callback URL:</strong> <code>https://YOUR_TASKSTREAM_API/api/v1/auth/oauth2/gitlab/callback</code>
						</Typography>
						<Link href="https://docs.gitlab.com/integration/oauth_provider/" target="_blank" rel="noopener noreferrer" underline="hover">
							GitLab: Configure OAuth as an identity provider →
						</Link>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="github-setup" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							1. Create a GitHub OAuth App
						</Typography>

						<Typography color="text.secondary" sx={styles.text}>
							Before enabling GitHub authentication in TaskStream, create an OAuth App in GitHub.
						</Typography>

						<Typography component="ol" sx={styles.list}>
							<li>Open your GitHub account settings.</li>
							<li>
								Go to <strong>Developer settings → OAuth Apps</strong>.
							</li>
							<li>
								Select <strong>New OAuth App</strong>.
							</li>
							<li>Provide an application name.</li>
							<li>Configure the authorization callback URL described below.</li>
							<li>Create the application.</li>
						</Typography>

						<Typography color="text.secondary" sx={styles.textAfter}>
							GitHub provides the Client ID and Client Secret after the OAuth App is created.
						</Typography>

						<Link
							href="https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app"
							target="_blank"
							rel="noopener noreferrer"
							underline="hover"
							sx={styles.externalLink}
						>
							GitHub: Creating an OAuth App →
						</Link>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="taskstream-config" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							2. Configure TaskStream
						</Typography>

						<Typography color="text.secondary" sx={styles.text}>
							Once the GitHub OAuth App has been created, open the TaskStream Settings page and enable OAuth.
						</Typography>

						<Typography component="ol" sx={styles.list}>
							<li>
								Open <strong>Settings</strong> in TaskStream.
							</li>
							<li>
								Enable <strong>OAuth</strong>.
							</li>
							<li>
								Select <strong>GitHub</strong> as the provider.
							</li>
							<li>Enter the GitHub server URL.</li>
							<li>Enter the OAuth App Client ID.</li>
							<li>Enter the OAuth App Client Secret.</li>
							<li>
								Click <strong>Save</strong>.
							</li>
						</Typography>

						<Typography color="text.secondary" sx={styles.textAfter}>
							For GitHub.com, the server URL should be:
						</Typography>

						<Paper variant="outlined" sx={styles.serverUrl}>
							https://github.com
						</Paper>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="callback-url" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							3. Configure the Callback URL
						</Typography>

						<Typography color="text.secondary" sx={styles.text}>
							The callback URL is the endpoint to which GitHub redirects the user after authorization.
						</Typography>

						<Paper variant="outlined" sx={styles.callbackUrl}>
							http://localhost:8000/api/v1/auth/oauth2/github/callback
						</Paper>

						<Typography color="text.secondary" sx={styles.textAfter}>
							This URL must match the callback URL configured in the GitHub OAuth App.
						</Typography>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="oauth-scopes" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							4. Required OAuth Scopes
						</Typography>

						<Typography color="text.secondary" sx={styles.text}>
							TaskStream currently requests the following GitHub scopes:
						</Typography>

						<Stack spacing={1}>
							<Paper variant="outlined" sx={styles.scopeCard}>
								<Typography component="code" sx={styles.code}>
									read:user
								</Typography>

								<Typography variant="body2" color="text.secondary">
									Allows TaskStream to read the authenticated user's GitHub profile.
								</Typography>
							</Paper>

							<Paper variant="outlined" sx={styles.scopeCard}>
								<Typography component="code" sx={styles.code}>
									user:email
								</Typography>

								<Typography variant="body2" color="text.secondary">
									Allows TaskStream to retrieve the user's GitHub email addresses.
								</Typography>
							</Paper>
						</Stack>

						<Link
							href="https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps"
							target="_blank"
							rel="noopener noreferrer"
							underline="hover"
							sx={styles.externalLink}
						>
							GitHub: OAuth Scopes →
						</Link>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="oauth-flow" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							5. How OAuth Login Works
						</Typography>

						<Typography color="text.secondary" sx={styles.text}>
							TaskStream uses the OAuth authorization-code flow. At a high level:
						</Typography>

						<Stack spacing={1}>
							<Typography>
								1. User selects <strong>Sign in with GitHub</strong>.
							</Typography>
							<Typography>2. TaskStream generates a temporary OAuth state.</Typography>
							<Typography>3. The user is redirected to GitHub.</Typography>
							<Typography>4. GitHub authenticates and asks the user to authorize TaskStream.</Typography>
							<Typography>5. GitHub redirects back to TaskStream with an authorization code.</Typography>
							<Typography>6. TaskStream exchanges the code for a GitHub access token.</Typography>
							<Typography>7. TaskStream retrieves the GitHub user's profile and email.</Typography>
							<Typography>8. The GitHub identity is linked to the TaskStream user.</Typography>
							<Typography>9. TaskStream generates its own JWT for the authenticated user.</Typography>
						</Stack>

						<Typography color="text.secondary" sx={styles.textAfter}>
							The GitHub access token is used only to communicate with GitHub during authentication. TaskStream uses its own JWT for subsequent application authentication.
						</Typography>

						<Link
							href="https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps"
							target="_blank"
							rel="noopener noreferrer"
							underline="hover"
							sx={styles.externalLink}
						>
							GitHub: OAuth Authorization Flow →
						</Link>
					</Box>

					<Divider sx={styles.divider} />

					<Box id="github-docs" sx={styles.section}>
						<Typography variant="h6" sx={styles.heading}>
							6. Useful GitHub Documentation
						</Typography>

						<Stack spacing={1}>
							<Link href="https://docs.github.com/en/apps/oauth-apps" target="_blank" rel="noopener noreferrer">
								GitHub OAuth Apps
							</Link>

							<Link href="https://docs.github.com/en/apps/oauth-apps/building-oauth-apps" target="_blank" rel="noopener noreferrer">
								Building OAuth Apps
							</Link>

							<Link href="https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps" target="_blank" rel="noopener noreferrer">
								Authorizing OAuth Apps
							</Link>
						</Stack>
					</Box>
				</Paper>
			</Stack>
		</PageLayout>
	);
};

export default Documentation;
