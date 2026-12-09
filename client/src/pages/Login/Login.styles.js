import { common } from "../../styles/common.styles.js";

export const styles = {
	root: common.authRoot,
	stack: common.authStack,
	card: common.authCard,
	title: common.authTitle,
	emailField: common.authEmailField,
	passwordField: { position: "relative", mb: 3 },
	errorCollapse: common.authErrorCollapse,
	errorText: common.authErrorText,
	forgotPasswordRow: { display: "flex", justifyContent: "flex-start", mt: 1 },
	submitButton: { mt: 2 },
	divider: { my: 2 },
	oauthButton: common.authOauthButton,
	signupPrompt: { mt: 2 },
};
