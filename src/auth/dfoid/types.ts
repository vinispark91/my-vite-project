// OAuth 2.0 error response
export interface OAuthError {
    error: OAuthErrorCode;
    error_description: string;
}

/** OAuth 2.0 error codes */
export enum OAuthErrorCode {
    /** A required parameter is missing, duplicated, or malformed in the request. */
    INVALID_REQUEST = "invalid_request",

    /** Client authentication failed — unknown client, bad credentials, or client ID mismatch. */
    INVALID_CLIENT = "invalid_client",

    /** The token or authorization grant is invalid, expired, revoked, or doesn't belong to the client. */
    INVALID_GRANT = "invalid_grant",

    /** The client is not authorized to use this grant type or access this endpoint. */
    UNAUTHORIZED_CLIENT = "unauthorized_client",

    /** The authorization grant type is not supported by the authorization server. */
    UNSUPPORTED_GRANT_TYPE = "unsupported_grant_type",

    /** The response type is not supported by the authorization server. */
    UNSUPPORTED_RESPONSE_TYPE = "unsupported_response_type",

    /** The requested scope is invalid or exceeds the scope granted by the resource owner. */
    INVALID_SCOPE = "invalid_scope",

    /** The resource owner or authorization server denied the request. */
    ACCESS_DENIED = "access_denied",

    /** The access token provided in a request is malformed, expired, revoked, or otherwise invalid */
    INVALID_TOKEN = "invalid_token" // Where is this one documented?
}

/**
 * Error description codes returned in the `error_description` field
 * of OAuth 2.0 error responses from IBM Security Access Manager (ISAM)
 * These codes follow the format: FBT + OAU (OAuth component) + number + E (Error).
 */
export enum OAuthErrorDescriptionCode {
    /** The user has logged into another device (custom error added to DFØ-ID) */
    DFOOIDCERR001 = "DFOOIDCERR001",

    /** The response type is not supported. */
    FBTOAU201E = "FBTOAU201E",

    /** The required parameter: [name] was not found in the request. */
    FBTOAU202E = "FBTOAU202E",

    /** The client identifier could not be found. */
    FBTOAU203E = "FBTOAU203E",

    /** An invalid client assertion or client secret was provided for the client identifier. */
    FBTOAU204E = "FBTOAU204E",

    /** The preferred client provider class could not be loaded; falling back on the default. */
    FBTOAU205E = "FBTOAU205E",

    /** The browser request could not be converted into an STSUU. */
    FBTOAU207E = "FBTOAU207E",

    /** The token request with applies_to and issuer failed. */
    FBTOAU209E = "FBTOAU209E",

    /** The redirection URI provided is invalid or does not match the registered URI. */
    FBTOAU210E = "FBTOAU210E",

    /** The token received of the given type does not exist (e.g. expired/deleted refresh token). */
    FBTOAU211E = "FBTOAU211E",

    /** The token received does not belong to the client attempting to use it. */
    FBTOAU214E = "FBTOAU214E",

    /** The grant type is not supported. */
    FBTOAU215E = "FBTOAU215E",

    /** The runtime could not load the OAuth 2.0 extension module. */
    FBTOAU216E = "FBTOAU216E",

    /** You are not authorized to access this protected resource. */
    FBTOAU217E = "FBTOAU217E",

    /** The user denied consent to the protected resource. */
    FBTOAU218E = "FBTOAU218E",

    /** The scope requested exceeds the scope granted by the resource owner. */
    FBTOAU219E = "FBTOAU219E",

    /** The authenticated client ID does not match the client ID in the request body. */
    FBTOAU220E = "FBTOAU220E",

    /** The client's registered redirection URI is not a valid absolute URI. */
    FBTOAU222E = "FBTOAU222E",

    /** The received redirection URI does not match the URI this grant was issued to. */
    FBTOAU223E = "FBTOAU223E",

    /** The runtime cannot load the OAuth 2.0 trusted clients manager module. */
    FBTOAU224E = "FBTOAU224E",

    /** The consent page form verifier was not valid compared to the one in the user's session. */
    FBTOAU225E = "FBTOAU225E",

    /** The consent form data contained OAuth 2.0 protocol parameters (not allowed). */
    FBTOAU226E = "FBTOAU226E",

    /** Multiple values of an OAuth 2.0 protocol parameter were found in the request. */
    FBTOAU227E = "FBTOAU227E",

    /** The request included multiple client credentials. */
    FBTOAU228E = "FBTOAU228E",

    /** Confidential clients must authenticate using their registered credentials at the token endpoint. */
    FBTOAU229E = "FBTOAU229E",

    /** The client credentials flow is restricted to confidential clients. */
    FBTOAU230E = "FBTOAU230E",

    /** The token endpoint is not configured to allow public client access. */
    FBTOAU231E = "FBTOAU231E",

    /** The client MUST use HTTP POST when making access token requests. */
    FBTOAU232E = "FBTOAU232E",

    /** Maximum number of access tokens per user per client has been reached. */
    FBTOAU233E = "FBTOAU233E",

    /** Submitted PIN is wrong. */
    FBTOAU234E = "FBTOAU234E",

    /** The provided PIN does not match the PIN length setting in the API Protection definition. */
    FBTOAU235E = "FBTOAU235E",

    /** A PIN must be provided to protect the refresh token. */
    FBTOAU236E = "FBTOAU236E",

    /** The provided PIN contains invalid characters. */
    FBTOAU237E = "FBTOAU237E",

    /** The API Protection definition is not attached to the requested resource. */
    FBTOAU238E = "FBTOAU238E",

    /** An invalid token was provided for the client. */
    FBTOAU239E = "FBTOAU239E",

    /** The client MUST use HTTP POST or GET when making requests to this endpoint. */
    FBTOAU240E = "FBTOAU240E",

    /** An error was encountered building a JWT. */
    FBTOAU241E = "FBTOAU241E",

    /** The required parameter was invalid or not found in the STSUU when building a JWT. */
    FBTOAU242E = "FBTOAU242E",

    /** Prompt parameter value "none" cannot be combined with other values. */
    FBTOAU243E = "FBTOAU243E",

    /** An invalid prompt value was provided. */
    FBTOAU244E = "FBTOAU244E",

    /** Login is required. */
    FBTOAU245E = "FBTOAU245E",

    /** Consent is required. */
    FBTOAU246E = "FBTOAU246E",

    /** Unable to determine which redirection URI to use at runtime. */
    FBTOAU247E = "FBTOAU247E",

    /** Scope "openid" is required for an id_token to be generated. */
    FBTOAU248E = "FBTOAU248E",

    /** Not an OIDC Provider. */
    FBTOAU249E = "FBTOAU249E",

    /** Response Type "none" cannot be combined with other values. */
    FBTOAU250E = "FBTOAU250E",

    /** The code_challenge_method is not valid. */
    FBTOAU251E = "FBTOAU251E",

    /** PKCE validation failed — code_challenge did not match the computed value. */
    FBTOAU252E = "FBTOAU252E",

    /** The client assertion is not valid. */
    FBTOAU253E = "FBTOAU253E",
}
