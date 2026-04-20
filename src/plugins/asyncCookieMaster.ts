import * as log from './../log';

export function clearCookies() {
	return new Promise<boolean>((resolve) => {
		cookieMaster.clearCookies(
			() => {
				log.info('Cookies have been cleared');
				resolve(true);
			},
			() => {
				log.error('Cookies could not be cleared');
				resolve(false);
			}
		);
	});
}
