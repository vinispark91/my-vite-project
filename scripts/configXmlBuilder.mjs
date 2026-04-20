// @ts-check
import xml from 'xml';
import path from 'path';
import fs from 'node:fs/promises';
import { getVersionCode } from './utilities.mjs';

/**
 * Create XML element object
 * @param {string} name
 * @param {any} valueAttributesOrChildren
 * @param {any[]} [children]
 * @return {Record<string, any>} XML element object
 */
function xmlField(name, valueAttributesOrChildren, children) {
	if (children && valueAttributesOrChildren) {
		return {
			[name]: [
				{ _attr: valueAttributesOrChildren },
				...children
			]
		};
	}

	if (typeof valueAttributesOrChildren === 'object') {
		return {
			[name]: Array.isArray(valueAttributesOrChildren)
				? valueAttributesOrChildren
				: { _attr: valueAttributesOrChildren }
		};
	}

	if (typeof valueAttributesOrChildren === 'string') {
		return { [name]: valueAttributesOrChildren };
	}

	throw new Error('Not supported');
}

/**
 * Creates config.xml
 * @param {string} system System you want target e.g. "fot"
 * @param {string} version App version e.g. "2.0.5"
 */
export default async function(system, version) {
	console.log(`Setting configuration for system: "${system}", version: "${version}"`);
	console.log('Creating config.xml');

	const commonPreferences = Object.entries({
		'android-build-tool': 'gradle',
		'deployment-target': '11.0',
		'FadeSplashScreen': false,
		'ShowSplashScreenSpinner': false,
		'permissions': 'none',
		'DisallowOverscroll': false,
		'android-targetSdkVersion': 36,
		'KeyboardDisplayRequiresUserAction': false,
		'AndroidLaunchMode': 'singleTask',
		'EnableWebGL': true
	}).map(([name, value]) => xmlField('preference', { name, value }));

	const hooks = [
		{ type: 'after_prepare', src: 'scripts/cordovaHooks/afterPrepare.js' }, // Forcefully remove permissons
	// 	{ type: 'before_run', src: 'scripts/cordovaHooks/beforeBuild.js' },
	// 	{ type: 'after_run', src: 'scripts/cordovaHooks/afterBuild.js' },
	// 	{ type: 'before_build', src: 'scripts/cordovaHooks/beforeBuild.js' },
	// 	{ type: 'after_build', src: 'scripts/cordovaHooks/afterBuild.js' },
	].map((hook) => xmlField('hook', hook));

	const { default: clientConfig } = await import(`./configurations/dfo/${system}/config.mjs`);

	const versionCode = getVersionCode(version);

	const config = xmlField('widget', {
		'id': clientConfig.id,
		'version': version,
		'android-versionCode': versionCode,
		'xmlns': 'http://www.w3.org/ns/widgets',
		'xmlns:android': 'http://schemas.android.com/apk/res/android'
	}, [
		xmlField('name', clientConfig.name),
		xmlField('description', clientConfig.description),
		xmlField('preference', { name: 'AndroidXEnabled', value: 'true' }),
		xmlField('platform', { name: 'android' }, [
			...hooks,
			xmlField('preference', { name: 'AndroidInsecureFileModeEnabled', value: 'true' }),
		]),
		...commonPreferences,

		// Icons and splash screens
		...['ios', 'android'].map((platform) =>
			xmlField('platform', { name: platform }, [
				...clientConfig[platform].icons.map((icon) => xmlField('icon', icon)),
				...clientConfig[platform].splash.map((splash) => {
					if (platform ==='ios') return xmlField('splash', splash);
					return xmlField('preference', { name: 'AndroidWindowSplashScreenAnimatedIcon', value: splash.src });
				}),
			])
		),

		// Other platform specific properties
		xmlField('platform', { name: 'ios' }, [
			xmlField('preference', { name: 'SwiftVersion', value: '5.0' }),
			xmlField('preference', { name: 'WKWebViewOnly', value: true }),
			xmlField('feature', { name: 'CDVWKWebViewEngine' }, [
				xmlField('param', { name: 'ios-package', value: 'CDVWebViewEngine' })
			]),
			xmlField('preference', { name: 'CordovaWebViewEngine', value: 'CDVWKWebViewEngine' }),
			xmlField('preference', { name: 'StatusBarStyle', value: 'blacktranslucent' }),
			xmlField('preference', { name: 'StatusBarOverlaysWebView', value: 'false' }),
			xmlField('preference', { name: 'StatusBarBackgroundColor', value: '#000000' }),
			xmlField('config-file', { target: '*-Info.plist', parent: 'CFBundleLocalizations' }, [
				xmlField('array', [
					xmlField('string', 'no'),
					xmlField('string', 'en')
				])
			]),
			xmlField('privacy-manifest', [
				xmlField('key', 'NSPrivacyAccessedAPITypes' ),
				xmlField('array',	[
					xmlField('dict', [
						xmlField('key', 'NSPrivacyAccessedAPIType'),
						xmlField('string', 'NSPrivacyAccessedAPICategoryFileTimestamp'),
						xmlField('key', 'NSPrivacyAccessedAPITypeReasons'),
						xmlField('array', [
							xmlField('string', 'C617.1'),
						]),
					]),
					xmlField('dict', [
						xmlField('key', 'NSPrivacyAccessedAPIType'),
						xmlField('string', 'NSPrivacyAccessedAPICategoryDiskSpace'),
						xmlField('key', 'NSPrivacyAccessedAPITypeReasons'),
						xmlField('array', [
							xmlField('string', '85F4.1'),
						]),
					]),
					xmlField('dict', [
						xmlField('key', 'NSPrivacyAccessedAPIType'),
						xmlField('string', 'NSPrivacyAccessedAPICategoryUserDefaults'),
						xmlField('key', 'NSPrivacyAccessedAPITypeReasons'),
						xmlField('array', [
							xmlField('string', 'CA92.1'),
						]),
					]),
				]),
			]),
			xmlField('edit-config', { target: 'NSLocationWhenInUseUsageDescription', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('string', 'Posisjonen din benyttes for å finne nøyaktig adresse på Fra-sted og Til-sted')
			]),
			xmlField('edit-config', { target: 'NSLocationAlwaysUsageDescription', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('string', 'Posisjonen din benyttes for å finne nøyaktig adresse på Fra-sted og Til-sted')
			]),
			xmlField('edit-config', { target: 'NSLocationAlwaysAndWhenInUseUsageDescription', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('string', 'Posisjonen din benyttes for å finne nøyaktig adresse på Fra-sted og Til-sted')
			]),
			xmlField('edit-config', { target: 'NSCameraUsageDescription', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('string', 'Kamera brukes for å ta bilde av vedlegg til f.eks reiseregning')
			]),
			xmlField('edit-config', { target: 'NSApplicationQueriesSchemes', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('array', [
					xmlField('string', 'gatgo'),
					xmlField('string', 'bizx')])
			]),
			xmlField('edit-config', { target: 'LSApplicationQueriesSchemes', file: '*-Info.plist', mode: 'merge' }, [
				xmlField('array', [
					xmlField('string', 'gatgo'),
					xmlField('string', 'bizx')
				])
			]),
			xmlField('preference', { name: 'allowFileAccessFromFileURLs', value: true })
		]),
		xmlField('platform', { name: 'android' }, [
			xmlField('edit-config', { file: 'app/src/main/AndroidManifest.xml', mode: 'merge', target: '/manifest/application' }, [
				xmlField('application', { 'android:usesCleartextTraffic': true }),
				xmlField('application', { 'android:allowBackup': false }),
				xmlField('application', { 'android:fullBackupContent': false }),
			]),
			xmlField('edit-config', { file: 'app/src/main/AndroidManifest.xml', mode: 'merge', target: '/manifest/application/activity' }, [
				xmlField('activity', { 'android:exported': true }),
			])
		]),

		// START: <access>, <allow-navigation> and <allow-intent>
		...clientConfig.servers.map((server) => xmlField('access', { origin: server })),
		...clientConfig.servers.map((server) => xmlField('allow-navigation', { href: server })),
		...['sms:*', 'tel:*', 'mailto:*', 'gatgo:*'].map((intent) => xmlField('allow-intent', { href: intent })),
		xmlField('platform', { name: 'android' }, [
			xmlField('allow-intent', { href: 'market:*' })
		]),
		xmlField('platform', { name: 'ios' }, [
			...['itms:*', 'itms-apps:*'].map((intent) => xmlField('allow-intent', { href: intent }))
		]),
		// END: <access>, <allow-navigation> and <allow-intent>
	]);

	const output = xml([config], { indent: '\t', declaration: true });

	const configPath = path.resolve(process.cwd(), './config.xml');
	await fs.writeFile(configPath, output);
}
