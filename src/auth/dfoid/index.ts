import { withRetry } from "../../utils";
import { type AppCacheUser, type IdP, LoginError, LoginErrorMessage } from "../types";
import * as SecureKeyStore from '../../plugins/asyncSecureKeyStore';
import { samlLogin, samlLogout } from "../saml";
import { decryptToken } from "../../crypto";
import { exchangeCodeForTokens, getTokensWithRefreshToken } from "./tokens";
import { createSession, getCurrentSession } from "./session";
import { switchUser, tryGetMyCompanies } from "./companySelection";
import { isAccessTokenValid } from "./helpers";

export type AuthorizationCode = {
    code: string,
	codeVerifier: string,
}

/** @throws {LoginError} */
async function createInitialSession(pincode: string, { code, codeVerifier }: AuthorizationCode) {
    const accessToken = await withRetry(() => exchangeCodeForTokens(pincode, code, codeVerifier), {});
    await withRetry(() => createSession(accessToken), {});
}

/** @throws {LoginError} */
async function getSession(pincode: string) {
    // If we have already have a valid session use that one instead of getting a new one
    // Trying to refresh tokens when already have a valid session will return a INVALID_CLIENT error
    let userId = await getCurrentSession();
    if (!userId) {
        let accessToken: string;

        // Use accessToken from secure storage if it's still valid else get new tokens.
        // Should never happend, because session is longer living than the access token
        const accessTokenValid = isAccessTokenValid();
        if (accessTokenValid) {
            try {
                const encryptedAccessToken = await SecureKeyStore.getAccessToken();
                accessToken = await decryptToken(encryptedAccessToken, pincode);
            } catch (error) {
                log.error('unable to get/decrypt access token from secure storage');
                throw new LoginError(LoginErrorMessage.tryAgainLater);
            }
        } else {
            accessToken = await withRetry(() => getTokensWithRefreshToken(pincode), {});

            // TODO check that we gracefully handle access token expiring while retrying to get session
            /*setTimeout(() => {
                console.warn('25sec timeout');
                withRetry(() => getSession(accessToken), {})   
            }, 25_000);
            throw new Error('test');*/
        }
        
        userId = await withRetry(() => createSession(accessToken), {});
    }

    return userId;
}

/** @throws {LoginError} */
async function getMyCompanies() {
    const companySelectorUsers = await withRetry(() => tryGetMyCompanies(), {});
    dfoApp.currentUname = '';
	if (companySelectorUsers.length > 0) {
        // TODO set currentUname = sapUname somewhere else or remove?
		dfoApp.currentUname = companySelectorUsers[0].username;
	}

	const users: AppCacheUser[] = [];
	for (const companySelectorUser of companySelectorUsers) {
		users.push({
			UNAME: companySelectorUser.username,
			COMPANY_NAME: companySelectorUser.customerName
		});
	}

	return users;
}

/** @throws {LoginError} */
async function changeUserSession(username: string) {
    // Remove the old saml session to ensure that we don't use an old one if user is changed
    await withRetry(() => samlLogout(), {});
	await withRetry(() => switchUser(username), {});
}

async function isOnboarded() {
    try {
        var refreshToken = await SecureKeyStore.getRefreshToken();
    } catch (error) {
        log.info('couldn\'t find refresh token in secure key storage');
        return false;
    }
    return typeof refreshToken === 'string';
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
