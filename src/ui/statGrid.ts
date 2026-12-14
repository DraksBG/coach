const PHONE_MOST = 3;
const PHONE_PAIRS = 2;
const WIDE_MOST = 4;

export const columnsFor = (count: number, wide: boolean) => {
	if (!count) {
		return 1;
	}
	const most = wide ? WIDE_MOST : count > PHONE_MOST ? PHONE_PAIRS : PHONE_MOST;
	return Math.ceil(count / Math.ceil(count / most));
};

export const rowsOf = <T>(items: readonly T[], columns: number): T[][] =>
	Array.from({ length: Math.ceil(items.length / columns) }, (_, row) =>
		items.slice(row * columns, row * columns + columns),
	);
