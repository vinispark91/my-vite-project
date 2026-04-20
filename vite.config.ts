// <reference types="vitest" />
import path from 'path';
import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import pkg from './package.json';
import { checkPluginForks } from './scripts/utilities.mjs';
import configXmlBuilder from './scripts/configXmlBuilder.mjs';

/** Get platform-specific utility functions */
function getUtilsPath(platform: string) {
	if (platform === 'android') {
		return path.resolve('./src/utils/android.ts');
	}
	if (platform === 'ios') {
		return path.resolve('./src/utils/ios.ts');
	}

	throw new Error(`Failed to find platform utils file for ${platform}`);
}

/** Get the authentication and config for selected system */
function getSystemPaths(system: string) {
	switch (system) {
		case 'fop':
			return {
				authPath: path.resolve('./src/auth/dfoid/index.ts'),
				configPath: path.resolve('./src/config/config.fop.ts')
			}
		case 'fot':
			return {
				authPath: path.resolve('./src/auth/dfoid/index.ts'),
				configPath: path.resolve('./src/config/config.fot.ts')
			}
		case 'fod':
			return {
				authPath: path.resolve('./src/auth/basic/index.ts'),
				configPath: path.resolve('./src/config/config.fod.ts')
			}
		case 'fos':
			return {
				//authPath: path.resolve('./src/auth/dfoid/index.ts'),
				authPath: path.resolve('./src/auth/basic/index.ts'),
				configPath: path.resolve('./src/config/config.fos.ts')
			}
		default:
			throw new Error(`Failed to find config file for ${system}`);
	}
}

export default defineConfig(async ({ mode }) => {
	checkPluginForks();

	// Get system-specific paths
	const system = process.env.npm_config_system ?? 'fot';
	const { authPath, configPath } = getSystemPaths(system);

	// Get platform-specific paths
	const platform = process.env.npm_config_platform ?? 'android';
	const utilsPath = getUtilsPath(platform);

	// Get version from package.json
	const version = pkg.version;

	// Create config.xml
	await configXmlBuilder(system, version);

	return {
		base: '',
		mode: 'development',
		build: {
			outDir: './www',
			minify: false,
			rolldownOptions: {
				external: ['./../pdfjs/pdf.js']
			}
		},
		define: {
			'process.env.SYSTEM': JSON.stringify(system),
			'process.env.PLATFORM': JSON.stringify(platform),
			'import.meta.env.VERSION': JSON.stringify(version),
			'import.meta.env.PLATFORM':  JSON.stringify(platform)
		},
		resolve: {
			alias: {
				'@auth': authPath,
				'@config': configPath,
				'@platformUtils': utilsPath
			}
		},
		plugins: [
			viteStaticCopy({
				targets: [
					// Copy the IDP model json for the selected system to the ui5 model folder
					{
						src: `src/models/${system}/idps.json`,
						dest: './models/'
					},
					// Copy images to paths that the Neptune apps expects.
					// Image copies can be removed when paths in apps have been fixed.
					// Z_DFO_START expects images to be in /neptune/public/application/z_dfo_start/images/
					{
						src: 'public/images/z_dfo_start/dfo_new_logo_white.png',
						dest: './neptune/public/application/z_dfo_start/images/'
					},
					// Z_DFO_TURNUS expects images to be in /neptune/public/application/z_dfo_turnus/img/
					{
						src: 'public/images/z_dfo_turnus',
						dest: './neptune/public/application/z_dfo_turnus/img/'
					}
				]
			})
		],
		test: {
			globals: true,
			include: ['src/**/*.{test,spec}.{js,ts}'],
			exclude: ['webapp/**/*', 'www/**/*', 'node_modules/**/*'],
			environment: "jsdom",
			coverage: {
				provider: 'v8',
				reporter: ['text', 'json', 'html'],
				exclude: [
					'node_modules/',
					'webapp/',
					'www/',
					'**/*.d.ts'
				],
			},
		},
	};
});
