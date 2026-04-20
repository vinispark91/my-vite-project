import { CatsConfig } from ".";

const serverUrl = 'https://selvbetjening-dev.dfo.no';

export default {
	server: serverUrl,
	client: '200',
	doOnboarding: false,
	onboardingEndpoint: serverUrl,
	onboardingEndpointDev: '',
	onboardingHelp: 'https://eid.difi.no/nb/id-porten',
	onboardingErrorHelp: 'https://www.dfo.no/mobil',
	errorHelp: 'https://dfo.no/kundesider/lonnstjenester/dfo-app/feil-og-losninger-i-dfo-appen',
	ajaxTimeout: 15000,
	startApp: 'Z_DFO_START',

	appId: 'no.dfo.sapapp.fod',
	appVersion: import.meta.env.VERSION,

	// Setting which is used to define the text scaling the user would like
	// Current values are TEXT_SCALING_NORMAL and TEXT_SCALING_LARGE
	uuTextScaling: 'TEXT_SCALING_NORMAL',

	allowDFOIdOnboarding: true,
	redirectURI: 'dfoapp://startApp',
	loginClientID: '',
	loginBase: '',
	logOut: '',
	tokenEndpoint: '',
	sessionEndpoint: '',
	saml2IDP: '',
	onboardingStartDFOId: '',
	onboardingStart: `${serverUrl}/sap/bc/bsp/sap/znad_onbrd_new/startapp.do`,
	userSelection: '',
	companySelection: '',
	isSessionValid: '',

	msg2User: `${serverUrl}/neptune/native/neptune_ajax?sap-client=&ajax_id=GET_MSG2USER&ajax_applid=Z_DFO_APPCACHE&field_id=00168&ajax_value=Mobile`,

	// Fingerprint / Touch-/Face ID:
	isBiometricsEnabledInApp: undefined,
	biometricVersion: undefined,

	// Set standard text for biometric type. Changed during onboarding and used as a text variable later
	biometricAuthenticationType: 'Touch-/Face',
	biometricSecureStorageKey: 'biometricSecureStorageKey',
	biometricFingerPrintAuthKey: 'biometricFingerPrintAuthKey',

	// Proof Key for Code Exchange
	// Set the string length of the PKCE code verifier
	pkceCodeVerifierLength: 43,

	// Authentication tokens timeouts
	// SAP session(?) inactivity timeout (10 minutes?)
	sapSessionInactiveTimeout: 1000 * 60 * 10,
	// ISAM session cookie inactive timeout 1 hour
	isamInactiveTimeout: 1000 * 60 * 60 - 10000,
	// Access token valid for 20 seconds
	accessTokenTimeout: 1000 * 20 - 5000,
	// Refresh token valid for 90 days
	refreshTokenTimeout: 1000 * 60 * 60 * 24 * 90 - 5000,
	refreshTokenExpireInDays: 90,

	loggedInAnotherDeviceErrorCode: 'DFOOIDCERR001',

	// Setting maps service enabled by default.
	mapsEnabled: true,

	// App language
	language: undefined,

	// Chatbot
	chatEnabled: 'true',
	chatClosed: 'true',
} as CatsConfig;
