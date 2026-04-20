import UIComponent from 'sap/ui/core/UIComponent';
import type ResourceBundle from 'sap/base/i18n/ResourceBundle';
import type ResourceModel from 'sap/ui/model/resource/ResourceModel';
import JSONModel from 'sap/ui/model/json/JSONModel';
import { addBouvetCustomTransitionsToUI5 } from './utils/customTransitions';
import { addCustomIcons } from './utils/customIcons';

export type DfoComponent = Component & UIComponent;

/**
 * @namespace dfo
 */
export default class Component extends UIComponent {
	public static metadata = {
		manifest: 'json'
	};
	private resourceBundle: ResourceBundle;
	private modelAppCacheUsers = new JSONModel([]);

	public async init() {
		super.init();

		const i18n = this.getModel('i18n') as ResourceModel;
		this.resourceBundle = i18n.getResourceBundle() as ResourceBundle;

		// Set the first route and then initialize the router
		const router = this.getRouter();
		const initialRoute = await this.getInitialRoute();
		router.navTo(initialRoute);
		router.initialize();

		addCustomIcons();
		addBouvetCustomTransitionsToUI5();

		// TODO move to Neptune page
		window.modelAppCacheUsers = this.modelAppCacheUsers;
	}

	public getTranslatedText(key?: string, args?: any[], ignoreKeyFallback?: boolean) {
		if (!key) {
			return '';
		}

		return this.resourceBundle.getText(key, args, ignoreKeyFallback);
	}

	public async getInitialRoute() {
		const isOnboarded = await dfoApp.auth.isOnboarded();
		if (isOnboarded) {
			return 'RoutePasscode';
		}
	
		const hasSeenIntro = this.hasViewedAppIntro();
		if (!hasSeenIntro) {
			return 'RouteIntro';
		}
	
		return 'RouteOnboard';
	}

	private hasViewedAppIntro() {
		log.debug('hasViewedAppIntro');
		return localStorage.getItem('hasViewedAppIntro') !== null;
	}
}
