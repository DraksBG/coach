const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
	expo,
	{
		ignores: [
			'dist/*',
			'dist-demo/*',
			'.expo/*',
			'supabase/functions/garmin-sync/**',
			'supabase/functions/coach/**',
			'supabase/functions/_shared/server/**',
		],
	},
	{ rules: { curly: ['error', 'all'], 'no-restricted-imports': ['error', { patterns: ['../../*'] }] } },
]);
