import React, { useContext, useState, useEffect } from "react";

import { Paper, Stack } from "@mui/material";

import { isCurrentUserAdminFromLocal } from "../../api/utils/apiUtils";
import { isCurrentUserAdminFromApi } from "../../api/user/users";

import { ToastContext } from "../../context/ToastContext";

import OAuthSettings from "../../components/OAuthSettings";
import ThemeSettings from "../../components/ThemeSettings";
import PageLayout from "../../components/layout/PageLayout";
import { CONTENT_MAX_WIDTH } from "../../components/layout/layoutConstants";

const Settings = () => {
	const { showToast } = useContext(ToastContext);

	const [isAdmin, setIsAdmin] = useState(false);
	const [adminCheckLoading, setAdminCheckLoading] = useState(true);

	useEffect(() => {
		const checkAdminStatus = async () => {
			const isAdminAccordingToJwt = isCurrentUserAdminFromLocal();

			if (!isAdminAccordingToJwt) {
				setIsAdmin(false);
				setAdminCheckLoading(false);
				return;
			}

			try {
				const response = await isCurrentUserAdminFromApi();

				const isAdminAccordingToApi = response.data === true;

				setIsAdmin(isAdminAccordingToApi);
			} catch (err) {
				showToast(err.message || "Failed to fetch admin details", "error");

				setIsAdmin(false);
			} finally {
				setAdminCheckLoading(false);
			}
		};

		checkAdminStatus();
	}, []);

	return (
		<PageLayout title="Settings" subtitle="Personalise TaskStream and manage how people sign in." maxWidth={CONTENT_MAX_WIDTH}>
			<Stack spacing={2}>
				<Paper elevation={0} sx={{ p: { xs: 2, sm: 4 } }}>
					<ThemeSettings />
				</Paper>
				{!adminCheckLoading && isAdmin && (
					<Paper elevation={0} sx={{ p: { xs: 2, sm: 4 } }}>
						<OAuthSettings />
					</Paper>
				)}
			</Stack>
		</PageLayout>
	);
};

export default Settings;
