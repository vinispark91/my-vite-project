import type Dialog from "sap/m/Dialog";
import Fragment from "sap/ui/core/Fragment";
import type View from "sap/ui/core/mvc/View";

class OfflineErrorDialog {
    private dialog: Dialog | undefined;
    private view: View;
    public async open(view: View) {
        if (!this.dialog) {
            this.dialog = await Fragment.load({
                name: 'dfo.fragments.OfflineErrorDialog',
                controller: this
            }) as Dialog;
            this.view = view;
            this.view.addDependent(this.dialog);
        }
        this.dialog.open();
    }

    public async onPressCheckConnectivity() {
        this.view!.setBusy(true);
        this.dialog!.close();
        const { internet } = await dfoApp.checkConnectivity();
        if (!internet) {
            this.dialog!.open();
        }
        this.view!.setBusy(false);
    }
}
export default new OfflineErrorDialog();