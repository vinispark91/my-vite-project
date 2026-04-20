import { checkConnectivity } from "@platformUtils";
import { AjaxError, asyncAjax } from "../../ajax";
import { LoginError, LoginErrorMessage } from "../types";
import { getTranslation, withRetry } from "../../utils";

export function getAuthorization(username: string, password: string) {
    const sapCredentials = `${username}:${password}`;
    const sapCredentialsBase64 = btoa(sapCredentials);
    return `Basic ${sapCredentialsBase64}`;
}

export function decodeAuthorization(authorization: string) {
    const sapCredentialsBase64 = authorization.substring(6);
    const sapCredentials = atob(sapCredentialsBase64);
    const sepIndex = sapCredentials.indexOf(':');
    const username = sapCredentials.substring(0, sepIndex);
    const password = sapCredentials.substring(sepIndex);
    return [username, password];
}

// TODO how to check if success?
/** @throws {LoginError} */
async function tryPostChangePassword(sapPasswordParams: string) {
    try {
        var response = await asyncAjax({
            type: 'GET',
            url: `${z_cats_config.server}/neptune/native/neptune_login_ping.html`,
            data: sapPasswordParams
        });
    } catch(error) {
        const loginError = getLoginError(error);
        if (loginError) {
            throw loginError;
        }

        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    // We expect <div id="ping"></div> as success response
    const responseData = response.data;
    if (typeof responseData !== 'string' || !responseData.includes('ping')) {
        log.error('unexpected response from change password', responseData);
        throw new LoginError(LoginErrorMessage.tryAgainLater);
    }
}

export async function changePassword(oldPassword: string, newPassword: string, repeatNewPassword: string) {
    const sapPasswordParams = $.param({
        'sap-system-login-password': oldPassword,
        'sap-system-login-passwordnew': newPassword,
        'sap-system-login-passwordrepeat': repeatNewPassword,
        'sap-system-login-oninputprocessing': 'onDoChangePwd',
        'sap-system-login': 'onContinuePwd',
        'sap-client': z_cats_config.client,
    });

    return await withRetry(() => tryPostChangePassword(sapPasswordParams), {});
}

// TODO how to check if successful?
/** @throws {LoginError} */
export async function basicLogin(authorization: string, username: string, password: string) {
    const sapPasswordParams = $.param({
        'sap-user': username,
        'sap-password': encodeURIComponent(password),
        'sap-client': dfoApp.client,
        'sap-language': dfoApp.language
    });

    try {
        var response = await asyncAjax({
            type: 'GET',
            url: `${z_cats_config.server}/neptune/native/neptune_login_ping.html?saml2=disabled`,
            headers: {
                'Authorization': authorization
            },
            data: sapPasswordParams
        });
    } catch (error) {
        const loginError = getLoginError(error);
        if (loginError) {
            throw loginError;
        }

        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    const loginStatus = response.jqXHR.getResponseHeader('saploginstatus')
    if (loginStatus === 'Password') {
        throw new LoginError(LoginErrorMessage.expiredPassword);
    }
    if (loginStatus === 'Logon') {
        throw new LoginError(LoginErrorMessage.invalidToken);
    }

    // We expect <div id="ping"></div> as success response
    const responseData = response.data;
    if (typeof responseData !== 'string' || !responseData.includes('ping')) {
        log.error('unexpected response from basic login', responseData);
        throw new LoginError(LoginErrorMessage.tryAgainLater);
    }
}

async function getLoginError(error: unknown) {
    if (error instanceof AjaxError) {
        const status = error.jqXHR.status;
        if (status === 0 || status === 400) {
            const { internet, captivePortal } = await checkConnectivity();
            if (captivePortal) {
                return new LoginError(LoginErrorMessage.captive, { retryable: true });
            }
            if (!internet) {
                return new LoginError(LoginErrorMessage.offline, { retryable: true });
            }
            
            return new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
        }

        if (status === 503) {
            log.warn("HTTP 503 error indicates System Unavailable");
            return new LoginError(LoginErrorMessage.systemUnavailable);
        }

        const loginStatus = error.jqXHR.getResponseHeader("SAPLoginStatus");
        if (loginStatus === 'Password') { // TODO check if expired password is http200 or not
            return new LoginError(LoginErrorMessage.expiredPassword);
        }
        if (loginStatus === 'Logon') {
            // TODO This should be saploginmessage instead?
            const loginMessage = error.jqXHR.getResponseHeader("saploginstatus");
			log.warn(`loginMessage is ${loginMessage}`);
            if (loginMessage === getTranslation("userLocked")) {
                return new LoginError(LoginErrorMessage.userLocked);
            }
            if (loginMessage === getTranslation("userInvalid")) {
                return new LoginError(LoginErrorMessage.userLocked);
            }

            return new LoginError(LoginErrorMessage.invalidToken);
        }
    }
}
