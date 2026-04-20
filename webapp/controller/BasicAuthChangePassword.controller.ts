import Controller from "sap/ui/core/mvc/Controller";
import type Router from "sap/ui/core/routing/Router";
import JSONModel from "sap/ui/model/json/JSONModel";
import type { Route$PatternMatchedEvent } from "sap/ui/core/routing/Route";
import type { DfoComponent } from "../Component";

type QueryParams = {
    '?query': {
        username: string
    }
}

/**
 * @namespace dfo.controller.basicauthchangepassword
 */
export default class BasicAuthLogin extends Controller {
    private component: DfoComponent;
	private router: Router;
	private model = new JSONModel();

	public onInit() {
		this.component = this.getOwnerComponent() as DfoComponent;
		this.router = this.component.getRouter();

		const view = this.getView()!;
		view.setModel(this.model);

        const route = this.router.getRoute('RoutePasscode')!;
        route.attachPatternMatched(this.onRoutePatternMatch, this);
	}

    private resetModel() {
        this.model.setData({
            username: '',
			oldPassword: '',
			newPassword: '',
            repeatNewPassword: '',
            error: ''
		});
    }

    private async onRoutePatternMatch(event: Route$PatternMatchedEvent) {
        this.resetModel();

        const args = event.getParameter('arguments') as QueryParams;
        const queryParams = args['?query'];
        this.model.setProperty('/username', queryParams.username);
    }

	public async onChangePasswordPress() {
        const newPassword = this.model.getProperty('/newPassword') as string;
        const repeatNewPassword = this.model.getProperty('/repeatNewPassword') as string;
        if (newPassword !== repeatNewPassword) {
            this.model.setProperty('/error', this.component.getTranslatedText('appcachetext_newPasswordNoMatch'));
            this.model.setProperty('/newPassword', '');
            this.model.setProperty('/repeatNewPassword', '');
            return;
        }
    
        const oldPassword = this.model.getProperty('/oldPassword') as string;
        const message = await dfoApp.changePassword(oldPassword, newPassword, repeatNewPassword);
        if (typeof message === 'string') {
            this.model.setProperty('/error', message);
            this.model.setProperty('/newPassword', '');
            this.model.setProperty('/repeatNewPassword', '');
            return;
        }

        const username = this.model.getProperty('/username') as string;
        const authorization = dfoApp.getAuthorization(username, newPassword);
        this.router.navTo('RouteNewPasscode', {
			code: authorization,
			codeVerifier: 'N/A'
		});
	}
}