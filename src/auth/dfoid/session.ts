import { checkConnectivity } from "@platformUtils";
import { defaultConfig } from "../../config";
import { AjaxError, asyncAjax } from "../../ajax";
import { LoginError, LoginErrorMessage } from "../types";
import { getLoginError } from "./helpers";

type SessionData = {
    name: string
}
function isValidSessionResponse(data:  unknown): data is SessionData {
    return Boolean(typeof data === 'object' && data !== null && 'name' in data);
}

/** @throws {LoginError} */
export async function createSession(accessToken: string) {
	try {
		var response = await asyncAjax({
			url: defaultConfig.sessionEndpoint,
			method: 'POST',
			timeout: 0,
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			data: {
                access_token: accessToken
			}
		});
	} catch (error) {
		log.info('failed to obtain session from ', defaultConfig.sessionEndpoint);
        const loginError = await getLoginError(error);
        if (loginError) {
            throw loginError;
        }

        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
	}

    // Session endpoint sometimes returns a html success page
    const responseData = response.data
    if (typeof responseData === 'string') {
        const parser = new DOMParser();
		const document = parser.parseFromString(responseData, 'text/html');
        const title = document.getElementsByTagName('title')[0]?.getHTML();
        if (title === 'Success') {
            return;
        }
    }

    // Session endpoint should return the user id in a json response
    if (!isValidSessionResponse(responseData)) {
        log.error('unexpected response from getSession', responseData);
        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    return responseData.name;
}

/** @throws {LoginError} */
export async function getCurrentSession() {
	log.info('checking if session is valid');
	try {
		var response = await asyncAjax({
			url: defaultConfig.isSessionValid,
			global: false,
			cache: false,
		});
	} catch (error) {
		if (error instanceof AjaxError) {
            const status = error.jqXHR.status;
            log.info('old session is invalid, http', status, error.textStatus);

            if (status === 0 || status === 400) {
                const { internet, captivePortal } = await checkConnectivity();
                if (captivePortal) {
                    throw new LoginError(LoginErrorMessage.captive, { retryable: true });
                }
                if (!internet) {
                    throw new LoginError(LoginErrorMessage.offline, { retryable: true });
                }
            }
		} else {
            // TODO handle 401 and 500?
		    log.error('unexpected error when checking if session is valid', error);
        }
        return;
	}

    // isSessionValid endpoint should return the user id as a string
    const userId = response.data;
    if (typeof userId !== 'string') {
        log.error('unexpected response from isSessionValid', userId);
        throw new LoginError(LoginErrorMessage.tryAgainLater);
    }

	log.info('old session is valid');
	return userId;
}