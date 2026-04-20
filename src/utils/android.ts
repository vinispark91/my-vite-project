// TODO should add tests to ensure that this works, and Google hasn't changed the site
export async function checkConnectivity() {
    log.info('checking for connectivity');
    if (navigator.connection.type === 'none') {
        log.info('offline according navigator');
        return { internet: false, captivePortal: false };
    }
    try {
        const response = await fetch('https://clients3.google.com/generate_204');
        if (response.status === 204) {
            log.info('got expected response, we\'re online');
            return { internet: true, captivePortal: false };
        } else {
            log.info(`unexpected response, expected status 204, but got ${response.status}, likely in a captive portal`);
            return { internet: false, captivePortal: true };
        }
    } catch (error) {
        log.info('error when checking for connectivity, likely offline', error);
        return { internet: false, captivePortal: false };
    }
}