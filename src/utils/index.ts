import ResourceModel from 'sap/ui/model/resource/ResourceModel';
import * as log from '../log';
import { getCurrentApp } from '../load';
import * as NativeStorage from '../plugins/asyncNativeStorage';
import JSONModel from 'sap/ui/model/json/JSONModel';
import { CatsConfig, defaultConfig, getStoredConfig } from '../config/index';
import ResourceBundle from 'sap/base/i18n/ResourceBundle';
import { asyncAjax } from '../ajax';
import { logout } from '../auth/saml';
export { checkConnectivity } from '@platformUtils';

// Parse the query string based on URLSearchParams
export function parseQuerystring(url = document.location.href) {
	const query: Record<string, string> = {};

	const qstr = (new URL(url)).searchParams;
	for (const [key, value] of qstr.entries()) {
		query[key] = value;
	}
	return query;
}

export async function updateLanguage() {
	const config = await getStoredConfig();
	sap.ui.getCore().getConfiguration().setLanguage(config.language ?? 'no');
}

let translationModel: ResourceModel;
export function getTranslationModel() {
	if (!translationModel) {
		translationModel = sap.ui.getCore().byId('container-app---rootApp')!.getModel('i18n') as ResourceModel;
	}
	return translationModel;
}

let translationBundle: ResourceBundle;
function getTranslationResourceBundle() {
	if (!translationBundle) {
		translationBundle = getTranslationModel().getResourceBundle() as ResourceBundle;
	}
	return translationBundle;
}
export function getTranslation(key: string, args?: any[], ignoreKeyFallback?: boolean) {
	return getTranslationResourceBundle().getText(key, args, ignoreKeyFallback)!;
}

export type UserData = {
	UNAME: string,
	SELECTED: string,
	NAME: string,
	LANGU_SAP: string,
	LANGU_NAD: string,
	TRDAT: string,
	LTIME: string,
	AUTH: string,
	TWOFACTOR: string,
	UNAME_SSO: string,
	ENABLE_TWOFACTOR: string,
	TWOFACTOR_ALWAYS: string,
	USER_IMAGE: string,
	BIOMETRIC: boolean,
	SAML_GUID: string,
	TOKEN: string,
	USER_IMAGE_DATE: string,
	DATE_FORMAT: string,
	TIME_FORMAT: string,
	NUMBER_GROUPING: string,
	NUMBER_DECIMAL: string,
	DEBUG_ENABLED: boolean,
	DEBUG_HIDE_POP: boolean,
	TWOFACTOR_OK: boolean,
	LAYOUT: string,
	LOGON_CLIENT: string,
	USER_SETS_CLIENT: boolean,
	LAYOUT_LIGHT: string,
	LAYOUT_DARK: string,
	LAST_SEEN_FORMATTED: string,
	LAYOUT_SYSTEM: number,

	// Added by company selector?
	COMPANY_NAME?: string,
	COMPANY_CODE?: string,

	// Added by getOnlineAppCacheUsers
	ONBOARDING_CERT?: string
}

export function getAppCacheUsersModel() {
	return window.modelAppCacheUsers as JSONModel;
}

export type AppCacheData = {
	APPLID: string;
	DESCR?: string;
	INVALID?: boolean;
	LANGUAGE?: string;
	UPDDAT: string;
	UPDTIM: string;
}

export function getAppCacheDataModel() {
	return window.modelAppCacheData;
}

export function sapRequire(...dependencies: string[]) {
	return new Promise((resolve, reject) => {
		sap.ui.require([...dependencies], resolve, reject);
	});
}

export function attemptAppDestroy() {
	log.info('Attempting to destroy app');
	if (typeof AppDestroy === 'function') {
		try {
			// eslint-disable-next-line new-cap
			AppDestroy();
		} catch (ex) {
			log.info('Failed to destroy all components. Will try App.destroy()');
			try {
				const appName = getCurrentApp();
				const app = sap.ui.getCore().byId(appName);
				app?.destroy();
			} catch (ex) {
				log.info('App.destroy() failed as well. Good luck!');
				return false;
			}
		}
	}
	sap.ui.getCore().applyChanges();
	return true;
}

const Z_CATS_CONFIG_KEY = 'z_cats_config';
export async function mergeZ_CATS_CONFIGFromLocalStorage() {
	const localConfigJSON = localStorage.getItem(Z_CATS_CONFIG_KEY) || '{}';
	const localConfig = JSON.parse(localConfigJSON) as CatsConfig;

	const nativeConfigJSON = await NativeStorage.getItem(Z_CATS_CONFIG_KEY);
	// If we're missing z_cats_config in nativeStorage we just store the one from localStorage
	if (!nativeConfigJSON) {
		await NativeStorage.setItem(Z_CATS_CONFIG_KEY, localConfigJSON);
		return;
	}
	const nativeConfig = JSON.parse(nativeConfigJSON) as CatsConfig;

	const mergedConfig = { ...nativeConfig, ...localConfig };
	Object.assign(z_cats_config, mergedConfig);
	NativeStorage.setItem(Z_CATS_CONFIG_KEY, JSON.stringify(mergedConfig));

	// Update the UI5 langauge
	updateLanguage();
}

export async function getSettingsFromLocalStorage() {
	const localConfigJSON = localStorage.getItem(Z_CATS_CONFIG_KEY) || '{}';
	const localConfig = JSON.parse(localConfigJSON) as CatsConfig;

	const nativeConfigJSON = await NativeStorage.getItem(Z_CATS_CONFIG_KEY);
	// If we're missing z_cats_config in nativeStorage we just store the one from localStorage
	if (!nativeConfigJSON) {
		await NativeStorage.setItem(Z_CATS_CONFIG_KEY, localConfigJSON);
		return;
	}
	const nativeConfig = JSON.parse(nativeConfigJSON) as CatsConfig;

	const mergedConfig = { ...nativeConfig, ...localConfig };
	NativeStorage.setItem(Z_CATS_CONFIG_KEY, JSON.stringify(mergedConfig));

	// TODO move somewhere else
	// Update the UI5 langauge
	updateLanguage();

	return mergedConfig;
}

export async function set_z_cats_config(setting: keyof CatsConfig, value: string) {
	// @ts-expect-error setting should always be a property of z_cats_config
	z_cats_config[setting] = value;

	// If the language setting is changed we also need to update the UI5 language
	if (setting === 'language') {
		updateLanguage();
	}

	const configString = await NativeStorage.getItem(Z_CATS_CONFIG_KEY);
	if (!configString) {
		const updatedConfig = { [setting]: value };
		NativeStorage.setItem(Z_CATS_CONFIG_KEY, JSON.stringify(updatedConfig));
		return;
	}

	const config = JSON.parse(configString);
	const updatedConfig: CatsConfig = {
		...config,
		[setting]: value
	};
	NativeStorage.setItem(Z_CATS_CONFIG_KEY, JSON.stringify(updatedConfig));
}

export function isUserData(data: unknown): data is { modelAppCacheUsersData: string[] } {
	return Boolean(data && typeof data === 'object' && 'modelAppCacheUsersData' in data);
}

export type SystemMessage = {
	systemMessage: {
		MESSAGE: string
	}
}
export function hasSystemMessage<T>(data: T): data is T & SystemMessage {
	return Boolean(data && typeof data === 'object' && 'systemMessage' in data);
}

export function capitalize(value: string) {
	return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export function base64URL(input: string) {
	return input
		.replaceAll('=', '')
		.replaceAll('+', '-')
		.replaceAll('/', '_');
}

export function addSeconds(date: Date, seconds: number) {
	const newDate = new Date(date);
	newDate.setSeconds(newDate.getSeconds() + seconds);
	return newDate;
}

export function addDays(date: Date, days: number) {
	const newDate = new Date(date);
	newDate.setDate(newDate.getDate() + days);
	return newDate;
}

export function wait(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface RetryErrorOptions extends ErrorOptions {
	retryable: boolean
}
function isRetryable(error: unknown) {
	return (
		typeof error === 'object' 
		&& error !== null
		&& 'retryable' in error
		&& typeof error.retryable === 'boolean'
		&& error.retryable
	);
}
export async function withRetry<T>(func: () => Promise<T>, { maxRetries = 3, initialDelay = 1000, jitter = 0.5 }) {
	let currentDelay = initialDelay;
	let lastError: unknown;
	let attempt = 0;
	do {
		try {
			return await func();
		} catch (error) {
			if (!isRetryable(error)) {
				throw error;
			}
			lastError = error;

			const jitterMs = jitter * currentDelay * Math.random();
			const delay = currentDelay + jitterMs;
			await wait(delay);

			currentDelay *= 2;
			attempt++;
		}
	} while (attempt <= maxRetries);

	// Rethrow the last error if all retries fail
	throw lastError;
} 

// TODO should be moved somewhere else, move to auth session? & rename to checkSession?
export let lastPingTime = Date.now();
export async function ping(logOutOnError: boolean) {
	log.info('Ping');

	try {
		await asyncAjax({
			type: 'GET',
			url: defaultConfig.isSessionValid,
			global: false,
			cache: false,
		});
	} catch (error) {
		log.info('Missing ping response from ISAM');
		if (logOutOnError) {
			logout();
		}
	}

	try {
		var pingResponse = await asyncAjax({
			type: 'GET',
			url: `${defaultConfig.server}/neptune/native/neptune_login_ping.html?saml2=disabled`,
			global: false,
			cache: false,
		});
	} catch (error) {
		log.info('Missing ping response from SAP');
		if (logOutOnError) {
			logout();
		}
		return;
	}

	if (!String(pingResponse.data).includes('ping')) {
		log.info('Incorrect ping response from SAP');
		if (logOutOnError) {
			logout();
		}
		return;
	}

	log.info('Ping response from SAP');
	lastPingTime = Date.now();
}

export function isHTML(data: unknown): data is string {
	if (typeof data === 'string') {
		// Checks for any standard HTML opening tag <tag> or self-closing <tag />
		return /<[a-z][\s\S]*>/i.test(data);
	}
	return false;
}

export function setFirstRequestAfterLogon(isFirstRequest: boolean) {
	log.info('SetFirstRequestAfterLogon');
	localStorage.setItem('FirstRequestAfterLogon', isFirstRequest.toString());
}
export function isFirstRequestAfterLogon() {
	log.debug('AppCache.isFirstRequestAfterLogon');
	const isFirstRequest = localStorage.getItem('FirstRequestAfterLogon');
	return (isFirstRequest === 'true') ? true : false;
}
