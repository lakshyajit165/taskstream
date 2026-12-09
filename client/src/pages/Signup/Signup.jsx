import React, { useContext, useEffect, useState } from "react";

import { Box, IconButton, Button, TextField, Typography, Paper, Link, Divider, FormHelperText, Collapse } from "@mui/material";

import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";

import { ToastContext } from "../../context/ToastContext";

import { getOAuthProvider, signup } from "../../api/auth/auth";

import InputAdornment from "@mui/material/InputAdornment";

import Visibility from "@mui/icons-material/Visibility";

import VisibilityOff from "@mui/icons-material/VisibilityOff";

import Stack from "@mui/material/Stack";

import ProductDescription from "../../components/ProductDescription";

import GitHubIcon from "@mui/icons-material/GitHub";

import { FaGitlab } from "react-icons/fa";
import { HOST_URL } from "../../api/utils/constants";
import { validateSignup } from "../../api/utils/formValidation";
import { styles } from "../../components/styles/Signup.styles";

const Signup = () => {
	const { showToast } = useContext(ToastContext);

	const navigate = useNavigate();

	const [searchParams, setSearchParams] = useSearchParams();

	const [signupPayload, setSignupPayload] = useState({
		name: "",
		email: "",
		password: "",
	});

	const [errors, setErrors] = useState({});

	const [loading, setLoading] = useState(false);

	const [showPassword, setShowPassword] = useState(false);

	const [oAuthProviderLoading, setOAuthProviderLoading] = useState(false);

	const [oAuthProvider, setOAuthProvider] = useState(false);

	const validate = (fieldValues = signupPayload) => {
		let validationErrors = validateSignup(fieldValues);
		setErrors(validationErrors);
		return validationErrors;
	};

	const handleInputChange = (e) => {
		const { name, value } = e.target;

		const newValues = {
			...signupPayload,
			[name]: value,
		};

		setSignupPayload(newValues);

		validate({ [name]: value });
	};

	const userSignup = async (e) => {
		e.preventDefault();

		const validationErrors = validate(signupPayload);

		if (Object.keys(validationErrors).length !== 0) {
			return;
		}

		setLoading(true);

		try {
			const data = await signup(signupPayload);

			showToast(data.message || "Signup successful", "success");
			navigate("/login");
		} catch (error) {
			showToast(error.message || "Error signing up user", "error");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		const oauthError = searchParams.get("oauthError");

		if (oauthError) {
			showToast(oauthError, "error");

			searchParams.delete("oauthError");

			setSearchParams(searchParams, { replace: true });
		}
	}, [searchParams, setSearchParams, showToast]);

	useEffect(() => {
		const fetchOAuthProvider = async () => {
			setOAuthProviderLoading(true);

			try {
				const response = await getOAuthProvider();

				setOAuthProvider(response.data);
			} catch (error) {
				showToast(error.message || "Error fetching OAuth provider", "error");
			} finally {
				setOAuthProviderLoading(false);
			}
		};

		fetchOAuthProvider();
	}, [showToast]);

	return (
		<Box
			sx={styles.root}
		>
			<Stack
				direction={{ xs: "column-reverse", md: "row" }}
				sx={styles.stack}
			>
				<ProductDescription />

				<Paper
					elevation={0}
					sx={styles.card}
				>
					<Typography
						variant="h4"
						sx={styles.title}
					>
						taskstream_
					</Typography>

					<form onSubmit={userSignup} noValidate>
						<Box sx={styles.nameField}>
							<TextField fullWidth label="Name" name="name" value={signupPayload.name} onChange={handleInputChange} error={!!errors.name} />
							<Collapse in={!!errors.name} timeout={300} sx={styles.errorCollapse}>
								<FormHelperText error sx={styles.errorText}>{errors.name}</FormHelperText>
							</Collapse>
						</Box>
						<Box sx={styles.emailField}>
							<TextField fullWidth label="Email" name="email" type="email" value={signupPayload.email} onChange={handleInputChange} error={!!errors.email} />
							<Collapse in={!!errors.email} timeout={300} sx={styles.errorCollapse}>
								<FormHelperText error sx={styles.errorText}>{errors.email}</FormHelperText>
							</Collapse>
						</Box>
						<Box sx={styles.passwordField}>
							<TextField
								fullWidth
								label="Password"
								name="password"
								type={showPassword ? "text" : "password"}
								slotProps={{
									input: {
										endAdornment: (
											<InputAdornment position="end">
												<IconButton aria-label={showPassword ? "hide the password" : "display the password"} onClick={() => setShowPassword(!showPassword)} edge="end">
													{showPassword ? <Visibility /> : <VisibilityOff />}
												</IconButton>
											</InputAdornment>
										),
									},
								}}
								value={signupPayload.password}
								onChange={handleInputChange}
								error={!!errors.password}
							/>
							<Collapse in={!!errors.password} timeout={300} sx={styles.errorCollapse}>
								<FormHelperText error sx={styles.errorText}>{errors.password}</FormHelperText>
							</Collapse>
						</Box>

						<Button loading={loading} loadingIndicator="Signing up..." type="submit" fullWidth variant="contained" sx={styles.submitButton}>
							Sign Up
						</Button>

						{!oAuthProviderLoading && (oAuthProvider === "GITHUB" || oAuthProvider === "GITLAB") && (
							<>
								<Divider sx={styles.divider}>OR</Divider>

								{oAuthProvider === "GITHUB" && (
									<Button
										fullWidth
										variant="outlined"
										startIcon={<GitHubIcon />}
										onClick={() => {
											window.location.href = `${HOST_URL}/api/v1/auth/oauth2/github?mode=SIGNUP`;
										}}
										sx={styles.oauthButton}
									>
										Sign Up with GitHub
									</Button>
								)}

								{oAuthProvider === "GITLAB" && (
									<Button
										fullWidth
										variant="outlined"
										startIcon={<FaGitlab color="orange" />}
										onClick={() => {
											window.location.href = `${HOST_URL}/api/v1/auth/oauth2/gitlab?mode=SIGNUP`;
										}}
										sx={styles.oauthButton}
									>
										Sign Up with GitLab
									</Button>
								)}
							</>
						)}
					</form>

					<Typography variant="body2" sx={styles.loginPrompt}>
						Already have an account?{" "}
						<Link component={RouterLink} to="/login">
							Login
						</Link>
					</Typography>
				</Paper>
			</Stack>
		</Box>
	);
};

export default Signup;
