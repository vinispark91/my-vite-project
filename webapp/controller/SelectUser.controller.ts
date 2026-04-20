import type CustomListItem from 'sap/m/CustomListItem';
import type Event from 'sap/ui/base/Event';
import Controller from 'sap/ui/core/mvc/Controller';
import { loadStartApp } from '../utils';

/**
 * @namespace dfo.controller.selectUser
 */
export default class SelectUser extends Controller {
	public async onSelectUser(event: Event) {
		console.log('select user event', event);
		const listItem = event.getSource<CustomListItem>();
		const userContext = listItem.getBindingContext('appCacheUsers')!;
		const selectedUsername = userContext.getProperty('UNAME');
		await dfoApp.auth.changeUserSession(selectedUsername);
		await dfoApp.auth.samlLogin();

		// TODO test getting stopped by stop message here
		loadStartApp(this.getView()!);
	}
}
