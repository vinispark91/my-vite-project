import config from '@config';
import * as NativeStorage from './../plugins/asyncNativeStorage';

export { config as defaultConfig };

export type IdpData = {
    idp: string,
    text: string,
    icon: string,
    url?: string,
    onboardingRoute?: string
}

export type CatsConfig = {
	server: string,
	client: string,
	doOnboarding: boolean,
	onboardingEndpoint: string,
	onboardingEndpointDev: string,
	onboardingHelp: string,
	onboardingErrorHelp: string,
	errorHelp: string,
	ajaxTimeout: number,
	startApp: string,

	appId: string,
	appVersion: string,

	// Setting which is used to define the text scaling the user would like
	// Current values are TEXT_SCALING_NORMAL and TEXT_SCALING_LARGE
	uuTextScaling: 'TEXT_SCALING_NORMAL' | 'TEXT_SCALING_LARGE',

	allowDFOIdOnboarding: boolean,
	redirectURI: string,
	loginClientID: string,
	loginBase: string,
	logOut: string,
	tokenEndpoint: string,
	sessionEndpoint?: string,
	saml2IDP: string,
	onboardingStartDFOId: string,
	onboardingStart: string,
	userSelection: string,
	companySelection: string,
	isSessionValid: string,

	msg2User: string,

	// Fingerprint / Touch-/Face ID:
	isBiometricsEnabledInApp: boolean | undefined,
	biometricVersion: string | undefined,

	// Proof Key for Code Exchange
	// Set the string length of the PKCE code verifier
	pkceCodeVerifierLength: number,

	// Authentication tokens timeouts
	// SAP session(?) inactivity timeout (10 minutes?)
	sapSessionInactiveTimeout: number,
	// ISAM session cookie inactive timeout 1 hour
	isamInactiveTimeout: number,
	// Access token valid for 20 seconds
	accessTokenTimeout: number,
	// Refresh token valid for 90 days
	refreshTokenTimeout: number,
	refreshTokenExpireInDays: number,

	loggedInAnotherDeviceErrorCode: 'DFOOIDCERR001',

	// Setting maps service enabled by default.
	mapsEnabled: boolean,

	// App language
	language?: string,

	// Chatbot
	chatEnabled?: string,
	chatClosed?: string
}

let storedConfig: CatsConfig;
export async function getStoredConfig() {
    if (typeof storedConfig === 'object') {
        return storedConfig;
    }

    const nativeConfigJSON = await NativeStorage.getItem('z_cats_config');
    if (typeof nativeConfigJSON === 'string') {
        try {
            const configFromNativeStorage = JSON.parse(nativeConfigJSON);
            storedConfig = { ...config, ...configFromNativeStorage };
            return storedConfig
        } catch (error) {
            log.warn('Couldn\'t parse z_cats_config from storage');
        }
    }

    log.warn('Returning default config');
    storedConfig = config;
    return storedConfig;
}
