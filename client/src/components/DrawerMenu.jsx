import React, { useContext } from "react";

import { Box, Drawer, CssBaseline, Toolbar, Typography, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, AppBar, Avatar } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";

import MenuIcon from "@mui/icons-material/Menu";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

import { ToastContext } from "../context/ToastContext";
import { ProjectContext } from "../context/ProjectContext";
import { AuthContext } from "../context/AuthContext";
import { CustomThemeContext } from "../context/CustomThemeContext";
import { createAppTheme } from "../theme/appTheme";

import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";

const drawerWidth = 240;

const DrawerMenu = () => {
	const { showToast } = useContext(ToastContext);
	const { setSelectedProject } = useContext(ProjectContext);
	const { user, setLogoutState } = useContext(AuthContext);
	const { mode } = useContext(CustomThemeContext);

	// Product theme is scoped to the signed-in shell so auth screens keep the app-wide theme.
	const appTheme = React.useMemo(() => createAppTheme(mode), [mode]);

	const navigate = useNavigate();

	const [drawerOpen, setDrawerOpen] = React.useState(false);
	const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);

	const location = useLocation();

	const handleDrawerOpen = () => setDrawerOpen(true);

	const handleDrawerClose = () => setDrawerOpen(false);

	const handleLogoutDialogOpen = () => {
		handleDrawerClose();
		setLogoutDialogOpen(true);
	};

	const handleLogoutDialogClose = () => setLogoutDialogOpen(false);

	const handleLogout = () => {
		setLogoutState();
		setSelectedProject(null);
		navigate("/login");
		showToast("Logout successful", "success");
	};

	const getInitials = (name) => {
		if (!name) {
			return "";
		}

		return name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part.charAt(0).toUpperCase())
			.join("");
	};

	return (
		<ThemeProvider theme={appTheme}>
		<Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default", overflowX: "hidden" }}>
			<CssBaseline />

			<AppBar position="fixed" color="primary">
				<Toolbar>
					<IconButton color="inherit" edge="start" onClick={handleDrawerOpen} aria-label="Open navigation menu" sx={{ mr: 2 }}>
						<MenuIcon />
					</IconButton>

					<Typography variant="h6" noWrap sx={{ fontWeight: 700, letterSpacing: "-0.01em" }}>
						taskstream_
					</Typography>

					<Avatar
						sx={{
							ml: "auto",
							width: 36,
							height: 36,
							fontSize: "0.9rem",
							fontWeight: "bold",
							color: "brand.onAccent",
							bgcolor: "brand.accent",
						}}
					>
						{getInitials(user?.name)}
					</Avatar>
				</Toolbar>
			</AppBar>

			<Drawer
				variant="temporary"
				anchor="left"
				open={drawerOpen}
				onClose={handleDrawerClose}
				sx={{
					"& .MuiDrawer-paper": {
						width: drawerWidth,
						display: "flex",
						flexDirection: "column",
					},
				}}
			>
				<Toolbar sx={{ justifyContent: "space-between", bgcolor: "brand.bar", color: "brand.onBar", borderBottom: 1, borderColor: "brand.barBorder" }}>
					<Typography variant="h6" noWrap sx={{ fontWeight: 700, letterSpacing: "-0.01em" }}>
						taskstream_
					</Typography>
					<IconButton color="inherit" onClick={handleDrawerClose} aria-label="Close navigation menu">
						<ChevronLeftIcon />
					</IconButton>
				</Toolbar>

				<Divider />

				<Box sx={{ flexGrow: 1 }}>
					<List>
						<ListItem disablePadding>
							<ListItemButton component={Link} to="/" onClick={handleDrawerClose} selected={location.pathname === "/"}>
								<ListItemIcon>
									<HomeOutlinedIcon />
								</ListItemIcon>
								<ListItemText primary="Home" />
							</ListItemButton>
						</ListItem>

						<ListItem disablePadding>
							<ListItemButton component={Link} to="/projects" onClick={handleDrawerClose} selected={location.pathname.startsWith("/projects")}>
								<ListItemIcon>
									<DescriptionOutlinedIcon />
								</ListItemIcon>
								<ListItemText primary="Projects" />
							</ListItemButton>
						</ListItem>
						<ListItem disablePadding>
							<ListItemButton component={Link} to="/documentation" onClick={handleDrawerClose} selected={location.pathname.startsWith("/documentation")}>
								<ListItemIcon>
									<LibraryBooksIcon />
								</ListItemIcon>

								<ListItemText primary="Documentation" />
							</ListItemButton>
						</ListItem>
						<ListItem disablePadding>
							<ListItemButton component={Link} to="/settings" onClick={handleDrawerClose} selected={location.pathname.startsWith("/settings")}>
								<ListItemIcon>
									<SettingsOutlinedIcon />
								</ListItemIcon>
								<ListItemText primary="Settings" />
							</ListItemButton>
						</ListItem>
					</List>
				</Box>

				<Box>
					<Divider />

					<List>
						<ListItem disablePadding>
							<ListItemButton onClick={handleLogoutDialogOpen}>
								<ListItemIcon>
									<LogoutOutlinedIcon />
								</ListItemIcon>
								<ListItemText primary="Logout" />
							</ListItemButton>
						</ListItem>
					</List>
				</Box>
			</Drawer>

			<Dialog
				open={logoutDialogOpen}
				onClose={handleLogoutDialogClose}
				aria-labelledby="alert-dialog-title"
				aria-describedby="alert-dialog-description"
				sx={{
					"& .MuiPaper-root": {
						minWidth: "350px",
					},
				}}
			>
				<DialogTitle id="alert-dialog-title">{"Logout of TaskStream"}</DialogTitle>

				<DialogContent>
					<DialogContentText id="alert-dialog-description">Are you sure you want to log out?</DialogContentText>
				</DialogContent>

				<DialogActions
					sx={{
						justifyContent: "flex-start",
						padding: "22px",
					}}
				>
					<Button variant="contained" onClick={handleLogout}>
						Yes
					</Button>

					<Button variant="outlined" onClick={handleLogoutDialogClose} autoFocus>
						Cancel
					</Button>
				</DialogActions>
			</Dialog>

			<Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
				<Toolbar />
				<Outlet />
			</Box>
		</Box>
		</ThemeProvider>
	);
};

export default DrawerMenu;
