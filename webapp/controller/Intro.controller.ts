import Controller from 'sap/ui/core/mvc/Controller';
import JSONModel from 'sap/ui/model/json/JSONModel';
import type Page from 'sap/m/Page';
import UIComponent from 'sap/ui/core/UIComponent';
import History from 'sap/ui/core/routing/History';
import type Router from 'sap/ui/core/routing/Router';
import type { DfoComponent } from '../Component';

/**
 * @namespace dfo.controller.intro
 */
export default class Intro extends Controller {
	private router: Router;
	private numSlides = 4;
	private model = new JSONModel({
		currentIndex: 0
	});

	public onInit() {
		const view = this.getView()!;
		view.setModel(this.model, 'appIntro');

		this.router = UIComponent.getRouterFor(this);
		const route = this.router.getRoute('RouteIntro')!;
		route.attachPatternMatched(this.onIntroPatternMatch, this);

		const page = this.byId('pageAppIntro') as Page;
		page.attachBrowserEvent('swiperight', () => this.onPrevious());
		page.attachBrowserEvent('swipeleft', () => this.onNext());
	}

	public formatter = {
		toString: (value?: number) => String(value),
		getTitle: (currentIndex?: number) => this.getText('app_intro_heading_', currentIndex),
		getText: (currentIndex?: number) => this.getText('app_intro_text_', currentIndex),
		getNextButtonText: (currentIndex?: number) => {
			const key = this.isLastSlide(currentIndex) ? 'app_intro_get_started' : 'app_intro_next';
			const component = this.getOwnerComponent() as DfoComponent;
			return component.getTranslatedText(key);
		}
	};

	private getText(prefix: string, index = 0) {
		const component = this.getOwnerComponent() as DfoComponent;
		return component.getTranslatedText(`${prefix}${index}`);
	}

	public onNext() {
		let currentIndex = this.model.getProperty('/currentIndex') as number;
		currentIndex++;

		const isLastSlide = this.isLastSlide(currentIndex);
		if (isLastSlide) {
			console.log('At last slide.');
			this.exit();
			return;
		}

		this.model.setProperty('/currentIndex', currentIndex);
	}

	public onPrevious() {
		let currentIndex = this.model.getProperty('/currentIndex') as number;
		currentIndex--;

		if (currentIndex < 0) {
			console.log('Already at first slide.');
			return;
		}
		this.model.setProperty('/currentIndex', currentIndex);
	}

	// eslint-disable-next-line class-methods-use-this
	private setHasViewedAppIntro() {
		log.info('AppCache.setHasViewedAppIntro');
		localStorage.setItem('hasViewedAppIntro', 'true');
		localStorage.setItem('hasViewedAppIntroVersion', z_cats_config.appVersion);
	}

	private isLastSlide(index = 0) {
		return index >= this.numSlides;
	}

	private exit() {
		this.setHasViewedAppIntro();

		const history = History.getInstance();
		const previousHash = history.getPreviousHash();
		// If opened by Z_DFO_HELP go back when exiting
		if (previousHash) {
			window.history.go(-1); // TODO check if this works
			return;
		}

		this.router.navTo('RouteOnboard');
	}

	private onIntroPatternMatch() {
		this.model.setProperty('/currentIndex', 0);
	}
}
