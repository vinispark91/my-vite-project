import Core from 'sap/ui/core/Core';
import Controller from 'sap/ui/core/mvc/Controller';
import type ResourceModel from 'sap/ui/model/resource/ResourceModel';
import JSONModel from 'sap/ui/model/json/JSONModel';
import OfflineErrorDialog from './dialogs/OfflineErrorDialog';
import type View from 'sap/ui/core/mvc/View';
import { Route$PatternMatchedEvent } from 'sap/ui/core/routing/Route';
import type { DfoComponent } from '../Component';

type NeptuneArgs = {
	appName: string
}

/**
 * @namespace dfo.controller.neptune
 */
export default class Neptune extends Controller {
	private view: View;
	private modelAppCacheUsers = new JSONModel([]);
	private modelAppCacheData = new JSONModel([]);
	public onInit() {
		this.view = this.getView()!;

		// Common resources expects to find i18n model in the core
		const component = this.getOwnerComponent() as DfoComponent;
		const i18n = component.getModel('i18n') as ResourceModel;
		Core.setModel(i18n, 'i18n');

		// Global models expected by Neptune apps
		window.modelAppCacheData = this.modelAppCacheData;

		// Error dialog expected by Z_LEAVE_REQUEST_BOUVET & Z_TIMEACC_BALANCES_BOUVET
		dfoApp.showOfflineWarning = () => OfflineErrorDialog.open(this.view);

		// Preload sap/ui/util/Storage because Neptune expects all the cache functions to be synchronous
		dfoApp.getSapLocalStorage();

		const router = component.getRouter();
		const loginRoute = router.getRoute('RouteNeptune')!;
		loginRoute.attachPatternMatched(this.onNeptunePatternMatch, this);
	}

	private onNeptunePatternMatch(event: Route$PatternMatchedEvent) {
		const args = event.getParameter('arguments') as NeptuneArgs;
		dfoApp.load(args.appName);
	}
}
