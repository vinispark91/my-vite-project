import type Dialog from "sap/m/Dialog";
import Fragment from "sap/ui/core/Fragment";
import type View from "sap/ui/core/mvc/View";
import UIComponent from "sap/ui/core/UIComponent";
import type Component from "../../Component";
import type Router from "sap/ui/core/routing/Router";
import type Event from "sap/ui/base/Event";
import type Button from "sap/m/Button";
import type { OnboardArguments } from "../Onboard.controller";
import type { IdpData } from "../../../src/config";

class ForgotPinDialog {
    private view: View;
    private dialog: Dialog | undefined;
    private router: Router;
    private component: UIComponent & Component;
    public async open(view: View) {
        if (!this.dialog) {
            this.dialog = await Fragment.load({
                name: 'dfo.fragments.ForgotPinDialog',
                controller: this
            }) as Dialog;

            this.view = view;
            this.view.addDependent(this.dialog);

            this.component = this.view.getController().getOwnerComponent() as UIComponent & Component;
            this.router = this.component.getRouter();
        }

        this.dialog.open();
    }

    public formatter = {
        getText: (key?: string) => {
            const component = this.view.getController().getOwnerComponent() as UIComponent & Component;
            return component.getTranslatedText(key);
        }
    };

    public async onIdpSelected(event: Event) {
        dfoApp.removeAllCache();

        const button = event.getSource<Button>();
        const selectedIdp = button.getBindingContext('idps')!.getObject() as IdpData;
        this.router.navTo('RouteOnboard', {
            query: {
                idp: selectedIdp.idp
            } as OnboardArguments
        });
    }

    public onCloseForgotPin() {
        this.dialog?.close();
    }
}
export default new ForgotPinDialog();