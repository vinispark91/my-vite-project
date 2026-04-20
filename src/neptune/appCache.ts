/**
 * AppCache - Application loading and caching manager for Neptune applications
 */

import type Control from "sap/ui/core/Control";

type LoadOptions = {
    nullifyCordovaEvents?: boolean;
    appWidthLimited?: boolean;
    loadInBackground?: boolean;
    dialogShow?: boolean;
    dialogHeight?: string;
    dialogWidth?: string;
    dialogTitle?: string;
    dialogModal?: boolean;
    dialogHideMinimize?: boolean;
    dialogHideMosaic?: boolean;
    dialogHideMaximize?: boolean;
    dialogHideClose?: boolean;
    dialogStretch?: boolean;
    dialogResizable?: boolean;
    dialogDraggable?: boolean;
    load?: string;
    splitviewId?: string;
    appVariantFn?: (data: unknown) => void;
    parentObject?: Control | string;
    appGUID?: string;
    hashParams?: string;
    startParams?: Record<string, unknown>;
    onDialogClose?: (event: unknown) => void;
    enableDoc?: boolean;
    applid?: string;
    hideHeader?: boolean;
    external?: ((view: unknown) => void) | boolean;
    navTitle?: string;
    navInfo?: string;
    navIconSrc?: string;
    navIconImg?: string;
    activeAppTitle?: string;
    navObjEventHandler?: {
        updateNavigationItemFn: () => void;
    };
    keepCordovaEvents?: boolean;
}

export const appCache = {
    /** Current language code (e.g., "E" for English) */
    CurrentLanguage: "",

    /** Current load options being processed */
    LoadOptions: null as LoadOptions | null,
};

export default appCache;