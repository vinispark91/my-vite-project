import { AjaxError, asyncAjax } from '../../ajax';
import { attemptAppDestroy, checkConnectivity, setFirstRequestAfterLogon, withRetry } from '../../utils';
import { defaultConfig } from '../../config/index';
import { LoginError, LoginErrorMessage } from '../types';
import type UIComponent from 'sap/ui/core/UIComponent';

/** @throws {LoginError} */
export async function samlLogin() {
	const { relayState, samlResponse } = await withRetry(() => getSaml(), {});
	if (relayState) {
		await withRetry(() => useSaml(relayState, samlResponse), {});
	}
}

// TODO can we get rid of this?
export async function logout() {
	log.info('logout');
	attemptAppDestroy();

	const component = sap.ui.getCore().getComponent('container-app') as UIComponent;
	const router = component.getRouter();
	router.navTo('RoutePasscode');
}

// TODO can we get rid of this?
export async function logoutSilent() {
	log.info('logoutSilent');

	await asyncAjax({
		type: 'GET',
		url: `${defaultConfig.server}/neptune/native/neptune_login_ping.html?sap-clearsso2&saml2=disabled`,
		global: false,
	}).catch();

	log.info('Logged out from logoutSilent');
}

/** @throws {LoginError} */
export async function samlLogout() {
	try {
		await asyncAjax({
			type: 'GET',
			url: `${defaultConfig.server}/neptune/native/neptune_login_ping.html?sap-clearsso2&saml2=disabled`,
			global: false,
		});
		log.info('removed old saml session');
	} catch (error) {
		if (error instanceof AjaxError) {
			const status = error.jqXHR.status;
			if (status === 401) {
				log.info('we\re unauthorized so old saml session probably expired');
				return;
			}
			if (status === 500) {
				log.info('successfully expired old saml session or was already expired');
				return;
			}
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

		log.error('unexpected error when trying to remove saml session', error);
	}
}

/** @throws {LoginError} */
export async function getSaml() {
	try {
		var response = await asyncAjax({
			url: `${defaultConfig.server}/sap/bc/bsp/sap/znad_onbrd_new/startApp.do?saml2idp=${encodeURIComponent(defaultConfig.saml2IDP)}&sap-client=${defaultConfig.client}&sap-language=${dfoApp.language}`
		});
	} catch (error) {
		log.info('failed to obtain saml token from ', defaultConfig.server);
		if (error instanceof AjaxError) {
			const status = error.jqXHR.status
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

		/*
		setOnboardingErrorWithoutSupport(
			getTranslation('error8_get_saml') as string,
			getErrorTxtFromAjax(error.jqXHR),
			true,
			true,
			retryFunction,
		);
		*/
		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

	const samlData = response.data;
	if (typeof samlData !== 'string') {
		log.error('Couldn\'t parse saml response');
		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

	// If we get AppCache_Wrapper from startApp.do then we already have a saml session
	const parser = new DOMParser();
	const document = parser.parseFromString(samlData, 'text/html');
	const appCacheWrapper = document.getElementById('AppCache_Wrapper');
	if (appCacheWrapper !== null) {
		log.info('Already have saml session so will reuse it');
		return {};
	}

	const relayState = document.getElementsByName('RelayState').item(0)?.getAttribute('value');
	const samlResponse = document.getElementsByName('SAMLResponse').item(0)?.getAttribute('value');
	if (!relayState || !samlResponse) {
		log.error('Couldn\'t parse saml response');
		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

	return {
		relayState,
		samlResponse
	};
}

/** @throws {LoginError} */
export async function useSaml(relayState: string, samlResponse: string) {
	try {
		var response = await asyncAjax({
			type: 'POST',
			url: `${defaultConfig.server}/sap/bc/bsp/sap/znad_onbrd_new/startApp.do`,
			data: {
				SAMLResponse: samlResponse,
				RelayState: relayState,
			},
			headers: {
				'X-Requested-With': 'XMLHttpRequest',
				'Content-Type': 'application/x-www-form-urlencoded',
				'sap-client': defaultConfig.client,
				'X-SUP-APPCID': localStorage.getItem('AppCacheID'),
			}
		});
	} catch (error) {
		log.info('failed to use saml token from', defaultConfig.server);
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

		/*
		setOnboardingErrorWithoutSupport(
			translationModel.getProperty('error8_using_saml') as string,
			getErrorTxtFromAjax(error.jqXHR),
			true,
			true,
			retryFunction,
		);
		*/
		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

	if (typeof response.data !== 'string') {
		log.info('unexpected response from useSaml', response.data);
		throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}
	log.info('SAML session to SAP created');

	// Set that we have just logged on. Used for LOG_ANALYTICS https://trello.com/c/QlUmEWuo
	setFirstRequestAfterLogon(true);
}
