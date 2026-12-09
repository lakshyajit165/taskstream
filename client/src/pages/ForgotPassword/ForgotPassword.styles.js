import { common } from "../../styles/common.styles.js";

export const styles = {
	root: common.authRoot,
	card: common.authCard,
	title: common.authTitle,
	instruction: { mb: 1 },
	emailField: { position: "relative", mt: 2, mb: 3 },
	passwordField: { position: "relative", mb: 3 },
	errorCollapse: common.authErrorCollapse,
	errorText: { m: 0, lineHeight: "14px", whiteSpace: "normal", overflowWrap: "anywhere" },
	submitButton: { mt: 2 },
	codeLabel: { mb: 1, mt: 2, color: "text.secondary" },
	codeField: { position: "relative", mb: { xs: 5, sm: 4 } },
	codeRow: {
		display: "flex",
		gap: { xs: 0.5, sm: 1 },
	},
	codeInput: {
		flex: 1,
		"& input": {
			textAlign: "center",
			fontSize: "24px",
			fontWeight: "bold",
			padding: { xs: "12px 0", sm: "16px 0" },
		},
	},
	unknownStageTitle: { mb: 1 },
	loginPrompt: { mt: 2 },
};
