import { test } from 'node:test';
import assert from 'node:assert/strict';
import { icsEvents } from './ics.ts';

const FEED = [
	'BEGIN:VCALENDAR',
	'BEGIN:VEVENT',
	'UID:1',
	'DTSTART;VALUE=DATE:20261117',
	'SUMMARY:Tempo Run \\, 8km',
	'DESCRIPTION:2km warm up\\n4km at 4:50/km\\n2km cool',
	'  down',
	'END:VEVENT',
	'BEGIN:VEVENT',
	'DTSTART;TZID=Europe/Sofia:20261119T070000',
	'SUMMARY:Easy Run',
	'END:VEVENT',
	'BEGIN:VEVENT',
	'DTSTART:20261120T060000Z',
	'END:VEVENT',
	'END:VCALENDAR',
].join('\r\n');

test('events carry their day, title and unfolded notes', () => {
	assert.deepEqual(icsEvents(FEED), [
		{
			date: '2026-11-17',
			summary: 'Tempo Run , 8km',
			description: '2km warm up\n4km at 4:50/km\n2km cool down',
		},
		{ date: '2026-11-19', summary: 'Easy Run', description: '' },
	]);
});

test('text that is not a calendar has no events', () => {
	assert.deepEqual(icsEvents('<html>Not found</html>'), []);
});
