const serverUrl = 'https://selvbetjening-sbx.dfo.no';

export default {
	server: serverUrl,
	client: '600',
	doOnboarding: false,
	onboardingEndpoint: `${serverUrl}/sap/bc/bsp/sap/znad_onbrd_new/onboard.do`,
	onboardingEndpointDev: null,
	onboardingHelp: 'http://eid.difi.no/nb/id-porten',
	onboardingErrorHelp: 'https://www.dfo.no/mobil',
	errorHelp: 'https://dfo.no/kundesider/lonnstjenester/dfo-app/feil-og-losninger-i-dfo-appen',
	ajaxTimeout: 15000,
	startApp: 'Z_DFO_START',

	appId: 'no.dfo.sapapp.fos',
	appVersion: '{{version}}',

	// Setting which is used to define the text scaling the user would like
	// Current values are TEXT_SCALING_NORMAL and TEXT_SCALING_LARGE
	uuTextScaling: 'TEXT_SCALING_NORMAL',

	allowDFOIdOnboarding: false,
	onboardingStart: `${serverUrl}/sap/bc/bsp/sap/znad_onbrd_new/startapp.do`,

	isBiometricsEnabledInApp: false,
	hasBiometricHardware: false,
	hasEnrolledFingerprints: false,
	biometricAuthenticationType: 'Touch-/Face',
	mapsEnabled: true,
	override_user_language: undefined,
	user_language_at_logon: undefined,
	default_user_language: undefined,
	onboarding_language: undefined,
	chatEnabled: 'true',
	chatClosed: 'true',

	// FOS exclusive
	disableSAMLEndpoint: `${serverUrl}/sap/bc/ping?sap-client=600&saml2=disabled`,
};
