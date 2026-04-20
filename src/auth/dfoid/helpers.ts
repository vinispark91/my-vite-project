import { checkConnectivity } from "@platformUtils";
import { AjaxError } from "../../ajax";
import { LoginError, LoginErrorMessage } from "../types";
import { type OAuthError, OAuthErrorCode, OAuthErrorDescriptionCode } from "./types";

export function isAccessTokenValid() {
    const accessTokenTime = localStorage.getItem('accessTokenTime');
    if (accessTokenTime) {
        const isValid = new Date() < new Date(accessTokenTime);
        return isValid;
    }

    return false;
}

function isOAuthError(value: unknown): value is OAuthError {
    return typeof value === 'object' && value !== null && 'error' in value && 'error_description' in value;
}

function parseErrorDescriptionCode(errorDescription: string) {
    const match = errorDescription.match(/^(FBTOAU\d+E)/);
    if (match) {
        const code = match[1] as OAuthErrorDescriptionCode;
        return OAuthErrorDescriptionCode[code];
    }
}

export async function getLoginError(error: unknown) {
    if (error instanceof AjaxError) {
        const responseJSON = error.jqXHR.responseJSON;
        if (isOAuthError(responseJSON)) {
            const error = responseJSON.error;
            const errorDescription = responseJSON.error_description;
            log.warn(`oAuth error: ${error}, error_description: ${errorDescription}`);

            if (error === OAuthErrorCode.INVALID_GRANT) {
                const errorDescriptionCode = parseErrorDescriptionCode(errorDescription);
                switch (errorDescriptionCode) {
                    case OAuthErrorDescriptionCode.DFOOIDCERR001:
                        return new LoginError(LoginErrorMessage.loggedOnAnotherDevice);
                    case OAuthErrorDescriptionCode.FBTOAU234E:
                        return new LoginError(LoginErrorMessage.invalidPin);
                    case OAuthErrorDescriptionCode.FBTOAU201E:
                        // TODO Which error description code this should be?
                        return new LoginError(LoginErrorMessage.tooManyAttempts);
                    default:
                        return new LoginError(LoginErrorMessage.invalidToken);
                }
            }

            if (error === OAuthErrorCode.INVALID_TOKEN) {
                return new LoginError(LoginErrorMessage.invalidToken);
            }

            // TODO should we add custom handling of any other oAuth errors?
            return new LoginError(LoginErrorMessage.tryAgainLater);
        }

        const status = error.jqXHR.status;
        if (status === 0 || status === 400) {
            const { internet, captivePortal } = await checkConnectivity();
            if (captivePortal) {
                return new LoginError(LoginErrorMessage.captive, { retryable: true });
            }
            if (!internet) {    
                return new LoginError(LoginErrorMessage.offline, { retryable: true });
            }
        }
    }
}
