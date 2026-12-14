import { createContext, use, type ReactNode } from 'react';
import type { Data } from '@/data/ports';

const DataContext = createContext<Data | null>(null);

type DataProviderProps = {
	data: Data;
	children: ReactNode;
};

const DataProvider = ({ data, children }: DataProviderProps) => (
	<DataContext value={data}>{children}</DataContext>
);

export default DataProvider;

export const useData = () => {
	const data = use(DataContext);
	if (!data) {
		throw new Error('useData needs a DataProvider above it.');
	}
	return data;
};
