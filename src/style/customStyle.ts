import * as log from '../log';
import jss from './jss';
import { getStoredConfig } from '../config/index';

// TODO Ravi will replace with css variable?
export async function updateUUTextScaling() {
	const config = await getStoredConfig();
	log.debug('index.html:updateUUTextScaling');
	// Check if property exists
	if (!config.uuTextScaling) {
		return;
	}
	if (config.uuTextScaling === 'TEXT_SCALING_LARGE') {
		log.debug('index.html:z_cats_config.uuTextScaling = TEXT_SCALING_LARGE. Modifying css classes');
		// Dynamically change the style of empty classes which are assigned to all
		// Elements which may be scaled

		try {
			// Delete all styles first
			jss.remove();

			// z_uu_text-large goes from 18px to 22px (1.125rem to 1.375rem)
			jss.set('.z_uu_text-large', {
				'font-size': '1.375rem !important'
			});
			// z_uu_text-medium goes from 14px to 18px (0.875rem to 1.125rem)
			jss.set('.z_uu_text-medium', {
				'font-size': '1.125rem !important'
			});

			// Special handling in case other styles have important flag
			// Need to combine together with other css classes
			jss.set('.z_uu_text-large.sapMText', {
				'font-size': '1.375rem !important'
			});
			// z_uu_text-large goes from 14px to 18px (0.875rem to 1.125rem)
			jss.set('.z_uu_text-medium.sapMText', {
				'font-size': '1.125rem !important'
			});

			// Special handling for popups
			jss.set('.z_atom_popup.z_uu_text-large > .sapMDialogTitle .sapMLabel', {
				'font-size': '1.375rem !important',
				'line-height': '1.375rem !important',
				'height': '1.5rem !important'
			});
			jss.set('.z_atom_popup.z_uu_text-medium > .sapMDialogTitle .sapMLabel', {
				'font-size': '1.125rem !important',
				'line-height': '1.125rem !important',
				'height': '1.4rem !important'
			});
			jss.set('.z_atom_popup.z_uu_text-large > .sapMDialogTitle', {
				'height': '1.5rem !important'
			});


			// Special handling for list headers
			jss.set('.z_atom_list.z_uu_text-large > .sapMListHdr', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_list.z_uu_text-medium > .sapMListHdr', {
				'font-size': '1.125rem !important'
			});

			// Special handling for buttons
			jss.set('.z_atom_list_item_footer-button.z_uu_text-large > span > .sapMBtnContent:first-child', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_list_item_footer-button.z_uu_text-medium > span > .sapMBtnContent:first-child', {
				'font-size': '1.125rem !important'
			});
			jss.set('.sapMBtn.z_uu_text-large > .sapMBtnInner > .sapMBtnContent', {
				'font-size': '1.375rem !important'
			});
			jss.set('.sapMBtn.z_uu_text-medium > .sapMBtnInner > .sapMBtnContent', {
				'font-size': '1.125rem !important'
			});

			// Special handling for text areas
			jss.set('.z_atom_text_area.z_uu_text-large .sapMTextAreaInner', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_text_area.z_uu_text-medium .sapMTextAreaInner', {
				'font-size': '1.125rem !important'
			});

			// Special handling for textarea placeholder (these will always be medium size)
			jss.set('textarea::-webkit-input-placeholder', {
				'font-size': '1.125rem !important'
			});

			// Special handling for loading spinner ui5
			jss.set('.z_atom_busy_dialog.z_uu_text-large > .sapMLabel', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_busy_dialog.z_uu_text-medium > .sapMLabel', {
				'font-size': '1.125rem !important'
			});

			jss.set('.z_atom_busy_dialog.z_uu_text-large > .sapMBusyDialogFooter > .sapMBtn > .sapMBtnInner > .sapMBtnContent', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_busy_dialog.z_uu_text-medium > .sapMBusyDialogFooter > .sapMBtn > .sapMBtnInner > .sapMBtnContent', {
				'font-size': '1.125rem !important'
			});

			// Special handling for timepicker ui5
			jss.set('.timepicker_input.z_uu_text-large > input', {
				'font-size': '1.375rem !important'
			});
			jss.set('.timepicker_input.z_uu_text-medium > input', {
				'font-size': '1.125rem !important'
			});

			// Special handling for input search
			jss.set('.z_atom_search_field.z_uu_text-large > .sapMSFF > .sapMSFI ', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_search_field.z_uu_text-medium > .sapMSFF > .sapMSFI', {
				'font-size': '1.125rem !important'
			});

			// Special handling for headers of collapsible sections
			jss.set('.z_atom_panel_collapsible.z_uu_text-large > .sapMPanelWrappingDiv > .sapMPanelHdr', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_panel_collapsible.z_uu_text-medium > .sapMPanelWrappingDiv > .sapMPanelHdr', {
				'font-size': '1.125rem !important'
			});

			// Special handling for loading spinner text in collapsible sections
			jss.set('.z_atom_panel_collapsible_loading_spinner.z_uu_text-large > .sapMBsyIndLabel', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_panel_collapsible_loading_spinner.z_uu_text-medium > .sapMBsyIndLabel', {
				'font-size': '1.125rem !important'
			});

			// Special handling for numeric timepicker
			jss.set('.z_atom_list-item-input.z_uu_text-large .sapMInputBaseInner', {
				'font-size': '1.375rem !important'
			});
			jss.set('.z_atom_list-item-input.z_uu_text-medium .sapMInputBaseInner', {
				'font-size': '1.125rem !important'
			});
		} catch (ex) {
			log.warn(ex);
		}
		return;
	}

	if (config.uuTextScaling === 'TEXT_SCALING_NORMAL') {
		log.debug('z_cats_config.uuTextScaling = TEXT_SCALING_NORMAL. Removing styles');
		try {
			// Delete all styles
			jss.remove();
		} catch (ex) {
			log.warn(ex);
		}
		return;
	}

	log.warn('z_cats_config.uuTextScaling unknown value ', config.uuTextScaling);
}

function addMaterialDesignRippleToElement(event: JQuery.TriggeredEvent<Document, undefined, HTMLElement, HTMLElement>, overrideBackground?: string) {
	const element = event.currentTarget;
	const btnOffset = $(element).offset();
	if (!event.pageX || !event.pageY || !btnOffset) {
		return;
	}

	const xPos = event.pageX - btnOffset.left;
	const yPos = event.pageY - btnOffset.top;

	const $div = $('<div/>');
	$div.addClass('ripple-effect');

	let rippleBackground = undefined;
	if (typeof overrideBackground !== 'undefined') {
		rippleBackground = overrideBackground;
	} else if (typeof $(element).data('ripple-color') !== 'undefined') {
		rippleBackground = $(element).data('ripple-color');
	}

	// 50/2 is in order to center align the ripple circle on start (radius of circle is 50)
	$div
		.css({
			top: yPos - (50 / 2),
			left: xPos - (50 / 2),
			background: rippleBackground
		})
		.appendTo($(element));

	setTimeout(() => {
		$div.remove();
	}, 2000);
}

export function addRippleOnTap() {
	const $document = $(document);
	$document
		.on('tap', '.ripple', (event) => {
			addMaterialDesignRippleToElement(event);
		})
		.on('tap', '.ripple-inverse', (event) => {
			addMaterialDesignRippleToElement(event, '#FFFFFF');
		});
}
