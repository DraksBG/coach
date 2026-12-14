import type { Forecast } from '@/data/types';

type Daily = {
	temperature_2m_max?: number[];
	temperature_2m_min?: number[];
	precipitation_sum?: number[];
	wind_speed_10m_max?: number[];
};

const FIELDS = 'temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max';

const rough = (degrees: number) => degrees.toFixed(1);

export const forecast = async (date: string, lat: number, lon: number): Promise<Forecast | null> => {
	const place = `latitude=${rough(lat)}&longitude=${rough(lon)}`;
	const response = await fetch(
		`https://api.open-meteo.com/v1/forecast?${place}&daily=${FIELDS}&timezone=auto&start_date=${date}&end_date=${date}`,
	);
	if (!response.ok) {
		return null;
	}
	const { daily }: { daily?: Daily } = await response.json();
	const maxC = daily?.temperature_2m_max?.[0];
	const minC = daily?.temperature_2m_min?.[0];
	return typeof maxC !== 'number' || typeof minC !== 'number'
		? null
		: {
				date,
				maxC,
				minC,
				rainMm: daily?.precipitation_sum?.[0] ?? 0,
				windKmh: daily?.wind_speed_10m_max?.[0] ?? 0,
			};
};
