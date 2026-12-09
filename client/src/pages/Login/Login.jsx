import React, { useState, useContext, useEffect } from "react";
import { Box, IconButton, Button, TextField, Typography, Paper, Link, Divider, FormHelperText, Collapse } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { getOAuthProvider, login } from "../../api/auth/auth";
import { ToastContext } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";
import { validateLogin } from "../../api/utils/formValidation";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { AuthContext } from "../../context/AuthContext";
import Stack from "@mui/material/Stack";
import ProductDescription from "../../components/ProductDescription";
import { FaGitlab } from "react-icons/fa";
import { HOST_URL } from "../../api/utils/constants";
import GitHubIcon from "@mui/icons-material/GitHub";
import { styles } from "../../components/styles/Login.styles";

const Login = () => {
	const { showToast } = useContext(ToastContext);
	const { setLoggedinState } = useContext(AuthContext);
	const navigate = useNavigate();

	const [loginPayload, setLoginPayload] = useState({
		email: "",
		password: "",
	});
	const [errors, setErrors] = useState({});
	const [loginLoading, setLoginLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [oAuthProviderLoading, setOAuthProviderLoading] = useState(false);
	const [oAuthProvider, setOAuthProvider] = useState(false);

	const validate = (fieldValues = loginPayload) => {
		let validationErrors = validateLogin(fieldValues);
		setErrors(validationErrors);
		return validationErrors;
	};

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		const newValues = { ...loginPayload, [name]: value };
		setLoginPayload(newValues);
		validate({ [name]: value }); // validate live per field
	};

	const userLogin = async (e) => {
		e.preventDefault();
		const validationErrors = validate(loginPayload);

		if (Object.keys(validationErrors).length === 0) {
			setLoginLoading(true);
			try {
				const loginResponse = await login(loginPayload);
				setLoggedinState(loginResponse.data.token);
				showToast(loginResponse.message, "success");
				setLoginLoading(false);
				navigate("/");
			} catch (error) {
				showToast(error.message || "Error logging in user", "error");
				setLoginLoading(false);
			}
		}
	};

	useEffect(() => {
		const fetchOAuthProvider = async () => {
			setOAuthProviderLoading(true);
			try {
				const response = await getOAuthProvider();
				setOAuthProvider(response.data);
			} catch (error) {
				showToast(error.message || "Error fetching OAuth provider");
			} finally {
				setOAuthProviderLoading(false);
			}
		};

		fetchOAuthProvider();
	}, []);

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
					<Typography variant="h4" sx={styles.title}>
						taskstream_
					</Typography>

					<form onSubmit={userLogin} noValidate>
						<Box sx={styles.emailField}>
							<TextField fullWidth label="Email" name="email" type="email" value={loginPayload.email} onChange={handleInputChange} error={!!errors.email} />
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
								value={loginPayload.password}
								onChange={handleInputChange}
								error={!!errors.password}
							/>
							<Collapse in={!!errors.password} timeout={300} sx={styles.errorCollapse}>
								<FormHelperText error sx={styles.errorText}>{errors.password}</FormHelperText>
							</Collapse>
						</Box>

						<Box sx={styles.forgotPasswordRow}>
							<Link component={RouterLink} to="/forgot_password" variant="body2">
								Forgot Password
							</Link>
						</Box>

						<Button loading={loginLoading} loadingIndicator="Logging in..." type="submit" fullWidth variant="contained" sx={styles.submitButton}>
							Login
						</Button>

						{(oAuthProvider === "GITHUB" || oAuthProvider === "GITLAB") && !oAuthProviderLoading && (
							<>
								<Divider sx={styles.divider}>OR</Divider>

								{oAuthProvider === "GITHUB" && (
									<Button
										fullWidth
										variant="outlined"
										startIcon={<GitHubIcon />}
										onClick={() => {
											window.location.href = `${HOST_URL}/api/v1/auth/oauth2/github`;
										}}
										sx={styles.oauthButton}
									>
										Login with GitHub
									</Button>
								)}

								{oAuthProvider === "GITLAB" && (
									<Button
										fullWidth
										variant="outlined"
										startIcon={<FaGitlab color="orange" />}
										onClick={() => {
											window.location.href = `${HOST_URL}/api/v1/auth/oauth2/gitlab`;
										}}
										sx={styles.oauthButton}
									>
										Sign in with GitLab
									</Button>
								)}
							</>
						)}
					</form>
					<Typography variant="body2" sx={styles.signupPrompt}>
						Don't have an account?{" "}
						<Link component={RouterLink} to="/signup">
							Sign Up
						</Link>
					</Typography>
				</Paper>
			</Stack>
		</Box>
	);
};

export default Login;
