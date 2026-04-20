import { checkConnectivity } from "@platformUtils";
import { defaultConfig } from "../../config";
import { AjaxError, asyncAjax } from "../../ajax";
import { LoginError, LoginErrorMessage } from "../types";
import { isHTML } from "../../utils";

type CompanySelectorUser = {
    username: string,
    customerName: string
}

function isUserArray(data: unknown): data is CompanySelectorUser[] {
	return Array.isArray(data);
}

/** @throws {LoginError} */
export async function tryGetMyCompanies() {
    try {
        var response = await asyncAjax({
            method: 'GET',
            url: defaultConfig.companySelection,
        });
    } catch (error) {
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

    const companySelectorUsers = response.data;
    if (!isUserArray(companySelectorUsers)) {
        log.error('unexpected response from getCompanySelection expected array, but got ', companySelectorUsers);
        if (isHTML(companySelectorUsers)) {
            throw new LoginError(LoginErrorMessage.tryAgainLater);
        }
        throw new LoginError(LoginErrorMessage.tryAgainLater, { retryable: true });
    }

    log.info(`obtained ${companySelectorUsers.length} users from firmavelger`);
    return companySelectorUsers;
}

// TODO how to check if success?
/** @throws {LoginError} */
export async function switchUser(username: string) {
    try {
        await asyncAjax({
            url: defaultConfig.userSelection,
            method: 'POST',
            data: { login: username },
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
    } catch (error) {
        log.error(error);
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
}
