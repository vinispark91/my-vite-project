var z_cats_config= {} ;

z_cats_config.server="https://selvbetjening.dfo.no";
z_cats_config.client="600";
z_cats_config.doOnboarding = true;
z_cats_config.onboardingStart = z_cats_config.server + "/sap/bc/bsp/sap/znad_onbrd_new/startapp.do";
z_cats_config.onboardingEndpoint = z_cats_config.server + "/sap/bc/bsp/sap/znad_onbrd_new/onboard.do";
z_cats_config.onboardingEndpointDev = null;
z_cats_config.onboardingHelp= "http://eid.difi.no/nb/id-porten";
z_cats_config.onboardingErrorHelp= "http://www.dfo.no/mobil";
z_cats_config.ajaxTimeout = 15000;
z_cats_config.appId="no.dfo.sap.app.debug";
z_cats_config.appVersion="{{version}}";

//setting which is used to define the text scaling the user would like
//Current values are TEXT_SCALING_NORMAL and TEXT_SCALING_LARGE
z_cats_config.uuTextScaling="TEXT_SCALING_NORMAL";

z_cats_config.allowDFOIdOnboarding = false;

// Fingerprint / Touch-/Face ID:
z_cats_config.isBiometricsEnabledInApp;
z_cats_config.hasBiometricHardware;
z_cats_config.hasEnrolledFingerprints;
z_cats_config.biometricAuthenticationType = "Touch-/Face" // Set standard text for biometric type. Changed during onboarding and used as a text variable later

// Setting maps service enabled by default.
z_cats_config.mapsEnabled = true;

//setting which determines a language for the user which override the default on the SAP user
z_cats_config.override_user_language = undefined;
//Language the user object has in modelAppCacheUsers (from SAP)
z_cats_config.user_language_at_logon = undefined;
//Language of default user
z_cats_config.default_user_language = undefined;
//Onboarding Language
z_cats_config.onboarding_language = undefined;