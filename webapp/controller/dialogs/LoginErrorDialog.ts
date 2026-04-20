import type Dialog from "sap/m/Dialog";
import Fragment from "sap/ui/core/Fragment";
import type View from "sap/ui/core/mvc/View";
import JSONModel from "sap/ui/model/json/JSONModel";

type ErrorDialogData = {
    title: string,
    text: string,
    subtext: string
}

class LoginErrorDialog {
    private dialog: Dialog | undefined;
    private model = new JSONModel({
        title: '',
        text: '',
        subtext: '',
    } as ErrorDialogData);
    public async open(view: View, title: string, text: string, subtext?: string) {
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
            subtext
        } as ErrorDialogData);
        this.dialog.open();
    }

    public onOkButtonPress() {
        this.dialog?.close();
    }

    public onSupportButtonPress() {
        //AppCache.SetLockBackButton(false);
        window.open(z_cats_config.errorHelp, '_system');
    }
}
export default new LoginErrorDialog();