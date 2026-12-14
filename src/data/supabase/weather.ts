import { forecast } from '@/data/openMeteo';
import type { Data } from '@/data/ports';
import { first } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

type Place = { startLat: number; startLon: number };

export const weather: Data['weather'] = {
	on: async (date) => {
		const place = first<Place>(
			await supabase()
				.from('activity_details')
				.select('start_lat, start_lon')
				.not('start_lat', 'is', null)
				.not('start_lon', 'is', null)
				.order('started_at', { ascending: false })
				.limit(1),
		);
		return place ? forecast(date, place.startLat, place.startLon) : null;
	},
};
