import { defaultConfig } from "./config/index";

interface AjaxErrorOptions extends ErrorOptions {
	jqXHR: JQuery.jqXHR;
	textStatus: JQuery.Ajax.ErrorTextStatus;
	errorThrown?: string | Error;
}

export class AjaxError extends Error {
	jqXHR: JQuery.jqXHR;
	textStatus: JQuery.Ajax.ErrorTextStatus;
	errorThrown?: string | Error;
	constructor(message: string, options: AjaxErrorOptions) {
		super(message, options);

		this.name = 'AjaxError';
		this.jqXHR = options.jqXHR;
		this.textStatus = options.textStatus;
		this.errorThrown = options.errorThrown;

		Object.setPrototypeOf(this, AjaxError.prototype);
	}
}

export type AjaxResponse<T> = {
	data: T,
	textStatus: JQuery.Ajax.SuccessTextStatus,
	jqXHR: JQuery.jqXHR
}

export function asyncAjax(settings?: JQuery.AjaxSettings<unknown, unknown>): Promise<AjaxResponse<unknown>> {
	return new Promise((resolve, reject) => {
		$.ajax({
			...settings,
			success: (data: unknown, textStatus: JQuery.Ajax.SuccessTextStatus, jqXHR: JQuery.jqXHR) => {
				resolve({ data, textStatus, jqXHR });
			},
			error: (jqXHR: JQuery.jqXHR, textStatus: JQuery.Ajax.ErrorTextStatus, errorThrown?: string | Error) => {
				reject(new AjaxError(jqXHR.statusText, { jqXHR, textStatus, errorThrown }));
			}
		});
	});
}

export function setupAJAXHTTPHeaders(headers?: Record<string, string>) {
	$.ajaxSetup({
		headers: {
			'sap-client': defaultConfig.client,
			'NeptuneServer': defaultConfig.server,
			'x-app-version': defaultConfig.appVersion,
			'X-SUP-APPCID': localStorage.getItem('AppCacheID') || '',
			...headers
		},
	});
}

// TODO try to use dom parser instead of .indexOfs and .substrings
export function getErrorTxtFromAjax(data: JQuery.jqXHR<unknown>) {
	try {
		// The response text is a html page. We get the relevant info from it dynamically.
		// We wrap it in a try catch, just in case data returned from server is not as expected and something goes wrong
		const responseText = data.responseText;
		const bodyStart = responseText.indexOf('<BODY>');
		const bodyEnd = responseText.indexOf('</BODY>');
		const bodyTxt = responseText.substring(bodyStart + 6, bodyEnd);
		const endOfh1 = bodyTxt.indexOf('</H1>');
		const errorTxt = endOfh1 !== -1 ? bodyTxt.substring(endOfh1 + 5) : bodyTxt;
		let error = `${data.status}: ${errorTxt}`;
		// The generated html contains a trailing <P>. We therefore remove this, since it is not relevant to show.
		error = error.replace('<P>', '');
		return error;
	} catch (error) {
		return ''; // TODO something went wrong
	}
}
