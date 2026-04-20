import type Button from 'sap/m/Button';
import type Event from 'sap/ui/base/Event';
import Controller from 'sap/ui/core/mvc/Controller';
import type View from 'sap/ui/core/mvc/View';
import type { Route$PatternMatchedEvent } from 'sap/ui/core/routing/Route';
import JSONModel from 'sap/ui/model/json/JSONModel';
import type Router from 'sap/ui/core/routing/Router';
import ForgotPinDialog from './dialogs/ForgotPinDialog';
import type { AuthorizationCode } from '@auth';
import { handleBiometricError, handleLoginError, loadStartApp } from '../utils';
import { DfoComponent } from '../Component';

type NewPincodeArgs = AuthorizationCode & {
	'?query'?: {
		error: string
	}
}

enum Action {
	Login = 'login',
	CreateNewPin = 'createNewPin',
	ConfirmNewPin = 'confirmNewPin'
}

/**
 * @namespace dfo.controller.passcode
 */
export default class Passcode extends Controller {
	private pincodeLength = 4;
	private inputFieldModel = new JSONModel(Array.from(Array(this.pincodeLength).keys()));
	private model = new JSONModel();
	private view: View;
	private router: Router;
	private component: DfoComponent

	public onInit() {
		this.view = this.getView()!;
		this.view
			.setModel(this.model)
			.setModel(this.inputFieldModel, 'inputField')
			.setBusyIndicatorDelay(0);

		this.component = this.getOwnerComponent() as DfoComponent;
		this.router = this.component.getRouter();

		// Routes
		const loginRoute = this.router.getRoute('RoutePasscode')!;
		loginRoute.attachPatternMatched(this.onLoginPatternMatch, this);

		const newPasscodeRoute = this.router.getRoute('RouteNewPasscode')!;
		newPasscodeRoute.attachPatternMatched(this.onNewPasscodePatternMatch, this);

		const confirmNewPasscodeRoute = this.router.getRoute('RouteConfirmNewPasscode')!;
		confirmNewPasscodeRoute.attachPatternMatched(this.onConfirmNewPasscodePatternMatch, this);
	}

	public formatter = {
		getTitle: (type?: string) => {
			let key: string | undefined;
			switch (type) {
				case Action.Login:
					key = 'pincode_heading';
					break;
				case Action.CreateNewPin:
					key = 'login_pin_choose_heading';
					break;
				case Action.ConfirmNewPin:
					key = 'login_pin_confirm_heading';
					break;
			}
			const component = this.getOwnerComponent() as DfoComponent;
			return component.getTranslatedText(key);
		},
		isActionLogin: (type?: string) => {
			return type === Action.Login;
		},
		getMaskedPin: (pincode?: string, index?: number) => {
			return (typeof pincode === 'string' && typeof index === 'number' && pincode.length > index) ? '*' : '';
		},
		getErrorText: (key?: string) => {
			const component = this.getOwnerComponent() as DfoComponent;
			return component.getTranslatedText(key);
		}
	};

	// Press events
	public async onForgotPinPress() {
		ForgotPinDialog.open(this.view);
	}

	public onClearPinPress() {
		const pincode = this.model.getProperty('/pincode') as string;
		this.model.setProperty('/pincode', pincode.slice(0, -1));
	}

	public async onNumberKeyPress(event: Event) {
		let pincode = this.model.getProperty('/pincode') as string;
		const button = event.getSource<Button>();
		pincode += button.getText();
		this.model.setProperty('/pincode', pincode);

		if (pincode.length >= this.pincodeLength) {
			this.view.setBusy(true);
			try {
				await this.complete(pincode.slice(0, this.pincodeLength));
			} catch (error) {
				// TODO show error
			}
			this.view.setBusy(false);
		}
	}

	private async complete(pincode: string) {
		const type = this.model.getProperty('/type') as string | undefined;
		switch (type) {
			case Action.CreateNewPin:
				this.model.setProperty('/newPincode', pincode);
				// Navigate to confirm the new pincode
				this.router.navTo('RouteConfirmNewPasscode');
				break;
			case Action.ConfirmNewPin:
				await this.confirmNewPincode(pincode);
				break;
			case Action.Login:
			default:
				await this.login(pincode);
				break;
		}
	}

	private async confirmNewPincode(pincode: string) {
		const authorizationCode = this.model.getData() as AuthorizationCode;
		// If pincodes match we continue the onboarding
		const newPincode = this.model.getProperty('/newPincode') as string | undefined;
		if (pincode !== newPincode) {
			// If not we go back to try again
			this.router.navTo('RouteNewPasscode', {
				query: {
					error: 'login_pin_choose_notequal'
				},
				...authorizationCode
			} as NewPincodeArgs);
			return;
		}

		try {
			// Exchange authorization code for tokens & create the initial session
			await dfoApp.auth.createInitialSession(pincode, authorizationCode);
		} catch (error) {
			log.error('error from createInitialSession', error);
			handleLoginError(this.view, error);
			return;
		}

		try {
			// Prompt the user to setup biometric login
			await dfoApp.setBiometric(pincode);
		} catch (error) {
			handleBiometricError(this.view, error);
		}

		try {
			var users = await dfoApp.auth.getMyCompanies();
		} catch (error) {
			log.error('error from getMyCompanies', error);
			handleLoginError(this.view, error);
			return;
		}

		const modelAppCacheUsers = this.view.getModel('appCacheUsers') as JSONModel;
		modelAppCacheUsers.setData(users);

		// If there are more than one user show the user selector
		if (users.length > 1) {
			this.router.navTo('RouteSelectUser');
			return;
		}

		try {
			await dfoApp.auth.samlLogin();
		} catch (error) {
			log.error('error from samlLogin', error);
			handleLoginError(this.view, error);
			return;
		}

		loadStartApp(this.view);
	}

	private async login(pincode: string) {
		try {
			await dfoApp.auth.getSession(pincode);
		} catch(error) {
			log.error('error from getSession', error);
			handleLoginError(this.view, error);
			return;
		}

		try {
			var users = await dfoApp.auth.getMyCompanies();
		} catch (error) {
			log.error('error from getCompanySelection', error);
			handleLoginError(this.view, error);
			return;
		}

		const modelAppCacheUsers = this.view.getModel('appCacheUsers') as JSONModel;
		modelAppCacheUsers.setData(users);

		// If there are more than one user show the user selector
		if (users.length > 1) {
			this.router.navTo('RouteSelectUser');
			return;
		}

		try {
			await dfoApp.auth.samlLogin();
		} catch (error) {
			log.error('error from samlLogin', error);
			handleLoginError(this.view, error);
			return;
		}

		loadStartApp(this.view);
	}

	private async loginBiometric() {
		try {
			var pincode = await dfoApp.performBiometricLogin();
		} catch (error) {
			handleBiometricError(this.view, error);
			return;
		}
		
		if (pincode) {
			this.login(pincode);
		}
	}

	private resetModel() {
		this.model.setData({
			pincode: ''
		});
	}

	// Routes
	private async onLoginPatternMatch() {
		this.resetModel();
		this.model.setProperty('/type', Action.Login);

		this.loginBiometric();
	}

	private async onNewPasscodePatternMatch(event: Route$PatternMatchedEvent) {
		this.model.setProperty('/type', Action.CreateNewPin);
		this.model.setProperty('/pincode', '');

		const args = event.getParameter('arguments') as NewPincodeArgs;
		this.model.setProperty('/code', args.code);
		this.model.setProperty('/codeVerifier', args.codeVerifier);

		const queryParams = args['?query'];
		this.model.setProperty('/error', queryParams?.error);
	}

	private async onConfirmNewPasscodePatternMatch() {
		this.model.setProperty('/type', Action.ConfirmNewPin);
		this.model.setProperty('/pincode', '');
		this.model.setProperty('/error', '');
	}
}
