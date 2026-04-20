import * as log from '../log';

export type NativeStorage = {
    setItem<T>(
		referenceToValue: string,
		value: T,
		successCallback: (value: T) => void,
		errorCallback: (error: NativeStorageError) => void
	): void,
	getItem<T>(
		referenceToValue: string,
		successCallback: (value: T) => void,
		errorCallback: (error: NativeStorageError) => void
	): void,
	keys(
		successCallback: (keys: string[]) => void,
		errorCallback: (error: NativeStorageError) => void
	): void,
	remove(
		referenceToValue: string,
		successCallback: () => void,
		errorCallback: (error: NativeStorageError) => void
	): void,
	clear(
		successCallback: () => void,
		errorCallback: (error: NativeStorageError) => void
	): void,
}

export enum NativeStorageErrorCode {
	NATIVE_WRITE_FAILED = 1,
	ITEM_NOT_FOUND = 2,
	NULL_REFERENCE = 3,
	UNDEFINED_TYPE = 4,
	JSON_ERROR = 5,
	WRONG_PARAMETER = 6
}

interface NativeStorageError extends Error {
    code: NativeStorageErrorCode | null,
    source: string | null,
    exception: string | null
}

export function getItem(key: string): Promise<string | undefined> {
	return new Promise((resolve) => {
		NativeStorage.getItem(key, resolve, (error) => {
			// Attempt to fallback to localStorage
			const value = localStorage.getItem(key);
			if (value !== null) {
				resolve(value);
			}

			if (error.code === NativeStorageErrorCode.ITEM_NOT_FOUND) {
				log.info(`Couldn't find ${key} in nativeStorage or localStorage`);
				resolve(undefined);
			}

			log.info(`Failed to getItem ${key} from nativeStorage, error: ${error.message}`);
			resolve(undefined);
		});
	});
}

export function setItem(key: string, value: string): Promise<string | void> {
	return new Promise((resolve) => {
		localStorage.setItem(key, value);
		NativeStorage.setItem(key, value, resolve, (error) => {
			log.info(`Failed to setItem ${key} in nativeStorage, error: ${error.message}`);
			resolve();
		});
	});
}

export function remove(key: string): Promise<void> {
	return new Promise((resolve) => {
		localStorage.removeItem(key);
		NativeStorage.remove(key, resolve, (error) => {
			log.info(`Failed to remove ${key} from nativeStorage, error: ${error.message}`);
			resolve();
		});
	});
}

export function clear(): Promise<void> {
	return new Promise((resolve) => {
		localStorage.clear();
		NativeStorage.clear(resolve, (error) => {
			log.info(`Failed to clear nativeStorage, error: ${error.message}`);
			resolve();
		});
	});
}
