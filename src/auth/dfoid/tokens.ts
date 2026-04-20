import { defaultConfig } from "../../config";
import { decryptToken } from "../../crypto";
import { asyncAjax } from "../../ajax";
import * as SecureKeyStore from '../../plugins/asyncSecureKeyStore';
import { addDays, addSeconds } from "../../utils";
import { LoginError, LoginErrorMessage } from "../types";
import { getLoginError } from "./helpers";

/** @throws {LoginError} */
export async function exchangeCodeForTokens(pinCode: string, code: string, codeVerifier: string) {
    const credentials = {
        client_id: defaultConfig.loginClientID,
        grant_type: 'authorization_code',
        code: code,
        code_verifier: codeVerifier,
        pin: pinCode,
        redirect_uri: defaultConfig.redirectURI
    } as const;

    return getTokens(credentials);
}

/** @throws {LoginError} */
export async function getTokensWithRefreshToken(pinCode: string) {
    try {
        const encryptedToken = await SecureKeyStore.getRefreshToken();
        if (!encryptedToken) {
            log.error('missing refresh token in secure key store');
            throw new LoginError(LoginErrorMessage.invalidToken);
        }

        var refreshToken = await decryptToken(encryptedToken, pinCode);
    } catch (error) {
        log.warn('attempted to read & decrypt token and failed');
        throw new LoginError(LoginErrorMessage.invalidToken);
    }

    const credentials = {
        client_id: defaultConfig.loginClientID,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        pin: pinCode,
        redirect_uri: defaultConfig.redirectURI
    } as const;
    return getTokens(credentials);
}

type OAuthResponse = {
    refresh_token: string,
    access_token: string,
    expires_in: number
    scope: string,
    id_token: string,
    token_type: string,
}

function isOAuthResponse(data: unknown): data is OAuthResponse {
    return typeof data === 'object' && data !== null && 'refresh_token' in data && 'access_token' in data;
}

type BaseCredentials = {
    client_id: string,
    pin: string,
    redirect_uri: string
}
type AuthCodeCredentials = BaseCredentials & {
    grant_type: 'authorization_code',
    code: string,
    code_verifier: string,
}
type RefreshTokenCredentials = BaseCredentials & {
    grant_type: 'refresh_token',
    refresh_token: string
}

/** @throws {LoginError} */
async function getTokens(credentials: AuthCodeCredentials | RefreshTokenCredentials) {
    try {
        var response = await asyncAjax({
            url: defaultConfig.tokenEndpoint,
            method: 'POST',
            timeout: 0,
            global: false,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            data: credentials
        });
    } catch (error) {
        log.error(`failed to obtain token from ${defaultConfig.tokenEndpoint}`);
        const loginError = await getLoginError(error);
        if (loginError) {
            throw loginError;
        }

        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    const responseData = response.data;
    if (!isOAuthResponse(responseData)) {
        log.error('got response from token endpoint, but missing tokens in response', responseData);
        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    log.info('tokens obtained');
    const currentDate = new Date();

    // Set access token expiration date based on the expires_in, but substract 2 seconds to add some safety margin
    const accessTokenExpireDate = addSeconds(currentDate, responseData.expires_in - 2);
    localStorage.setItem('accessTokenTime', accessTokenExpireDate.getTime().toString());

    // Store tokens in secureKeyStorage
    SecureKeyStore.setAccessToken(responseData.access_token);
    SecureKeyStore.setRefreshToken(responseData.refresh_token);

    // Only reset refresh token expiration date when using authorization code
    if (credentials.grant_type === 'authorization_code') {
        const refreshTokenExpireDate = addDays(currentDate, defaultConfig.refreshTokenExpireInDays);
        localStorage.setItem('refreshTokenTime', refreshTokenExpireDate.getTime().toString());
    }

    return responseData.access_token;
}