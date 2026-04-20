import Controller from 'sap/ui/core/mvc/Controller';
import type { Route$PatternMatchedEvent } from 'sap/ui/core/routing/Route';
import type Event from 'sap/ui/base/Event';
import type Button from 'sap/m/Button';
import type Router from 'sap/ui/core/routing/Router';
import type View from 'sap/ui/core/mvc/View';
import ErrorDialog from './dialogs/ErrorDialog';
import type { IdpData } from '../../src/config';
import type JSONModel from 'sap/ui/model/json/JSONModel';
import type { DfoComponent } from '../Component';

export type OnboardArguments = {
	'?query'?: {
		idp?: string
	}
}

/**
 * @namespace dfo.controller.onboard
 */
export default class Onboard extends Controller {
	private view: View;
	private component: DfoComponent;
	private router: Router;

	public onInit() {
		this.view = this.getView()!;
		this.component = this.getOwnerComponent() as DfoComponent;
		this.router = this.component.getRouter();

		const onboardRoute = this.router.getRoute('RouteOnboard')!;
		onboardRoute.attachPatternMatched(this.onOnboardPatternMatch, this);
	}

	public formatter = {
		getText: (key?: string, args?: any[], ignoreKeyFallback?: boolean) => {
			return this.component.getTranslatedText(key, args, ignoreKeyFallback);
		}
	};

	public onIdpSelected(event: Event) {
		const button = event.getSource<Button>();
		const selectedIdp = button.getBindingContext('idps')!.getObject() as IdpData;
		this.startOnboarding(selectedIdp);
	}

	private async onOnboardPatternMatch(event: Route$PatternMatchedEvent) {
		const args = event.getParameter('arguments') as OnboardArguments;
		const queryParams = args['?query'];
		const queryIdp = queryParams?.idp;
		if (!queryIdp) {
			return;
		}

		const idpModel = this.view.getModel('idps')! as JSONModel;
		const idps = idpModel.getData() as IdpData[];
		const selectedIdp = idps.find(i => i.idp === queryIdp);
		if (!selectedIdp) {
			// We couldn't find the IDP specified in the parameters so user will have to select one
			log.error(`idp from query params doesn't exists ${queryIdp}`);
			return;
		}

		this.startOnboarding(selectedIdp);
	}

	private async startOnboarding(idpData: IdpData) {
		// If the idp has a url, open it in a webview to login and get authorization code 
		if (idpData.url) {
			log.info('opening webview to idp', idpData.url);
			this.view.setBusy(true);
			try {
				var authCode = await dfoApp.getAuthorizationCode(idpData.url);
			} catch (error) {
				log.error('error when trying to onboard', error);
				let text = this.component.getTranslatedText('logon_error_dfoid')!;
				if (error instanceof dfoApp.OnboardingError) {
					text = error.getText();
				}
				await ErrorDialog.open(this.view, { title: this.component.getTranslatedText('popup_error_title')!, text });
				return;
			} finally {
				this.view.setBusy(false);
			}

			// If we got authorization code, navigate to pincode screen to create new pin
			if (authCode) {
				this.router.navTo('RouteNewPasscode', authCode);
			}

			this.view.setBusy(false);
			return;
		}
		
		// If the idp has a onboarding view navigate to it
		if (idpData.onboardingRoute) {
			log.info('navigating to idp route', idpData.onboardingRoute);
			this.router.navTo(idpData.onboardingRoute);
			return;
		}

		log.error('tried to start onboarding, but idp has no onboarding url or route', idpData);
	}
}
