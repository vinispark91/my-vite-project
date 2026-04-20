import '@total-typescript/ts-reset';

import './neptune';

import { dfoApp } from './dfoApp';
window.dfoApp = dfoApp;

// Used by various apps
import('moment').then(({ default: moment }) => {
	window.moment = moment;
});

// Used by travel app
import('mapbox-gl').then((mapboxgl) => {
	window.mapboxgl = mapboxgl;
});

// Used by
import('jspdf').then(async ({ jsPDF }) => {
	window.jsPDF = jsPDF;
	const { applyPlugin } = await import('jspdf-autotable');
	applyPlugin(jsPDF);
});

// TODO Array.prototype pollusion needs to be non-enumerable before we can use the pdfjs from npm
// Dynamic import to make loading faster and better code splitting from Vite
// @ts-expect-error needed to use relative path to make it work
import('./../pdfjs/pdf.js').then(() => {
	// window.pdfjsLib defined by pdf.js
	window.pdfjsLib.GlobalWorkerOptions.workerSrc = './pdfjs/pdf.worker.js';
});

// @ts-expect-error iscroll doesn't expose this, but this is the one we need
import('iscroll/build/iscroll-zoom').then(({ default: IScroll }) => {
	window.IScroll = IScroll;
});

import('browser-image-compression').then(({ default: imageCompression }) => {
	window.imageCompression = imageCompression;
});

import pdfView from './neptune/pdfview/pdfView';
window.PDFView = pdfView;

import * as log from './log';
window.log = log;

import { getCurrentApp, load } from './load';
import { getLockBackButton, showBusy } from './ui';
import * as Router from './router';

import { CROSS_APP_NAV } from './crossAppNav';
window.CROSS_APP_NAV = CROSS_APP_NAV;

import { parseQuerystring, ping, lastPingTime, set_z_cats_config, updateLanguage } from './utils';
window.set_z_cats_config = set_z_cats_config;

import { setupAJAXHTTPHeaders } from './ajax';

import type Popover from 'sap/m/Popover';
import type Element from 'sap/ui/core/Element';
import type App from 'sap/m/App';
import type Bar from 'sap/m/Bar';
import type Icon from 'sap/ui/core/Icon';
import type Dialog from 'sap/m/Dialog';
import Page from 'sap/m/Page';
import OverflowToolbar from 'sap/m/OverflowToolbar';
import Toolbar from 'sap/m/Toolbar';
import Panel from 'sap/m/Panel';
import JSONModel from 'sap/ui/model/json/JSONModel';
import List from 'sap/m/List';
import { getStoredConfig } from './config/index';
import { addRippleOnTap, updateUUTextScaling } from './style/customStyle';

// Log all uncaught javascript exceptions
window.onerror = function(message, source, lineno, colno, error) {
	log.warning('Uncaught javascript exception');
	log.warning(`${message} in source ${source}:${lineno},${colno}`);
	log.warning(error);
};

//export let onDeviceReadyTriggered = false;
async function onDeviceReady() {
	log.info('index.html: onDeviceReady');
	//onDeviceReadyTriggered = true;

	window.z_cats_config = await getStoredConfig();
	console.log('Config object after NativeStorage modification is:', z_cats_config);
	updateLanguage();

	// This should be defined in Z_DFO_START
	Router.addRoute(/timewriting\/(clockin|clockout|change)/, function(url, result) {
		log.info('clock in/out url: ', url);
		showBusy();

		const now = new Date();
		const dateFormatter = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: 'yyyyMMdd' });
		const date = dateFormatter.format(now);
		const time = `0${now.getHours()}`.slice(-2) + `0${now.getMinutes()}`.slice(-2) + '00';
		const oDataDateTimeNow = sap.ui.getCore().byId('oDataDateTimeNow') as Panel;
		const modeloDataDateTimeNow = oDataDateTimeNow.getModel() as JSONModel;
		modeloDataDateTimeNow.setProperty('/DATE', date);
		modeloDataDateTimeNow.setProperty('/TIME', time);

		// @ts-expect-error hub is defined in Z_DFO_START
		// eslint-disable-next-line no-undef
		hub.publish({
			// @ts-expect-error start is defined in Z_DFO_START
			// eslint-disable-next-line no-undef
			topic: `${start.constants.HubTopics.AJAX}/cancel`,
			// @ts-expect-error start is defined in Z_DFO_START
			// eslint-disable-next-line no-undef
			id: start.constants.AjaxCallTypes.GET_CLOCK_IN_STATUS
		});

		if (result[1] === 'clockin') {
			const params = parseQuerystring(url);
			const data: { KEY: string, VALUE: string }[] = [];
			Object.keys(params).forEach((key) => data.push({ KEY: key, VALUE: params[key] }));
			const oDataClockInParameters = sap.ui.getCore().byId('oDataClockInParameters') as List;
			const modeloDataClockInParameters = oDataClockInParameters.getModel() as JSONModel;
			modeloDataClockInParameters.setData(data);
			// @ts-expect-error hub is defined in Z_DFO_START
			// eslint-disable-next-line no-undef
			hub.publish({
				// @ts-expect-error start is defined in Z_DFO_START
				// eslint-disable-next-line no-undef
				topic: start.constants.HubTopics.AJAX,
				// @ts-expect-error start is defined in Z_DFO_START
				// eslint-disable-next-line no-undef
				id: start.constants.AjaxCallTypes.CLOCK_IN_QR_NFC
			});
		} else if (result[1] === 'clockout') {
			// @ts-expect-error hub is defined in Z_DFO_START
			// eslint-disable-next-line no-undef
			hub.publish({
				// @ts-expect-error start is defined in Z_DFO_START
				// eslint-disable-next-line no-undef
				topic: start.constants.HubTopics.AJAX,
				// @ts-expect-error start is defined in Z_DFO_START
				// eslint-disable-next-line no-undef
				id: start.constants.AjaxCallTypes.CLOCK_OUT_QR_NFC
			});
		}
	});

	// dfoapp://travel/0000005698
	// Will match app.dfo.no://timewriting/day/20170213 etc...
	Router.addRoute(/travel\/([^\/]+)/, function(url, result) {
		let reinr = '';
		if (result[1]) {
			reinr = result[1];
			console.log('travel url! navigating to travel, reinr: ', reinr);
		} else {
			console.log('travel url! navigating to travel');
		}
		CROSS_APP_NAV.init();
		CROSS_APP_NAV.NAV_TO_APP = 'Z_TRAVEL_EXPENSE_BOUVET';
		CROSS_APP_NAV.NAV_TO_ID = reinr;
		load('Z_TRAVEL_EXPENSE_BOUVET');
	});

	document.addEventListener('pause', onPause, false);
	document.addEventListener('resume', onResume, false);
	document.addEventListener('backbutton', onBackButton, false);

	updateUUTextScaling();
	addRippleOnTap();
	setupAJAXHTTPHeaders();

	navigator.splashscreen.hide();

	const params = parseQuerystring();
	if (params.next) {
		Router.handleUrl(params.next);
	}
}
document.addEventListener('deviceready', onDeviceReady, false);

function onPause() {
	log.info('onPause');
	log.storeSortedLogEntriesToLocalStorage();
}

const PING_COOLDOWN_MS = 60_000;
function onResume() {
	const currentApp = getCurrentApp();
	log.info('onResume in app', currentApp);

	const currentTime = Date.now();
	if (
		currentApp &&
		currentTime - lastPingTime >= PING_COOLDOWN_MS
	) {
		log.info('onResume ping SAP to check if session is still valid');
		ping(true);
	}
}

// TODO find a better way to check if app is local
/*function isAppLocal(appName: string) {
	return appName === 'Z_DFO_DESIGN_PASSCODE' || appName === 'Z_DFO_ONBOARDING' || appName === 'Z_DFO_APP_INTRO';
}*/

function isPopover(element: Element): element is Popover {
	return element.getMetadata().getName() === 'sap.m.Popover';
}

function isDialog(element: Element): element is Dialog {
	return element.getMetadata().getName() === 'sap.m.Dialog';
}

function isApp(element: Element): element is App {
	return element.getMetadata().getName() === 'sap.m.App';
}

function isBar(element: Element): element is Bar {
	return element.getMetadata().getName() === 'sap.m.Bar';
}

function isIcon(element: Element): element is Icon {
	return element.getMetadata().getName() === 'sap.ui.core.Icon';
}

// onBackButton is a complete generic back button for all ui5 apps
function onBackButton() {
	// 1. Check if back button is locked
	const isBackButtonLocked = getLockBackButton();
	if (isBackButtonLocked) {
		log.info('onBackButton - Locked so ignoring');
		return;
	}

	// 2. Check if onboarding in progress
	const currentApp = getCurrentApp();
	// TODO if onboarding webview is open then close it onBackButton
	/*if (currentApp === 'Z_DFO_ONBOARDING') {
		if (!isOnbardingInProgress()) {
			log.info('onBackButton - Z_DFO_ONBOARDING but no onboarding in progress. Exiting app');
			navigator.app.exitApp();
			return;
		}

		log.info('onBackButton - Z_DFO_ONBOARDING with onboarding in progress. Ignoring');
		return;
	}*/

	// 3. Check if we are in start or passcode apps
	if (currentApp === 'Z_DFO_START' || currentApp === 'Z_DFO_DESIGN_PASSCODE' || currentApp === 'Z_DFO_ONBOARDING') {
		log.info(`onBackButton - ${currentApp} is StartApp or PasscodeApp. Exiting app.`);
		navigator.app.exitApp();
		return;
	}

	// 4. Check any open popovers (error prone, so let's be careful)
	try {
		let popoverClosed = false;

		// Need to get the dom element and then the global variable
		for (const popoverDomRef of $('.z_atom_popover')) {
			// The DOM Id is the same as the global variable
			const domId = popoverDomRef.getAttribute('id');
			if (domId) {
				const ui5Popover = sap.ui.getCore().byId(domId);
				if (ui5Popover && isPopover(ui5Popover) && ui5Popover.isOpen()) {
					ui5Popover.close();
					popoverClosed = true;
				}
			}
		}
		if (popoverClosed) {
			log.info(`onBackButton - Closed one or more popovers in app ${currentApp}`);
			return;
		}
	} catch (ex) {
		log.warning('Exception whilst checking for open popups in onBackButton');
		log.warning(ex);
	}

	// 5. Check any open dialogs (error prone, so let's be careful)
	// Dialogs have usually locked
	try {
		let dialogClosed = false;

		// Need to get the dom element and then the global variable
		for (const popoverDomRef of $('.z_atom_popover')) {
			// The DOM Id is the same as the global variable
			const domId = popoverDomRef.getAttribute('id');
			if (domId) {
				const ui5Dialog = sap.ui.getCore().byId(domId);
				if (ui5Dialog && isDialog(ui5Dialog) && ui5Dialog.isOpen()) {
					ui5Dialog.close();
					dialogClosed = true;
				}
			}
		}
		if (dialogClosed) {
			log.info(`onBackButton - Closed one or more dialogs in app ${currentApp}`);
			return;
		}
	} catch (error) {
		log.warn('Exception whilst checking for open popups in onBackButton', error);
	}

	// 6. Check if back button action has been redefined and execute if so.
	try {
		if (window.isBackButtonActionRedefined?.()) {
			window.executeBackButtonAction?.();
			return;
		}
	} catch (error) {
		log.warn('Not able to execute redefined back button action', error);
	}

	// 7. Get current app and try to click top-left icon (error prone, so let's be careful)
	try {
		const ui5App = sap.ui.getCore().byId(currentApp);
		if (!ui5App || !isApp(ui5App)) {
			log.info(`onBackButton - Didn't find app DOM element in app ${currentApp}`);
			return;
		}

		const currentPage = ui5App.getCurrentPage() as Page | undefined;
		if (currentPage) {
			// Header bar should always be a custom header
			const headerBar = currentPage.getCustomHeader() as Bar | OverflowToolbar | Toolbar | null;
			if (!headerBar || !isBar(headerBar)) {
				log.warn(`${currentPage.getId()} does not have a custom header. Cannot perform back operation`);
				return;
			}

			const headerContentLeft = headerBar.getContentLeft();
			if (headerContentLeft.length === 0) {
				log.warn(`${currentPage.getId()} does not have contentLeft. Cannot perform back operation`);
				return;
			}

			const backIcon = headerContentLeft[0];
			if (isIcon(backIcon)) {
				log.info(`onBackButton - Clicking top left icon in app ${currentApp}`);
				backIcon.firePress();
				return;
			}

			log.warn(`${currentPage.getId()} does not have icon in contentLeft. Cannot perform back operation`);
		}
	} catch (error) {
		log.warn('Exception whilst getting current app and try to click top-left icon', error);
	}
}
