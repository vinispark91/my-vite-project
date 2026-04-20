import * as log from './log';
import { base64URL, getTranslation } from './utils';
import { defaultConfig } from './config/index';
import { randomString, sha256 } from './crypto';
import { clearCookies } from './plugins/asyncCookieMaster';
import type { AuthorizationCode } from '@auth';

export class OnboardingError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'OnboardingError';
		Object.setPrototypeOf(this, OnboardingError.prototype);
	}
	getText() {
		return getTranslation(this.message);
	}
}

const PKCE_CODE_VERIFIER_LENGTH = 43;
export function getAuthorizationCode(idpUrl: string) {
	// TODO close webview properly
	return new Promise<AuthorizationCode | undefined>(async (resolve, reject) => {
		let isRetry = false;

		const state = randomString(7);
		//SecureKeyStore.setState(state);

		const nonce = randomString(11);

		// Hash and encode the secret to use as the challenge
		let codeVerifier = randomString(PKCE_CODE_VERIFIER_LENGTH);
		const hashed = await sha256(codeVerifier);
		//const hashed = SHA256(codeVerifier);
		//const codeChallenge = base64URL(hashed);
		// TODO check why my sha256 is different
		//const codeChallenge = hashed.toString(enc.Base64).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
		const codeChallenge = base64URL(hashed);

		log.info(`loading ${idpUrl} in inAppBrowser`);
		const url = `${idpUrl}&state=${state}&nonce=${nonce}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
		const target = '_blank';
		const options = 'hidden=yes,zoom=no,hardwareback=no,location=no,toolbar=no,clearcache=yes,clearsessioncache=yes';
		const ref = cordova.InAppBrowser.open(url, target, options);
		ref.addEventListener('loadstart', async (event) => {
			const url = event.url;
			log.info(`loadstart ${url} in inAppBrowser`);

			// Redirects back to app
			if (!url.startsWith(defaultConfig.loginBase) && url.includes('dfoapp://startApp')) {
				const searchParams = new URL(url).searchParams;
				const receivedState = searchParams.get('state');
				if (state !== receivedState) {
					log.error(`mismatching state, expected state ${state}, but got ${receivedState}`);
					reject(new OnboardingError('logon_error_dfoid'));
					ref.close();
					return;
				}

				const code = searchParams.get('code');
				if (code === null) {
					log.error('missing authorization code from onboarding');
					reject(new OnboardingError('logon_error_dfoid'));
					ref.close();
					return;
				}

				clearCookies();

				ref.close();
				resolve({
					code,
					codeVerifier
				});
				return;
			} else if (url.includes('dfoapp://logonError')) {
				log.error(`logonError from idp ${url}`);
				reject(new OnboardingError('logon_error_dfoid'));
				ref.close();
				return;
			} else if (url.includes('selvbetjening')) {
				// Retry to login if incorrectly redirected to Fiori launchpad
				if (isRetry) {
					log.error(`redirected incorrectly again, redirected to ${url}`);
					reject(new OnboardingError('logon_error_dfoid'));
					ref.close();
					return;
				}

				log.warn(`redirected incorrectly to ${url}, will retry to onboard`);
				isRetry = true;
				const nonce = randomString(11);
				codeVerifier = randomString(PKCE_CODE_VERIFIER_LENGTH);
				const hashed = await sha256(codeVerifier);
				const codeChallenge = base64URL(hashed);
				const newUrl = `${idpUrl}&state=${state}&nonce=${nonce}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
				ref.open(newUrl)
				return;
			}
		});
		ref.addEventListener('loadstop', () => {
			ref.show();
			console.log('loading webview complete');
		});
		ref.addEventListener('loaderror', (event) => {
			log.info(`cannot open page in webview, error message: ${event.message}`);
			ref.close();

			// Error code -1002 must be ignored, because iOS will give -1002
			// when redirecting to dfoapp://startApp
			if (
				event.code === -1002 // iOS unsupported URL
				&& event.url.includes(defaultConfig.redirectURI)
			) {
				return;
			}

			if (
				event.message === 'net::ERR_INTERNET_DISCONNECTED'
				|| event.code === -1009 // iOS missing internet connection
			) {
				// Show offline error text instead if offline
				reject(new OnboardingError('logon_offline'));
				return;
			}

			reject(new OnboardingError('logon_error_dfoid'));
		});
		ref.addEventListener('exit', () => {
			log.info('closing onboarding');
			resolve(undefined);
		});
	});
}
