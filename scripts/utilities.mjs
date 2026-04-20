// @ts-check
import { execSync } from 'child_process';

/**
 * Get Android version code
 * @param {string} version
 * @throws Throws error if version is not in the expected format
 */
export function getVersionCode(version) {
	const versionParts = version.split('.');
	if (versionParts.length < 3) {
		throw new Error('Version must have three parts: MAJOR.MINOR.PATCH');
	}

	const [major, minor, patch] = versionParts.map((x) => +x);
	if (major > 9 || major < 0) {
		throw new Error('Major version must be between 0 and 9');
	}
	if (minor > 99 || minor < 0) {
		throw new Error('Minor version must be between 0 and 99');
	}
	if (patch > 99 || patch < 0) {
		throw new Error('Patch version must be between 0 and 99');
	}
	return (major * 1000000) + (minor * 10000) + (patch * 100);
}

/**
 * Check if the repository HEAD has the same revision as expected
 * @param {string} repoUrl Plugin repository url
 * @param {string} expectedRevision Expected commit revision
 * @throws Throws error if revision is not as expected or if not able to access the repository
 */
function checkPluginVersion(repoUrl, expectedRevision) {
	let revision = '';
	try {
		revision = execSync(`git ls-remote ${repoUrl} HEAD`).toString().split(/(\s+)/)[0];
	} catch (error) {
		console.error('Could not check plugin version, missing internet or Git access?', error);
	}

	if (revision !== expectedRevision) {
		throw new Error(`Forked plugin out of date: ${repoUrl}, expected version: ${expectedRevision}, but got: ${revision}`);
	}
}

/**
 * Check if our forks of cordova plugins are outdated by comparing commit number on original repos with expected commit numbers
 * @throws Throws error if fork revision is not as expected or if not able to access the repository
 */
export function checkPluginForks() {
	checkPluginVersion('https://github.com/globules-io/cordova-plugin-ios-xhr', '18c16eda40cba5554d6a3469e483e556d93718de');
	//checkPluginVersion('https://github.com/apache/cordova-plugin-inappbrowser', 'fb5b46974309027775f6b1b361600eca75e82050');
}