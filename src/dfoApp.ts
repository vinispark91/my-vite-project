import { capitalize, checkConnectivity, getAppCacheUsersModel, getSettingsFromLocalStorage, isFirstRequestAfterLogon, setFirstRequestAfterLogon } from './utils';
import { back, busyIndicator, hideBusy, setLockBackButton, showBusy } from './ui';
import { getCurrentApp, getMsg2UserMessage, load, setCurrentApp } from './load';
import * as log from './log';
import * as SecureKeyStore from './plugins/asyncSecureKeyStore';
import type UIComponent from 'sap/ui/core/UIComponent';
import type Device from 'sap/ui/Device';
import { clearCookies } from './plugins/asyncCookieMaster';
import { performBiometricLogin, setBiometric } from './biometric';
import { getSapLocalStorage, removeAllCache } from './cache';
import { defaultConfig, getStoredConfig } from './config/index';
import { getAuthorizationCode, OnboardingError } from './onboarding';
import auth from '@auth';
import { basicLogin, changePassword, getAuthorization } from './auth/basic/login';
import { updateUUTextScaling } from './style/customStyle';
import { sha256 } from './crypto';
import { LoginError, LoginErrorMessage } from './auth/types';
import { BiometricError } from './biometric';
import { logout } from './auth/saml';

// TODO should be moved to Z_TRAVEL_EXPENSE_BOUVET
function setHasViewedGdprMapDisclaimer() {
	log.info('AppCache.setHasViewedGdprMapDisclaimer');
	localStorage.setItem('hasViewedGdprMapDisclaimer', 'true');
}
function hasViewedGdprMapDisclaimer() {
	return localStorage.getItem('hasViewedGdprMapDisclaimer') !== null;
}

let currentUnameValue: string | undefined;

// TODO move to Z_DFO_HELP
let currentCompanyCodeValue: string | undefined;

// TODO move to Z_DFO_START
let startAppDataLoadedInThisSessionValue = false;

export const dfoApp = {
	// TODO remove when Vite in lib mode
	getMsg2UserMessage,
	checkConnectivity,
	LoginError,
	LoginErrorMessage,
	OnboardingError,
	BiometricError,
	sha256,
	updateUUTextScaling,
	getAuthorization, // Basic auth
	changePassword, // Basic auth
	basicLogin, // Basic auth
	auth,
	removeAllCache,
	getAuthorizationCode,
	getStoredConfig,
	defaultConfig,
	getSettingsFromLocalStorage,
	getSapLocalStorage,
	SecureKeyStore,
	clearCookies,
	setBiometric,
	performBiometricLogin,

	// Z_DFO_ONBOARDING
	getAppCacheUsersModel,

	// Used by Z_LEAVE_REQUEST_BOUVET & Z_TRAVEL_EXPENSE_FORM_BOUVET
	back,

	// Z_TRAVEL_EXPENSE_BOUVET
	hasViewedGdprMapDisclaimer,
	setHasViewedGdprMapDisclaimer,

	// Z_DFO_ONBOARDING & Z_DFO_TURNUS
	// eslint-disable-next-line @typescript-eslint/no-empty-function
	ensureScreenOrientationUnlocked: function() {},

	// Z_DFO_HELP
	getAllLogEntries: log.getSortedLogEntries,
	// TODO should be moved to Z_DFO_HELP
	showAppIntro: function() {
		const component = sap.ui.getCore().getComponent('container-app') as UIComponent;
		const router = component.getRouter();
		router.navTo('RouteIntro');
	},

	// Z_DFO_START
	setFirstRequestAfterLogon,
	isFirstRequestAfterLogon,

	// VARIABLE_SALARY_M
	busyIndicator,

	// Used by various apps
	showBusy,
	hideBusy,
	load,
	setLockBackButton,
	logout,

	// Static properties
	deviceType: sap.ui.require([
		'sap/ui/Device'
	], function(Device: Device) {
		dfoApp.deviceType = Device.os.name;
	}) || 'Unknown', //sap.ui.Device.os.name,

	appVersion: defaultConfig.appVersion,
	client: defaultConfig.client,
	startApp: defaultConfig.startApp,

	// Dynamic properties
	get language() {
		return z_cats_config.language!;
	},
	set language(lang: string) {
		log.warn('tried changing the language using dfoApp');
	},

	get currentUname() {
		return currentUnameValue!;
	},
	set currentUname(uname: string) {
		currentUnameValue = uname;
	},

	get currentApp() {
		return getCurrentApp();
	},
	set currentApp(appName: string) {
		setCurrentApp(appName);
	},

	// TODO move to Z_DFO_HELP
	get currentCompanyCode() {
		return currentCompanyCodeValue!;
	},
	set currentCompanyCode(companyCode: string) {
		currentCompanyCodeValue = companyCode;
	},

	// TODO move to Z_DFO_START
	get startAppDataLoadedInThisSession() {
		return startAppDataLoadedInThisSessionValue;
	},
	set startAppDataLoadedInThisSession(isLoaded: boolean) {
		startAppDataLoadedInThisSessionValue = isLoaded;
	}
};

const propertyMap: Record<string, string> = {};
for (const key of Object.keys(dfoApp)) {
	propertyMap[capitalize(key)] = key;
}

type DfoApp = typeof dfoApp;

/**
    Important:
    `proxyOptions` below enable us to keep existing references to
    custom AppCache properties (methods/attributes) in neptune designs,
    by redirecting them to dfoApp.

    The proxyOptions.get() method's branches determine how a property should be returned.
    Attributes can be returned without any special handling.
*/
const proxyOptions: ProxyHandler<DfoApp> = {
	get(target, property: keyof DfoApp, receiver) {
		if (property in dfoApp) {
			return dfoApp[property];
		}

		const isRenamedDFOAppProperty = property in propertyMap;
		if (isRenamedDFOAppProperty) {
			const renamedProperty = propertyMap[property] as keyof DfoApp;
			return dfoApp[renamedProperty];
		}

		if (property in target && target[property] instanceof Function) {
			return target[property].bind(target); // AppCache: methods, needs 'this' bound
		}

		return Reflect.get(target, property, receiver); // AppCache: attributes
	},

	// Set property on dfoApp if it exists
	set(target, property: keyof DfoApp, value, receiver) {
		if (property in dfoApp) {
			dfoApp[property] = value;
			return true;
		}

		const isRenamedDFOAppProperty = property in propertyMap;
		if (isRenamedDFOAppProperty) {
			const renamedProperty = propertyMap[property] as keyof DfoApp;
			dfoApp[renamedProperty] = value; // DFOApp: attributes
			return true;
		}

		// set property on AppCache
		return Reflect.set(target, property, value, receiver);
	},
};

AppCache = new window.Proxy(AppCache, proxyOptions);
