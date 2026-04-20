import MessageToast from "sap/m/MessageToast";
import LoginErrorDialog from "../controller/dialogs/LoginErrorDialog";
import OfflineErrorDialog from "../controller/dialogs/OfflineErrorDialog";
import View from "sap/ui/core/mvc/View";
import { DfoComponent } from "../Component";
import ErrorDialog from "../controller/dialogs/ErrorDialog";
import type Event from 'sap/ui/base/Event';

export function assertNever(value: never) {
	log.error(`Unhandled value ${value}`);
}

export function handleBiometricError(view: View, error: unknown) {
    // TODO check which error we'll get if we enroll new fingerprint on phone & show custom error dialog?
    if (error instanceof dfoApp.BiometricError) {
        const ErrorCode = error.code;
        switch (ErrorCode) {
            case Fingerprint.BIOMETRIC_DISMISSED:
                log.info('Biometric authentication dismissed');
                break;
            case Fingerprint.BIOMETRIC_NOT_ENROLLED:
                log.info('No biometrics enrolled on device');
                break;
            case Fingerprint.BIOMETRIC_LOCKED_OUT:
            case Fingerprint.BIOMETRIC_LOCKED_OUT_PERMANENT:
                log.error('Locked out, too many failed attempts');
                break;
            case Fingerprint.BIOMETRIC_AUTHENTICATION_FAILED:
                log.error('Biometric authentication failed');
                break;
            case Fingerprint.BIOMETRIC_NO_SECRET_FOUND:
                log.error('No secret found, new fingerprint added?');
                set_z_cats_config('isBiometricsEnabledInApp', 'false');

                const title = this.component.getTranslatedText('fingerprint_error_occured')!;
                const text = this.component.getTranslatedText('fingerprint_error_msg')!;
                ErrorDialog.open(view, { title, text });
                break;
            default:
                assertNever(ErrorCode);
        }
        return;
    }

    log.error('Unexpected biometric error', error);
}

export async function handleLoginError(view: View, error: unknown) {
    if (error instanceof dfoApp.LoginError) {
        const message = error.message;
        switch (message) {
            case dfoApp.LoginErrorMessage.offline:
                await OfflineErrorDialog.open(view);
                return;
            case dfoApp.LoginErrorMessage.captive:
                await LoginErrorDialog.open(view, 'Feil', 'Captive');
                return;
            case dfoApp.LoginErrorMessage.loggedOnAnotherDevice:
                await LoginErrorDialog.open(
                    view,
                    'Feil',
                    this.component.getTranslatedText('error13_logon_another_device')!,
                    this.component.getTranslatedText('error13_logon_another_device_sub')
                );
                return;
            case dfoApp.LoginErrorMessage.invalidPin:
                MessageToast.show(this.component.getTranslatedText('pincode_attempt_wrong')!);
                return;
            case dfoApp.LoginErrorMessage.tooManyAttempts:
                await LoginErrorDialog.open(view, 'Feil', 'For mange pincode feil'); // TODO
                return;
            case dfoApp.LoginErrorMessage.invalidToken:
                await LoginErrorDialog.open(view, 'Feil', this.component.getTranslatedText('login_expired')!);
                return;
            case dfoApp.LoginErrorMessage.tryAgainLater:
                await LoginErrorDialog.open(view, 'Feil', 'Prøv igjen senere');
                return;
            default:
                assertNever(message);
        }
    }

    log.error('unexpected error when trying to login', error);
    await LoginErrorDialog.open(view, 'Feil', 'Noe gikk galt');
}

export async function loadStartApp(view: View) {
    const isStopped = await getMsg2UserMessages(view);
    if (isStopped) {
        return;
    }

    const component = view.getController().getOwnerComponent() as DfoComponent;
    const router = component.getRouter();
    router.navTo('RouteNeptune', { appName: 'Z_DFO_START' });
}

async function getMsg2UserMessages(view: View) {
    try {
        var message = await dfoApp.getMsg2UserMessage();
    } catch (error) {
        handleLoginError(view, error);
        return true;
    }
    
    if (!message) {
        return false;
    }

    if (message.TYPE === 'STOP') {
        const buttonEvent = (_event: Event) => {
            navigator.app.exitApp();
        };
        ErrorDialog.open(view, { title: message.TITLE, text: message.MESSAGE, buttonEvent });
        return true;
    }

    if (message.TYPE === 'INFO') {
        // TODO show info dialog
    }

    return false;
}