const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Whole days from today until the given date (negative once it has passed).
 * Display helper only; returns null when the date is missing or invalid.
 */
export const daysUntil = (dateString) => {
	if (!dateString) return null;
	const target = new Date(dateString);
	if (Number.isNaN(target.getTime())) return null;
	return Math.ceil((target.getTime() - Date.now()) / MS_PER_DAY);
};

/** Builds the PageLayout stat tile for a due date: "N days to <what>" or "N days overdue". */
export const dueDateStat = (dateString, subject) => {
	const days = daysUntil(dateString);
	if (days === null) return undefined;
	if (days < 0) {
		return { value: Math.abs(days), label: `${Math.abs(days) === 1 ? "day" : "days"} past ${subject} due date` };
	}
	return { value: days, label: `${days === 1 ? "day" : "days"} to ${subject} due date` };
};
