import { common } from "../../styles/common.styles.js";

const chip = { textTransform: "capitalize", borderRadius: 1 };
const brandChip = { ...chip, bgcolor: "brand.bandBorder", color: "brand.onBand" };

export const styles = {
	loadingContainer: common.detailLoadingContainer,
	loading: {
		display: "flex",
		flexDirection: "row", // Keep for explicit clarity, though default
		alignItems: "center", // Vertically center the items
		justifyContent: "center", // Center the whole box in the container
		gap: 2, // Add some space between spinner and text
		mt: 4,
	},
	notFound: common.detailNotFound,
	notFoundImg: common.detailNotFoundImg,
	notFoundText: { textAlign: "center" },
	detailItem: { mb: 1.5 },
	detailLabel: { fontWeight: "bold" },
	detailValue: { overflowWrap: "anywhere" },
	metaStack: { flexWrap: "wrap", gap: 1, alignItems: "center" },
	statusBadge: { bgcolor: "background.paper", color: "text.primary", borderRadius: 1, px: 1.25, py: 0.5, display: "inline-flex" },
	chip,
	brandChip,
	paper: common.paperShrinkable,
	description: { mb: 2, overflowWrap: "anywhere", "& img": { maxWidth: "100%", height: "auto" } },
	sectionTitle: { fontWeight: 600 },
	divider: { my: 2 },
	columns: { display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(3, minmax(0, 1fr))" }, gap: { xs: 2, sm: 4 }, mb: 3 },
	column: { minWidth: 0 },
	columnHeader: { display: "flex", alignItems: "center", gap: 1, mb: 1, color: "primary.main" },
	columnTitle: { fontWeight: 600, color: "inherit" },
	actions: { display: "flex", gap: 2 },
	dialog: common.detailDialog,
	dialogActions: common.detailDialogActions,
};
