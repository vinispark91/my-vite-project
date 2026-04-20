/// <reference types="cordova-plugin-inappbrowser" />
/// <reference types="cordova-plugin-device" />

import type CookieMaster from 'cordova-plugin-cookiemaster2';
import type { Base64 as jsBase64 } from 'js-base64';
import { dfoApp as DfoApp } from './../dfoApp';
import * as logger from './../log';
import type { CrossAppNav } from '../crossAppNav';
import type { jsPDF } from 'jspdf';
import type * as pdfjsLib from 'pdfjs-dist';
import type IScroll from 'iscroll';
import type imageCompression from 'browser-image-compression';
import JSONModel from 'sap/ui/model/json/JSONModel';
import Device from 'sap/ui/Device';
import { CatsConfig } from '../config';
import { NativeStorage } from '../plugins/asyncNativeStorage';
import type { default as jsonhObj } from './../neptune/jsonh';
import type appStorage from './../neptune/appStorage';
import type appCache from './../neptune/appCache';
import type modelData from '../neptune/modelData';
import pdfView from '../neptune/pdfview/pdfView';

import type { _AppCache_GetCache as getCache, _AppCache_SetCache as setCache } from '../cache';
import type { default as neptuneObj } from '../neptune';
import type { setZCatsConfig } from '../utils';

declare global {
	// Vite
	interface ImportMetaEnv {
		readonly VERSION: string;
		readonly PLATFORM: 'android' | 'ios';
	}

	interface ImportMeta {
		readonly env: ImportMetaEnv;
	}

	// SAP
	declare namespace sap {
		namespace ui {
			// sap.ui.Device is defined in UI5 1.71
			const Device: Device;
			/** @deprecated */
			function requireSync(module: string): void
		}
	}
	namespace sap.ui.core {
		const BusyIndicator: sap.ui.core.BusyIndicator;
	}

	// JQuery SAP Storage
	interface JQuerySapStorage {
		get<T = unknown>(key: stirng): T | null;
		put(key: string, value: unknown): void;
		remove(key: string): void;
		removeAll(prefix?: string): void;
		clear(): void;
	}

	interface JQuerySapStorageStatic {
		(type: string, prefix?: stirng): JQuerySapStorage
		Type: JquerySapStorageType;
	}

	interface JQuerySapStorageType {
		local: string;
		session: string,
		global: string;
	}

	// JQuery
	interface JQueryStatic {
		sap: {
			storage: JQuerySapStorageStatic;
		};
	}
	namespace JQuery {
		interface AjaxSettings<any> {
			Authorization?: string
		}
	}

	// cordova-plugin-app-exit
	interface Navigator {
		app: {
			exitApp: () => void
		}
	}

	const dfoApp: typeof DfoApp;
	const log: typeof logger;

	// Neptune
	var jsonh: typeof jsonhObj;
	var JSONH: typeof jsonhObj;
	var AppStorage: typeof appStorage;
	var AppCache: typeof appCache;
	var ModelData: typeof modelData;
	var _AppCache_GetCache: typeof getCache;
	var _AppCache_SetCache: typeof setCache;
	var neptune: typeof neptuneObj;
	var set_z_cats_config: typeof setZCatsConfig;

	// Scripts imported by index.html
	// eslint-disable-next-line camelcase
	var z_cats_config: CatsConfig;
	const IScroll: IScroll;
	const cookieMaster: CookieMaster;

	const jss: {
		remove: (selector?: string) => void,
		set: (selector: string, properties: Record<string, string>) => void
	};

	// Cordova plugins
	const SafariViewController: SafariViewController;
	const NativeStorage: NativeStorage;

	const BiometricError = {
		BIOMETRIC_UNKNOWN_ERROR: -100,
		BIOMETRIC_UNAVAILABLE: -101,
		BIOMETRIC_AUTHENTICATION_FAILED: -102,
		BIOMETRIC_SDK_NOT_SUPPORTED: -103,
		BIOMETRIC_HARDWARE_NOT_SUPPORTED: -104,
		BIOMETRIC_PERMISSION_NOT_GRANTED: -105,
		BIOMETRIC_NOT_ENROLLED: -106,
		BIOMETRIC_INTERNAL_PLUGIN_ERROR: -107,
		BIOMETRIC_DISMISSED: -108,
		BIOMETRIC_PIN_OR_PATTERN_DISMISSED: -109,
		BIOMETRIC_SCREEN_GUARD_UNSECURED: -110,
		BIOMETRIC_LOCKED_OUT: -111,
		BIOMETRIC_LOCKED_OUT_PERMANENT: -112,
		BIOMETRIC_NO_SECRET_FOUND: -113
	} as const;
	type BiometricErrors = typeof BiometricError;
	type BiometricErrorCode = BiometricErrors[keyof BiometricErrors];

	const BiometricType = {
		BIOMETRIC_TYPE_FINGERPRINT: 'finger',
		BIOMETRIC_TYPE_FACE: 'face',
		BIOMETRIC_TYPE_COMMON: 'biometric'
	} as const;
	type BiometricTypes = typeof BiometricType
	type BiometricType = BiometricTypes[keyof BiometricTypes];

	const Fingerprint: BiometricErrors & BiometricTypes & {
		show: (
			params: {
				title?: string,
				subtitle?: string,
				description?: string,
				fallbackButtonTitle?: string,
				disableBackup?: boolean,
				cancelButtonTitle?: string,
				confirmationRequired?: boolean
			},
			successCallback: () => void,
			errorCallback: (error: { code: BiometricErrorCode, message: string }) => void
		) => void,
		isAvailable: (
			successCallback: (result: BiometricType) => void,
			errorCallback: (error: { code: BiometricErrorCode, message: string }) => void,
			optionalParams?: { allowBackup?: boolean, requireStrongBiometrics?: boolean }
		) => void,
		registerBiometricSecret: (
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
			},
			successCallback: () => void,
			errorCallback: (error: { code: BiometricErrorCode, message: string }) => void
		) => void,
		loadBiometricSecret: (
			params: {
				title?: string,
				subtitle?: string,
				description?: string,
				fallbackButtonTitle?: string,
				disableBackup?: boolean,
				cancelButtonTitle?: string,
				confirmationRequired?: boolean
			},
			successCallback: (secret?: string) => void,
			errorCallback: (error: { code: BiometricErrorCode, message: string }) => void
		) => void,
		loadLegacySecret: (
			params: {
				service: string,
				account: string,
				title?: string,
				description?: string,
				disableBackup?: boolean,
				token?: string // Legacy Android token
			},
			successCallback: (secret?: string) => void,
			errorCallback: (error: { code: BiometricErrorCode, message: string }) => void
		) => void,
	};

	interface Window {
		log: log,
		dfoApp: DfoApp,
		modelAppCacheUsers: JSONModel,
		modelAppCacheData: JSONModel,
		CROSS_APP_NAV: CrossAppNav,
		//mapboxgl: Partial<typeof mapboxgl>,
		jsPDF: typeof jsPDF,
		pdfjsLib: typeof pdfjsLib,
		IScroll: typeof IScroll,
		PDFView: pdfView,
		imageCompression: imageCompression
	}

	// Globally defined by Neptune apps
	const AppDestroy: () => void | undefined;
}

// Need to declare this module since only the non-zoom version of IScroll has typings
declare module 'iscroll/build/iscroll-zoom' {
    export default IScroll;
}

export { };
