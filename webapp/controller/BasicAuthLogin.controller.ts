import type Input from 'sap/m/Input';
import MessageToast from 'sap/m/MessageToast';
import Controller from 'sap/ui/core/mvc/Controller';
import type Router from 'sap/ui/core/routing/Router';
import JSONModel from 'sap/ui/model/json/JSONModel';
import type { DfoComponent } from '../Component';

enum LoginStatus {
	loginFailed = 'Logon',
	expiredPassword = 'Password'
}

/**
 * @namespace dfo.controller.basicauthlogin
 */
export default class BasicAuthLogin extends Controller {
	private component: DfoComponent;
	private router: Router;
	private model = new JSONModel();
	private inputUsername: Input;
	private inputPassword: Input;

	public onInit() {
		this.component = this.getOwnerComponent() as DfoComponent;
		this.router = this.component.getRouter();

		const view = this.getView()!;
		view.setModel(this.model);
		this.model.setData({
			username: '',
			password: ''
		});

		this.inputUsername = this.byId('inputUsername') as Input;
		this.inputPassword = this.byId('inputPassword') as Input;
	}

	public async onLogonPress() {
		const username = this.model.getProperty('/username') as string;
		if (username === '') {
			// TODO show error
			//AppCache_statusItem.setInfo(AppCacheText.enterUsername);
			this.inputUsername.focus();
			return;
		}

		const password = this.model.getProperty('/password') as string;
		if (password === '') {
			// TODO show error
			//AppCache_statusItem.setInfo(AppCacheText.enterPassword);
			this.inputPassword.focus();
			return;
		}

		const authorization = dfoApp.getAuthorization(username, password);

		try {
			await dfoApp.basicLogin(authorization, username, password);
		} catch (error) {
			// TODO handle http errors
			MessageToast.show(error.message);
			this.model.setProperty('/password', '');
			this.inputPassword.focus();
			return;
		}
		console.log("test");
		if (status === LoginStatus.loginFailed) {
			//const loginMessage = loginResponse.jqXHR.getResponseHeader('saploginmessage');
			// TODO check if user is locked
			// TODO check if user invalid
			// TODO check if tooManyFailedLoginAttempts
			// TODO check if usernameOrPasswordInvalid
			this.model.setProperty('/password', '');
			this.inputPassword.focus();
			return;
		}

		if (status === LoginStatus.expiredPassword) {
			this.router.navTo('RouteBasicAuthChangePassword', {
				username
			});
			this.model.setProperty('/password', '');
			return;
		}

		/*if (message) {
			MessageToast.show(message);
			return;
		}*/

		this.router.navTo('RouteNewPasscode', {
			code: authorization,
			codeVerifier: 'NA'
		});
		this.model.setProperty('/password', '');
	}
}
