import { common } from "../../styles/common.styles.js";

export const styles = {
	root: common.authRoot,
	stack: common.authStack,
	card: common.authCard,
	title: common.authTitle,
	nameField: common.authEmailField,
	emailField: { position: "relative", mb: 4 },
	passwordField: { position: "relative", mb: 3 },
	errorCollapse: common.authErrorCollapse,
	errorText: common.authErrorText,
	submitButton: { mt: 2 },
	divider: { my: 2 },
	oauthButton: common.authOauthButton,
	loginPrompt: { mt: 2 },
};
