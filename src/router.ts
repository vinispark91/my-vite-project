import { defaultConfig } from './config/index';
import { CROSS_APP_NAV } from './crossAppNav';
import * as log from './log';
import { getCurrentApp, load } from './load';
//import { handleOpenStartAppURL } from './modifications/onboarding';

type Route = {
	regex: RegExp,
	callback: (url: string, result: RegExpExecArray ) => void
};
const routes: Route[] = [];
let urlCache: string[] = [];

export function addRoute(regex: RegExp, callback: (url: string, result: RegExpExecArray) => void) {
	routes.push({
		regex: regex,
		callback: callback
	});
}

export function handleUrl(url: string) {
	log.info('Router handling url ', url);
	// The user might already be logged into the app inside an active cross app nav so we need to reset the CROSS_APP_NAV state
	CROSS_APP_NAV.init();
	CROSS_APP_NAV.NAV_EXPIRED = true;
	/*if (url.includes('dfoapp://startApp') || url.includes('dfoapp://logonError') || url.includes(defaultConfig.redirectURI)) {
		handleOpenStartAppURL(url);
		return;
	}*/

	const currentApp = getCurrentApp();
	if (currentApp !== 'Z_DFO_START') {
		urlCache.push(url);

		if (!(currentApp === 'Z_DFO_DESIGN_PASSCODE' || currentApp === 'Z_DFO_ONBOARDING')) {
			load('Z_DFO_START');
		}

		return;
	}

	log.info(`Handling url '${url}'`);
	const appScheme = /^dfoapp:\/\//;
	if (appScheme.test(url)) {
		log.info('Appscheme OK');
		const trimmedUrl = url.replace(appScheme, '');

		for (const route of routes) {
			const result = route.regex.exec(trimmedUrl);
			if (result) {
				route.callback(url, result);
				return;
			}
		}

		log.info('ERROR: Found no handlers');
	}
}

function processUrlCache() {
	for (const url of urlCache) {
		handleUrl(url);
	}
	urlCache = [];
}


