export type LargeTitle = { text: string; bottom: number };

export const past = (offset: number, edge: number) => offset > edge;

export const titleEdge = (padTop: number, title: LargeTitle) =>
	title.bottom > 0 ? padTop + title.bottom : Number.POSITIVE_INFINITY;

export const compactShown = (title: LargeTitle, gone: boolean) => gone && title.text.length > 0;
