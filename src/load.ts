import { AppCacheData, attemptAppDestroy, getAppCacheDataModel, hasSystemMessage, getTranslation, checkConnectivity, withRetry } from './utils';
import * as log from './log';
import { AjaxError, asyncAjax } from './ajax';
import { getSapLocalStorage, setCacheAppCacheData } from './cache';
import { setLockBackButton } from './ui';
import { defaultConfig } from './config/index';
import { LoginError, LoginErrorMessage } from './auth/types';

async function getAppFromCache(appName: string): Promise<unknown> {
	const appCacheAppName = `AppCache_${appName}`;
	const sapLocalStorage = await getSapLocalStorage();
	const appFromCache = sapLocalStorage.get(appCacheAppName);
	return appFromCache;
}

function renderApp(app: string) {
	$('#AppCache_Wrapper').html(app).trigger('create');
}

function removeAppFromAppCache(appName: string) {
	const modelAppCacheData = getAppCacheDataModel();
	const modelAppCacheDataGetData = modelAppCacheData.getData();
	if (modelAppCacheDataGetData.length <= 0) {
		return;
	}

	for (let i = 0; i < modelAppCacheDataGetData.length; i++) {
		const app = modelAppCacheDataGetData[i];
		if (app?.APPLID !== appName) {
			return;
		}

		modelAppCacheDataGetData.splice(i, 1);
	}
	setCacheAppCacheData();
}

let currentApp = '';
export function getCurrentApp() {
	return currentApp;
}
export function setCurrentApp(appName: string) {
	if (currentApp) {
		previousApp.unshift(currentApp);
	}

	currentApp = appName;
}

// NOTE: We're overwriting AppCache.Load specifically for the mobile client to keep existing load behavior
// This behavior relies on getting a MobileContent version of the apps (returning <form> and <script> blocks)
export async function load(appName: string) {
	log.debug('AppCache.Load (load.js)', appName);
	setLockBackButton(false);
	appName = appName.toUpperCase();
	setCurrentApp(appName);

	const appInCache = await getAppFromCache(appName);
	if (typeof appInCache === 'string') {
		attemptAppDestroy();
		$('#AppCache_Wrapper').html(appInCache).trigger('create');
		return;
	}

	console.log(`${appName} not found in cache. Will get from SAP server`);
	removeAppFromAppCache(appName);
	getOnlineAppCacheContent(appName);
}

type Message = {
    TYPE: 'INFO' | 'STOP',
    TITLE: string,
    MESSAGE: string
}
function isMessageData(data: unknown): data is { modeloDataMsg2UserData: Message } {
	return Boolean(data && typeof data === 'object' && 'modeloDataMsg2UserData' in data);
}

/** @throws { LoginError } */
export async function tryGetMsg2UserMessage() {
	try {
		var response = await asyncAjax({
			type: 'POST',
			url: defaultConfig.msg2User,
			dataType: 'json',
		});
	} catch (error) {
		if (error instanceof AjaxError) {
			const status = error.jqXHR.status;
			if (status === 0 || status === 400) {
				const { internet, captivePortal } = await checkConnectivity();
				if (captivePortal) {
					throw new LoginError(LoginErrorMessage.captive, { retryable: true });
				}
				if (!internet) {
					throw new LoginError(LoginErrorMessage.offline, { retryable: true });
				}
			}
		}

		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

	const data = response.data;
	if (!isMessageData(data)) {
		log.error('Unexpected response from msg2user', data);
		return;
	}

	return data.modeloDataMsg2UserData;
}

/** @throws { LoginError } */
export function getMsg2UserMessage() {
	return withRetry(() => tryGetMsg2UserMessage(), {});
}

type SystemMessage = {
	MESSAGE: string
}

function isAppCacheData(data: unknown): data is { modelAppCacheDataData: string[], systemMessage?: SystemMessage } {
	return Boolean(data && typeof data === 'object' && 'modelAppCacheDataData' in data);
}

// TODO check if needed? test in FOT/FOP
export async function getOnlineAppCacheData(value?: string) {
	console.log('index.html:getOnlineAppCacheData');

	let url = `${defaultConfig.server}/neptune/?ajax_id=GET_APP_DATA&ajax_applid=Z_DFO_APPCACHE&field_id=00006`;
	if (value) {
		url += `&ajax_value=${encodeURIComponent(value)}`;
	}
	// note: neptune will use a legacy json parser if dxp is missing from urlparams
	url += '&dxp=2210010';

	try {
		var response = await asyncAjax({
			type: 'POST',
			url,
			contentType: 'application/json',
			dataType: 'json',
			data: neptune.JSON.stringify(
				{ 'IT_APP_CACHE': window.modelAppCacheData?.getData() }
			),
		});
	} catch (error) {
		log.error('Couldn\'t get AppCacheData for', value);
		return false;
	}

	if (!isAppCacheData(response.data)) {
		log.error('Unexpected response from GET_APP_DATA', response.data);
		return false;
	}

	window.modelAppCacheData.setData(jsonh.unpack(response.data.modelAppCacheDataData) || []);

	setCacheAppCacheData();
	if (typeof response.data.systemMessage === 'object') {
		alert(response.data.systemMessage.MESSAGE);
	}

	// Delete Applications from Cache
	const appData = window.modelAppCacheData.getData() as AppCacheData[];
	for (const data of appData) {
		if (data.INVALID == true) {
			const appKey = `AppCache_${data.APPLID}`;
			localStorage.removeItem(appKey);
		}
	}
}

// TODO move to neptune page?
async function getOnlineAppCacheContent(value: string) {
	console.log('getOnlineAppCacheContent');
	//showBusy(translationModel.getProperty('loading_spinner_loading') as string);

	value = value ? encodeURIComponent(value) : '';
	let url = defaultConfig.server + '/neptune/native/neptune_ajax?sap-client=&ajax_id=GET_APP_CONTENT&ajax_applid=Z_DFO_APPCACHE&field_id=00025&xhr-source=MobileContent';
	if (value) url += '&ajax_value=' + value;

	try {
		var response = await asyncAjax({
			type: 'GET',
			url,
			dataType: 'HTML',
			headers: { 'X-Requested-With': 'XMLHttpRequest' },
		});
	} catch (error) {
		log.error(error);
		return;
	}

	const data = response.data;
	if (hasSystemMessage(data)) {
		alert(data.systemMessage.MESSAGE);
	}

	if (typeof data !== 'string') {
		log.error('unexpected response when trying to load app', value);
		throw new Error('unexpected response');
	}

	// TODO check how invalid APPLID response looks like
	if (data.includes('<!DOCTYPE html>')) {
		throw new Error(getTranslation('invalidAPPLID'));
	}

	// Destroy Old App
	attemptAppDestroy();

	// Set LocalStorage Data
	const sapLocalStorage = await getSapLocalStorage();
	sapLocalStorage.put(`AppCache_${value}`, data);

	// Add to Application Cache
	let appData: AppCacheData[] = [];
	const modelAppCacheData = getAppCacheDataModel();
	if (modelAppCacheData && modelAppCacheData.getData().length > 0) {
		appData = modelAppCacheData.getData();
	}

	const newApp = {
		APPLID: value,
		UPDDAT: '',
		UPDTIM: ''
	};
	appData.push(newApp);

	// Update Application Data
	modelAppCacheData.setData(appData);
	setCacheAppCacheData();

	// Get Appliction Data
	// TODO check if this is needed, if it is make it parallel with the GET_APP_CONTENT API
	await getOnlineAppCacheData();

	renderApp(data);
}

export const previousApp: string[] = [];
