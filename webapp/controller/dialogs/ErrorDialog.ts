import type Dialog from "sap/m/Dialog";
import type Event from "sap/ui/base/Event";
import Fragment from "sap/ui/core/Fragment";
import type View from "sap/ui/core/mvc/View";
import JSONModel from "sap/ui/model/json/JSONModel";

type ErrorDialogModelData = {
    title: string,
    text: string,
    subtext?: string,
    buttonText?: string,
    buttonIcon?: string
}

type ErrorDialogOptions = ErrorDialogModelData & {
    buttonEvent?: (event: Event) => void
}

class ErrorDialog {
    private dialog: Dialog | undefined;
    private model = new JSONModel({
        title: '',
        text: '',
        subtext: '',
        buttonText: '',
        buttonIcon: ''
    } as ErrorDialogModelData);
    private buttonEvent: ((event: Event) => void) | undefined;
    public async open(view: View, { title, text, subtext, buttonText = 'OK', buttonIcon, buttonEvent }: ErrorDialogOptions) {
        if (!this.dialog) {
            this.dialog = await Fragment.load({
                name: 'dfo.fragments.ErrorDialog',
				controller: this
            }) as Dialog;
            this.dialog.setModel(this.model, 'errorDialog');
            view.addDependent(this.dialog);
        }

        this.model.setData({
            title,
            text,
            subtext,
            buttonText,
            buttonIcon
        } as ErrorDialogModelData);
        this.buttonEvent = buttonEvent;
        this.dialog.open();
    }

    public onButtonPress(event: Event) {
        this.buttonEvent?.(event);
        this.dialog?.close();
    }
}
export default new ErrorDialog();