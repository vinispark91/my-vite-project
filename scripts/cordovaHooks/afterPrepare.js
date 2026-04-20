// This hook removes specific permissions from the AndroidManifest.xml
// The AndroidManifest is re-generated during the prepare stage,
// so this must be run on the "after_prepare" hook.

// Configure the permissions to be forcefully removed.
// NOTE: These permissions will be removed regardless of how many plugins require the permission.

// @ts-check
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { readFile, writeFile } = require('fs');

const permissionsToRemove = ['REQUEST_INSTALL_PACKAGES', 'WRITE_EXTERNAL_STORAGE', 'READ_MEDIA_VIDEO', 'READ_MEDIA_IMAGES'];
const manifestFile = 'platforms/android/app/src/main/AndroidManifest.xml';
readFile(manifestFile, 'utf8', (err, data) => {
	if (err) {
		throw err;
	}

	for (const permission of permissionsToRemove) {
		data = data.replace(`<uses-permission android:name="android.permission.${permission}" />`, '');
	}
	writeFile(manifestFile, data, 'utf8', (err) => {
		if (err) {
			throw err;
		}
	});
});
