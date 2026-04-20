import { LoginError, LoginErrorMessage, type AppCacheUser, type Authorization, type IdP } from "../types";
import * as SecureKeyStore from '../../plugins/asyncSecureKeyStore';
import { defaultConfig } from "../../config/index";
import { AjaxError, asyncAjax, setupAJAXHTTPHeaders } from "../../ajax";
import { checkConnectivity, getAppCacheUsersModel, hasSystemMessage, isUserData, withRetry } from "../../utils";
import { setCacheAppCacheUsers } from "../../cache";
import { decrypt, encrypt } from "../../crypto";
import { basicLogin, decodeAuthorization } from "./login";

// TODO handle logout, remove authorization from header, and clear cookies?

async function samlLogin() {
    log.info("saml login not need with basic auth, skipping");
}

async function samlLogout() {
    log.info("saml logout not need with basic auth, skipping");
}

/** @throws {LoginError} */
async function createInitialSession(pincode: string, { code }: Authorization) {
    try {
        const encryptedAuthCode = await encrypt(code, pincode);
        SecureKeyStore.setBasicAuth(encryptedAuthCode);
    } catch (error) {
        log.error('failed to encrypt/store basic auth in SecureKeyStore', error);
        // TODO get another text?
        throw new LoginError(LoginErrorMessage.tryAgainLater);
    }
}

/** @throws {LoginError} */
async function getSession(pincode: string) {
    try {
        const encryptedAuthCode = await SecureKeyStore.getBasicAuth();
        var authorization = await decrypt(encryptedAuthCode, pincode);
        // When logging in with pin or biometric we don't have username and password so we'll have to grab it from the authorization
        var [username, password] = decodeAuthorization(authorization);
    } catch (error) {
        log.error('failed to get/decrypt basic auth from SecureKeyStore', error);
        throw new LoginError(LoginErrorMessage.invalidToken);
    }
    
    await withRetry(() => basicLogin(authorization, username, password), {});

    // Adding authorization to header when login was a success
    setupAJAXHTTPHeaders({
        'Authorization': authorization,
    });

    return username;
}

/** @throws {LoginError} */
async function getMyCompanies() {
    log.info('Triggering getOnlineAppCacheUsers');
    const modelAppCacheUsers = getAppCacheUsersModel()!;

    try {
        var response = await asyncAjax({
            type: 'POST',
            url: `${defaultConfig.server}/neptune/native/neptune_ajax?sap-client=&ajax_id=GET_USER_DATA&ajax_applid=Z_DFO_APPCACHE&field_id=00098&dxp=2210010`,
            dataType: 'json',
            data: neptune.JSON.stringify(
                { IT_APP_USERS: encodeURIComponent(modelAppCacheUsers.getJSON()) }
            ),
        });
    } catch (error) {
        log.error('failed to get appcache users');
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

        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    log.info('getOnlineAppCacheUsers: success');
    if (typeof modelAppCacheUsers === 'object' && isUserData(response.data)) {
        modelAppCacheUsers.setData(jsonh.unpack(response.data.modelAppCacheUsersData));
    }

    if (hasSystemMessage(response.data)) {
        alert(response.data.systemMessage.MESSAGE);
    }

    const users = modelAppCacheUsers.getData() as AppCacheUser[];
    for (const user of users) {
        //setCurrentUname(user.UNAME);

        log.info('Setting onboarding certificate and dummy company name for development');
        user.UNAME = user.UNAME;
        user.COMPANY_NAME = 'Selskapsnavn utvikling';
    }

    // Store to LocalStorage
    setCacheAppCacheUsers();

    return users;
}

async function changeUserSession(_username: string) {
    log.warn("changeUserSession is not implemented for basic auth");
}

async function isOnboarded() {
    try {
        var authorization = await SecureKeyStore.getBasicAuth();
    } catch (error) {
        log.error('failed to get basic auth from SecureKeyStore', error);
        return false;
    }
    return typeof authorization === 'string';
}

export default {
    createInitialSession,
    getSession,
    getMyCompanies,
    changeUserSession,
    isOnboarded,
    samlLogin,
    samlLogout
} satisfies IdP;
