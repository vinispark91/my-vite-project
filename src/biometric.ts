import { getStoredConfig } from './config/index';
import * as NativeStorage from './plugins/asyncNativeStorage';
import { getTranslation, set_z_cats_config } from './utils';

export class BiometricError extends Error {
	code: BiometricErrorCode;
	message: string;
	constructor(message: string, code: BiometricErrorCode) {
		super(message);

		this.name = 'BiometricError';
		this.message = message;
		this.code = code;

		Object.setPrototypeOf(this, BiometricError.prototype);
	}
}

/** @throws {BiometricError} */
function isAvailable() {
	return new Promise<BiometricType>((resolve, reject) => {
		Fingerprint.isAvailable(
			resolve,
			({ message, code }) => reject(new BiometricError(message, code))
		);
	});
}

/** @throws {BiometricError} */
function loadLegacySecret(
	params: {
		service: string,
		account: string,
		title?: string,
		description?: string,
		disableBackup?: boolean,
		token?: string // Legacy Android token
	}
) {
	return new Promise<string | undefined>((resolve, reject) => {
		Fingerprint.loadLegacySecret(
			params,
			resolve,
			({ message, code }) => reject(new BiometricError(message, code))
		);
	});
}

/** @throws {BiometricError} */
function loadBiometricSecret(
	params: {
		title?: string;
		subtitle?: string;
		description?: string;
		fallbackButtonTitle?: string;
		disableBackup?: boolean;
		cancelButtonTitle?: string;
		confirmationRequired?: boolean;
	}
) {
	return new Promise<string | undefined>((resolve, reject) => {
		Fingerprint.loadBiometricSecret(
			params,
			resolve,
			({ message, code }) => reject(new BiometricError(message, code))
		);
	});
}

/** @throws {BiometricError} */
function registerBiometricSecret(
	params: {
		title?: string,
		subtitle?: string,
		description?: string,
		fallbackButtonTitle?: string,
		disableBackup?: boolean,
		cancelButtonTitle?: string,
		confirmationRequired?: boolean,
		secret?: string,
		invalidateOnEnrollment?: boolean
	}
) {
	return new Promise<void>((resolve, reject) => {
		Fingerprint.registerBiometricSecret(
			params,
			resolve,
			({ message, code }) => reject(new BiometricError(message, code))
		);
	});
}

/** @throws {BiometricError} */
export async function setBiometric(passcode: string) {
	set_z_cats_config('isBiometricsEnabledInApp', 'false');

	try {
		const status = await isAvailable();
		log.info('isAvailable success', status);
	} catch (error) {
		log.info('Biometric not available', error);
		return false;
	}

	await registerBiometricSecret({
		title: getTranslation('scan_fingerprint'),
		secret: passcode,
		disableBackup: true,
		invalidateOnEnrollment: true
	});

	log.info('registerBiometricSecret success');
	set_z_cats_config('isBiometricsEnabledInApp', 'true');
	set_z_cats_config('biometricVersion', '2');
	return true;
}

/** @throws {BiometricError} */
export async function performBiometricLogin() {
	const config = await getStoredConfig();
	if (!config.isBiometricsEnabledInApp) {
		return;
	}

	try {
		await isAvailable();
	} catch (error) {
		log.info('Biometric not available', error);
		return;
	}

	// Load secret using new or legacy cipher
	const description = getTranslation('login_with_fingerprint');
	const hasOldBiometric = config.biometricVersion === undefined || config.biometricVersion === '1';
	if (hasOldBiometric) {
		// TODO check how Android handles undefined token and how both handles undefined defaultUser
		const defaultUser = (await NativeStorage.getItem('defaultUser'))!;
		const fingerprintAuthToken = localStorage.getItem('FingerprintAuthToken') ?? undefined;
		var secret = await loadLegacySecret({
			title: 'Legacy',
			description,
			disableBackup: true,
			service: config.appId,
			account: defaultUser,
			token: fingerprintAuthToken
		});
	} else {
		var secret = await loadBiometricSecret({
			description,
			disableBackup: true
		});
	}

	if (!secret) {
		log.info('Failed to load biometric secret');
		return;
	}

	log.info('Biometric authentication success');
	return secret;
}
