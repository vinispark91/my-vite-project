export type CrossAppNav = {
	NAV_EXPIRED: boolean,
	NAV_TO_APP: string | null,
	NAV_TO_ID: string | null,
	NAV_TO_DATA: unknown,
	NAV_TO_EVENT: null,
	NAV_BACK_APP: string | null,
	NAV_BACK_ID: null,
	NAV_BACK_DATA: unknown,
	NAV_BACK_EVENT: null,
	VALIDEND: null,
	VALIDBEGIN: null,
	START: null,
	END: null,
	ABSENCETYPE: null,
	STATUS: null,
	REQUEST_ID: null,

	init: () => void
}

// Structure for navigation between apps
export const CROSS_APP_NAV: CrossAppNav = {
	NAV_EXPIRED: true,
	NAV_TO_APP: null,
	NAV_TO_ID: null,
	NAV_TO_DATA: {},
	NAV_TO_EVENT: null,
	NAV_BACK_APP: null,
	NAV_BACK_ID: null,
	NAV_BACK_DATA: {},
	NAV_BACK_EVENT: null,
	VALIDEND: null,
	VALIDBEGIN: null,
	START: null,
	END: null,
	ABSENCETYPE: null,
	STATUS: null,
	REQUEST_ID: null,

	init: function() {
		CROSS_APP_NAV.NAV_EXPIRED = false;
		CROSS_APP_NAV.NAV_TO_APP = null;
		CROSS_APP_NAV.NAV_TO_ID = null;
		CROSS_APP_NAV.NAV_TO_DATA = {};
		CROSS_APP_NAV.NAV_TO_EVENT = null;
		CROSS_APP_NAV.NAV_BACK_APP = null;
		CROSS_APP_NAV.NAV_BACK_ID = null;
		CROSS_APP_NAV.NAV_BACK_DATA = {};
		CROSS_APP_NAV.NAV_BACK_EVENT = null;
		CROSS_APP_NAV.VALIDEND = null;
		CROSS_APP_NAV.VALIDBEGIN = null;
		CROSS_APP_NAV.START = null;
		CROSS_APP_NAV.END = null;
		CROSS_APP_NAV.ABSENCETYPE = null;
		CROSS_APP_NAV.STATUS = null;
		CROSS_APP_NAV.REQUEST_ID = null;
	}
};
