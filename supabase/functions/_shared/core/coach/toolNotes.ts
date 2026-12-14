import { idArg, textArg } from './args.ts';
import { noteLine } from './format.ts';
import type { ToolDef } from './tool.ts';

const MAX_NOTES = 40;
const MAX_LENGTH = 300;

export const rememberNote: ToolDef = {
	name: 'remember_note',
	description:
		'Save a lasting fact about the athlete so it is in front of you in every future conversation: goals and race dates, injuries, fixed training days, equipment, firm preferences. One fact per note, at most 300 characters.',
	input_schema: {
		type: 'object',
		properties: { note: { type: 'string', description: 'The fact, written so it makes sense on its own' } },
		required: ['note'],
	},
	run: async ({ store }, input) => {
		const note = textArg(input.note, MAX_LENGTH);
		if (!note) {
			throw new Error('note is required');
		}
		if ((await store.notes()).length >= MAX_NOTES) {
			throw new Error('The notes are full. Remove one that no longer holds with forget_note first');
		}
		return { saved: noteLine(await store.addNote(note)) };
	},
};

export const forgetNote: ToolDef = {
	name: 'forget_note',
	description: 'Remove a saved note that no longer holds.',
	input_schema: {
		type: 'object',
		properties: { note_id: { type: 'integer', description: 'The number after "note" in the saved notes' } },
		required: ['note_id'],
	},
	run: async ({ store }, input) => ({ removed: await store.removeNote(idArg(input.note_id, 'note_id')) }),
};
