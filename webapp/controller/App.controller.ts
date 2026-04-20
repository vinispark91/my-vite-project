import Controller from 'sap/ui/core/mvc/Controller';
import JSONModel from 'sap/ui/model/json/JSONModel';

/**
 * @namespace dfo.controller.app
 */
export default class App extends Controller {
	private modelAppCacheUsers = new JSONModel([]);

	onInit() {
		const view = this.getView()!;
		view.setModel(this.modelAppCacheUsers, 'appCacheUsers');

		// Z_DFO_START is using this global variable to get the model
		// TODO change Z_DFO_START to instead get the model using getModel
		// TODO move to move to Neptune page
		window.modelAppCacheUsers = this.modelAppCacheUsers;
	}
}
