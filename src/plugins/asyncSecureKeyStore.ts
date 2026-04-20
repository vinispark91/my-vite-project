import { defaultConfig } from '../config/index';
import * as log from '../log';

declare global {
	interface CordovaPlugins {
		SecureKeyStore: {
			constructor: (
				successCallback: () => void,
				errorCallback: (error: string) => void,
				namespace: string
			) => void,
			get: (
				successCallback: (value: string) => void,
				errorCallback: (error: string) => void,
				key: string
			) => void,
			set: (
				successCallback: (key: string) => void,
				errorCallback: (error: string) => void,
				key: string,
				value: string
			) => void,
			remove: (
				successCallback: (key: string) => void,
				errorCallback: (error: string) => void,
				key: string
			) => void,
			keys: (
				successCallback: (keys: string[]) => void,
				errorCallback: (error: string) => void
			) => void,
			clear: (
				successCallback: () => void,
				errorCallback: (error: string) => void
			) => void
		}
	}
}

const authKey = `${defaultConfig.appId}-auth`;

function set(key: string, value: string) {
	return new Promise<string>((resolve, reject) => {
		cordova.plugins.SecureKeyStore.set(
			resolve,
			reject,
			key,
			value
		);
	});
}

function get(key: string) {
	return new Promise<string>((resolve, reject) => {
		cordova.plugins.SecureKeyStore.get(
			resolve,
			reject,
			key
		);
	});
}

function remove(key: string) {
	return new Promise<string>((resolve, reject) => {
		cordova.plugins.SecureKeyStore.remove(
			resolve,
			reject,
			key
		);
	});
}

export function clear() {
	return new Promise<void>((resolve, reject) => {
		cordova.plugins.SecureKeyStore.clear(
			resolve,
			reject
		);
	});
}

// Access token
export async function getAccessToken() {
	log.info('Reading access token from SecureKeyStore for key ', authKey);
	const accessToken = await get(`${authKey}access`);
	log.info('Access token read successfully from SecureKeyStore');
	return accessToken;
}

export async function setAccessToken(token: string) {
	log.info('Saving access token to SecureKeyStore for key ', authKey);
	await set(`${authKey}access`, token);
	log.info('Access token saved succesfully in SecureKeyStore');
}

export async function removeAccessToken() {
	log.info('Removing access token from SecureKeyStore for key ', authKey);
	await remove(`${authKey}access`);
	log.info('Access token removed successfully from SecureKeyStore');
}

// Refresh token
export async function getRefreshToken() {
	log.info('Reading refresh token from SecureKeyStore for key ', authKey);
	const refreshToken = await get(`${authKey}refresh`);
	log.info('Refresh token read successfully from SecureKeyStore');
	return refreshToken;
}

export async function setRefreshToken(token: string) {
	log.info('Saving refresh token to SecureKeyStore for key ', authKey);
	await set(`${authKey}refresh`, token);
	log.info('Refresh token saved succesfully in SecureKeyStore');
}

export async function removeRefreshToken() {
	log.info('Removing refresh token from SecureKeyStore for key ', authKey);
	await remove(`${authKey}refresh`);
	log.info('Refresh token removed successfully from SecureKeyStore');
}

// State
export async function getState() {
	log.info('Reading state from SecureKeyStore for key ', authKey);
	try {
		const state = await get(`${authKey}state`);
		log.info('State read successfully from SecureKeyStore');
		return state;
	} catch (error) {
		log.info('Not able to read state from SecureKeyStore: ', error);
		// Fallback to localStorage
		const state = localStorage.getItem('state');
		if (state) {
			log.info('State read successfully from localStorage');
			return state;
		}
	}
}

export async function removeState() {
	log.info('Removing state from SecureKeyStore for key ', authKey);
	await remove(`${authKey}state`);
	log.info('State removed successfully from SecureKeyStore');
}

// Basic auth
export async function getBasicAuth() {
	log.info('Reading basic auth from SecureKeyStore for key ', authKey);
	const basicAuth = await get(`${authKey}basicAuth`);
	log.info('basic auth read successfully from SecureKeyStore');
	return basicAuth;
}

export async function setBasicAuth(auth: string) {
	log.info('Saving basic auth to SecureKeyStore for key ', authKey);
	await set(`${authKey}basicAuth`, auth);
	log.info('Basic auth saved succesfully in SecureKeyStore');
}

export async function removeBasicAuth() {
	log.info('Removing basic auth to SecureKeyStore for key ', authKey);
	await remove(`${authKey}basicAuth`);
	log.info('Basic auth removed succesfully in SecureKeyStore');
}
