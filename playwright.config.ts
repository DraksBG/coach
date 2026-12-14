import { defineConfig, devices } from '@playwright/test';

const ANDROID_SPECS = /(smoke|theme|fit|glass)\.spec\.ts$/;

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	reporter: [['list']],
	use: { baseURL: 'http://localhost:4173', browserName: 'chromium' },
	webServer: {
		command: 'node scripts/serveDemo.mjs',
		url: 'http://localhost:4173',
		reuseExistingServer: true,
	},
	projects: [
		{ name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
		{ name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
		{
			name: 'android',
			testMatch: ANDROID_SPECS,
			use: {
				userAgent: devices['Pixel 7'].userAgent,
				viewport: { width: 360, height: 800 },
				deviceScaleFactor: 3,
				hasTouch: true,
				isMobile: true,
			},
		},
	],
});
