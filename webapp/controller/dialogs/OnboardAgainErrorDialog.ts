import type Dialog from "sap/m/Dialog";
import type Event from "sap/ui/base/Event";
import Fragment from "sap/ui/core/Fragment";
import type View from "sap/ui/core/mvc/View";
import JSONModel from "sap/ui/model/json/JSONModel";
import { IdpData } from "../../../src/config";
import Button from "sap/m/Button";
import UIComponent from "sap/ui/core/UIComponent";
import Component from "../../Component";
import Router from "sap/ui/core/routing/Router";
import { OnboardArguments } from "../Onboard.controller";

type ErrorDialogData = {
    title: string,
    text: string,
    /*subtext: string,
    buttonText: string,
    buttonIcon: string*/
}

class OnboardAgainErrorDialog {
    private view: View;
    private router: Router;
    private dialog: Dialog | undefined;
    private model = new JSONModel({
        title: '',
        text: '',
        //subtext: ''
    } as ErrorDialogData);
    public async open(view: View, title: string, text: string/*, subtext?: string*/) {
        if (!this.dialog) {
            this.dialog = await Fragment.load({
                name: 'dfo.fragments.OnboardAgainErrorDialog',
                controller: this
            }) as Dialog;
            this.dialog.setModel(this.model, 'errorDialog');

            this.view = view;
            this.view.addDependent(this.dialog);
            
            const component = this.view.getController().getOwnerComponent() as UIComponent & Component;
            this.router = component.getRouter();
        }

        this.model.setData({
            title,
            text,
            //subtext
        } as ErrorDialogData);
        this.dialog.open();
    }

    public formatter = {
        getText: (key?: string) => {
            const component = this.view.getController().getOwnerComponent() as UIComponent & Component;
            return component.getTranslatedText(key);
        }
    };

    public onIdpSelected(event: Event) {
        const button = event.getSource<Button>();
        const selectedIdp = button.getBindingContext('idps')!.getObject() as IdpData;
        this.router.navTo('RouteOnboard', {
            query: {
                idp: selectedIdp.idp
            } as OnboardArguments
        });
        this.dialog?.close();
    }
}
export default new OnboardAgainErrorDialog();