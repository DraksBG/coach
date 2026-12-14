import type { Data } from '@/data/ports';
import { activities } from '@/data/supabase/activities';
import { availability } from '@/data/supabase/availability';
import { auth } from '@/data/supabase/auth';
import { coach } from '@/data/supabase/coach';
import { feedback } from '@/data/supabase/feedback';
import { gear } from '@/data/supabase/gear';
import { goals } from '@/data/supabase/goals';
import { habits } from '@/data/supabase/habits';
import { health } from '@/data/supabase/health';
import { notes } from '@/data/supabase/notes';
import { plan } from '@/data/supabase/plan';
import { proposals } from '@/data/supabase/proposals';
import { settings } from '@/data/supabase/settings';
import { strength } from '@/data/supabase/strength';
import { timeOff } from '@/data/supabase/timeOff';
import { trips } from '@/data/supabase/trips';
import { weather } from '@/data/supabase/weather';
import { sync } from '@/data/supabase/sync';

export const supabaseData: Data = {
	auth,
	activities,
	health,
	sync,
	coach,
	plan,
	proposals,
	goals,
	feedback,
	strength,
	settings,
	timeOff,
	notes,
	habits,
	availability,
	trips,
	gear,
	weather,
};
