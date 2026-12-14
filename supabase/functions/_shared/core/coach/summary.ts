export const splitSummary = (summary: string): { title: string; steps: string[] } => {
	const [first = '', ...rest] = summary.split('\n');
	const cut = first.indexOf(': ');
	return {
		title: cut === -1 ? first : first.slice(0, cut),
		steps: [cut === -1 ? '' : first.slice(cut + 2), ...rest].map((step) => step.trim()).filter(Boolean),
	};
};
