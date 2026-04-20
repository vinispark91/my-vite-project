import { RetryErrorOptions } from "../utils";

export type Authorization = {
    code: string
}

export type AppCacheUser = {
    UNAME: string,
    COMPANY_NAME?: string
}

export interface IdP {
    createInitialSession: (pincode: string, data: unknown) => Promise<void>,
    getSession: (pincode: string) => Promise<string | undefined>,
    getMyCompanies: () => Promise<AppCacheUser[]>,
    changeUserSession: (username: string) => Promise<void>,
    isOnboarded: () => Promise<boolean>,
    samlLogin: () => Promise<void>,
    samlLogout: () => Promise<void>,
}

export enum LoginErrorMessage {
    /** Device is offline */
    offline = 'offline',
    /** We're likely in a captive portal */
    captive = 'captive',
    /** System is unavailable */
    systemUnavailable = 'systemUnavailable',
    /** User is logged into another device */
    loggedOnAnotherDevice = 'loggedOnAnotherDevice',
    /** The pincode used is invalid */
    invalidPin = 'invalidPin',
    /** Too many incorrect pincode attempts (5+) */
    tooManyAttempts = 'tooManyAttempts',
    /** The token is invalid */
    invalidToken = 'invalidToken',
    /** Generic error */
    tryAgainLater = 'tryAgainLater',
    /** User is locked */
    userLocked = 'userLocked',
    /** Password expired (basicAuth only) */
    expiredPassword = 'expiredPassword'
}
export class LoginError extends Error {
    message: LoginErrorMessage;
    retryable = false;
    constructor(message: LoginErrorMessage, options?: RetryErrorOptions) {
        super(message, options);

        this.name = 'LoginError';
        this.message = message;
        this.retryable = Boolean(options?.retryable);

        Object.setPrototypeOf(this, LoginError.prototype);
    }
}
