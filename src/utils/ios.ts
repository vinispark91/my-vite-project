// TODO should add tests to ensure that this works, and Apple hasn't changed the site
export async function checkConnectivity() {
    log.info('checking for connectivity');
    if (navigator.connection.type === 'none') {
        log.info('offline according navigator');
        return { internet: false, captivePortal: false };
    }
    try {
        const response = await fetch('https://captive.apple.com/hotspot-detect.html');
        var responseText = await response.text();
        if (response.status === 200 && responseText.includes('Success')) {
            log.info('got expected response, we\'re online');
            return { internet: true, captivePortal: false };
        } else {
            log.info(`unexpected response, expected status 200 Success, but got ${response.status} ${responseText}, likely in a captive portal`);
            return { internet: false, captivePortal: true };
        }
    } catch (error) {
        log.info('error when checking for connectivity, likely offline', error);
        return { internet: false, captivePortal: false };
    }
}