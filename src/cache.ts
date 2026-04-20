import * as log from './log';
import * as SecureKeyStore from './plugins/asyncSecureKeyStore';
import type UtilStorage from 'sap/ui/util/Storage';
import { getAppCacheDataModel, getAppCacheUsersModel, sapRequire } from './utils';
import JSONModel from 'sap/ui/model/json/JSONModel';

let sapLocalStorage: UtilStorage | undefined;
export async function getSapLocalStorage() {
	if (!sapLocalStorage) {
		const Storage = await sapRequire('sap/ui/util/Storage') as typeof UtilStorage;
		sapLocalStorage = new Storage(Storage.Type.local, 'state.key_');
	}

	return sapLocalStorage;
}

export async function removeAllCache() {
	log.info('removing all cache');
	try {
		const storage = await getSapLocalStorage();
		storage.removeAll();

		const appCacheUsersModel = getAppCacheUsersModel();
		appCacheUsersModel.setData([]);
		setCacheAppCacheUsers();

		await Promise.all([
			SecureKeyStore.removeBasicAuth(),
			SecureKeyStore.removeAccessToken(),
			SecureKeyStore.removeRefreshToken(),
			SecureKeyStore.removeState()
		]);
	} catch (error) {
		log.error('failed to remove cache', error);
	}	
}

export function getCacheAppCacheUsers() {
	log.debug('getCacheAppCacheUsers');
	const appCacheUsersModel = getAppCacheUsersModel();
	if (!appCacheUsersModel) {
		log.error('Missing AppCacheUsers model');
		return;
	}
	_AppCache_GetCache('Z_DFO_APPCACHE_AppCacheUsers', appCacheUsersModel, 'LS', '');
}
export function setCacheAppCacheUsers() {
	log.debug('setCacheAppCacheUsers');
	const appCacheUsersModel = getAppCacheUsersModel();
	if (!appCacheUsersModel) {
		log.error('Missing AppCacheUsers model');
		return;
	}
	_AppCache_SetCache('Z_DFO_APPCACHE_AppCacheUsers', appCacheUsersModel);
}

// eslint-disable-next-line no-underscore-dangle
function _AppCache_GetCache_LS(id: string, model: JSONModel, online: string) {
	// Should use await getSapLocalStorage, but Neptune expects a synchronous function
	const lData = sapLocalStorage?.get(id);
	if (online && !lData) {
		// @ts-expect-error getting globally defined API from window
		window[online]();
	}
	if (!lData) {
		return;
	}
	model.setData(lData);
}
// eslint-disable-next-line no-underscore-dangle
function _AppCache_SetCache_LS(id: string, model: JSONModel) {
	const modelData = model.getData();
	// Should use await getSapLocalStorage, but Neptune expects a synchronous function
	sapLocalStorage?.remove(id);
	sapLocalStorage?.put(id, modelData);
}
// eslint-disable-next-line no-underscore-dangle
export function _AppCache_GetCache(id: string, model: JSONModel, _type: 'LS', online: string) {
	_AppCache_GetCache_LS(id, model, online);
}
// eslint-disable-next-line no-underscore-dangle
export function _AppCache_SetCache(id: string, model: JSONModel) {
	_AppCache_SetCache_LS(id, model);
}

export function getCacheAppCacheData() {
	const modelAppCacheData = getAppCacheDataModel();
	_AppCache_GetCache('Z_DFO_APPCACHE_AppCacheData', modelAppCacheData, 'LS', '');
}
export function setCacheAppCacheData() {
	const modelAppCacheData = getAppCacheDataModel();
	_AppCache_SetCache('Z_DFO_APPCACHE_AppCacheData', modelAppCacheData);
}
