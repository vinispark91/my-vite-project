import ResourceModel from 'sap/ui/model/resource/ResourceModel';
import { defaultConfig } from './config/index';
import { getTranslationModel } from './utils';
import * as log from './log';
import { getCurrentApp, load, previousApp } from './load';

export function back() {
	log.debug('AppCache.Back');

	if (previousApp.length <= 0) {
		return;
	}

	const currentApp = getCurrentApp();
	if (currentApp === previousApp[0]) {
		log.info(`currentApp ${currentApp} is the same as preivous app. Strange. Loading start app instead`);
		load(defaultConfig.startApp);
	} else {
		load(previousApp[0]);
	}

	previousApp.splice(0, 2);
}

let lockBackButton = false;
export function setLockBackButton(isLocked: boolean) {
	lockBackButton = isLocked;
}
export function getLockBackButton() {
	return lockBackButton;
}

// TODO move to app?
// busy indicators
export const busyIndicator = new sap.m.BusyDialog({ text: '' })
	.attachClose(() => {
		log.info('busyIndicator: Cancel pressed');
		setLockBackButton(false);
	});
let busyIndicatorTimeout: number | undefined;

export function showBusy(title?: string, options?: { ajaxTimeout?: number }) {
	const translationModel = getTranslationModel() as ResourceModel;

	options = options || {};
	if (typeof title === 'undefined' || title === '') {
		title = translationModel.getProperty('loading_spinner_loading') as string;
	}

	try {
		busyIndicator.addStyleClass('z_atom_busy_dialog z_uu_text-medium');
		busyIndicator.setText(title);
		busyIndicator.setShowCancelButton(false);
		setLockBackButton(true);
		busyIndicator.open();
		// Remove old busy indicator
		if (busyIndicatorTimeout) {
			clearTimeout(busyIndicatorTimeout);
		}
		const ajaxTimeout = options.ajaxTimeout || z_cats_config.ajaxTimeout;

		busyIndicatorTimeout = window.setTimeout(function() {
			console.log('The request is taking too long');

			busyIndicator.setCancelButtonText(
				translationModel.getProperty('cancel') as string
			);
			busyIndicator.setShowCancelButton(true);
			// Beware! Ugly hack. Here be dragons
			setTimeout(function() {
				// eslint-disable-next-line no-underscore-dangle
				const label = $(busyIndicator._oLabel.getDomRef());
				if (/Forespørselen tar lenger tid enn forventet/i.test(label.html()) === false) {
					label.append(`<br>${translationModel.getProperty('loading_spinner_slow')}`);
				}
			}, 10);
		}, ajaxTimeout);
	} catch (ex) {
		console.log('ShowBusy Exception when showing busy');
	}
}

export function hideBusy() {
	if (busyIndicatorTimeout) {
		clearTimeout(busyIndicatorTimeout);
	}

	try {
		setLockBackButton(false);
		busyIndicator.close();
	} catch (ex) {
		console.log('HideBusy Exception when hiding busy');
	}

	// Let's just hide this to make certain it is not visible and blocking input
	sap.ui.core.BusyIndicator.hide();
}
