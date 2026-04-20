sap.m.Button.extend('bouvet.m.WeekBarNavBtn', {
	metadata: {
		properties: {
			alt: 'string',
		},
	},
	renderer: function(oRm, oControl) {
		oRm.write('<button ');
		const alternativeText = oControl.getAlt();
		if (alternativeText) {
			oRm.write(`aria-label="${alternativeText}"`);
		}
		oRm.writeControlData(oControl);
		oRm.addClass('z_atom_weekbar_nav_btn');
		oRm.writeClasses();
		oRm.write('><div ');
		const iconInfo = sap.ui.core.IconPool.getIconInfo(oControl.getIcon());
		if (iconInfo) {
			oRm.write(`data-icon=${iconInfo.content}`);
		}
		oRm.addClass('z_atom_weekbar_nav_btn-inner');
		oRm.addClass('ripple');
		oRm.writeClasses();
		oRm.write('></div></button>');
	},
});

sap.ui.core.Control.extend('bouvet.m.WeekBarDay', {
	metadata: {
		properties: {
			date: 'string',
			status: 'string',
			nonWorkingDay: { type: 'boolean', defaultValue: false },
			selected: { type: 'boolean', defaultValue: false },
		},
		events: {
			daySelected: {
				parameters: {
					date: { type: 'string' },
				},
			},
		},
	},
	setSelected: function(bSelected) {
		this.setProperty('selected', bSelected);
		this.toggleStyleClass('selected', bSelected);
		if (bSelected) {
			this.fireDaySelected({ date: this.getDate() });
		}
	},
	onAfterRendering: function(oEvent) {
		// need to have this logic in order for the selected state to be set correctly under first initialization.
		this.setSelected(this.getParent().getSelectedDate() === this.getDate());
	},

	renderer: function(oRm, oControl) {
		const date = b.date.getJsDateObjFromSapFormat(oControl.getDate());
		const dayFormatter = b.date.getFormatter('EEE');
		const status = oControl.getStatus();
		oRm.write('<button');
		oRm.writeControlData(oControl);
		oRm.addClass('z_atom_weekbarday');
		if (status) {
			oRm.addClass(status);
		}
		if (oControl.getNonWorkingDay()) {
			oRm.addClass('non_working_day');
		}
		oRm.addClass('ripple');
		oRm.writeClasses();

		// add day of week, e.g man
		oRm.write('><div');
		oRm.addClass('day');
		oRm.addClass('z_uu_text-medium');
		oRm.writeClasses();
		oRm.write('>' + b.format.date(oControl.getDate(), 'ddd') + '</div>');

		// add date, e.g 25
		oRm.write('<div');
		oRm.addClass('date');
		oRm.addClass('z_uu_text-medium');
		oRm.writeClasses();
		oRm.write('>' + date.getDate() + '</div>');

		// add status for day
		oRm.write('<div');
		oRm.addClass('status');
		oRm.writeClasses();
		oRm.write('></div>');
		oRm.write('</button>');
	},
	onclick: function(oEvent) {
		// add 200ms timeout in order for ripple effect to finish first.
		setTimeout(() => {
			this.getParent().setSelectedDate(this.getDate());
		}, 200);
	},
});

sap.m.Bar.extend('bouvet.m.WeekBar', {
	metadata: {
		properties: {
			selectedDate: 'string',
		},
		aggregations: {
			_navLeftBtn: {
				type: 'bouvet.m.WeekBarNavBtn',
				multiple: false,
				visibility: 'hidden',
			},
			_navRightBtn: {
				type: 'bouvet.m.WeekBarNavBtn',
				multiple: false,
				visibility: 'hidden',
			},
			iconTabBar: { type: 'sap.m.IconTabBar', multiple: false },
			weekdays: {
				type: 'bouvet.m.WeekBarDay',
				multiple: true,
				singularName: 'weekday',
			},
		},
		events: {
			weekChanged: {
				parameters: {
					startOfWeek: { type: 'string' },
				},
			},
			daySelected: {},
		},
	},
	init: function() {
		this.setAggregation(
			'_navLeftBtn',
			new bouvet.m.WeekBarNavBtn({
				icon: 'sap-icon://bouvet-icons/angle-left',
				press: this._onBtnPrevPress.bind(this),
				alt: 'forrige uke',
			})
		);
		this.setAggregation(
			'_navRightBtn',
			new bouvet.m.WeekBarNavBtn({
				icon: 'sap-icon://bouvet-icons/angle-right',
				press: this._onBtnNextPress.bind(this),
				alt: 'neste uke',
			})
		);
	},
	_onBtnNextPress: function(oEvent) {
		// call in 200ms timeout in order for ripple effect to finish
		setTimeout(() => {
			const weekdays = this.getWeekdays();
			const startOfCurrentWeekDate = b.date.getJsDateObjFromSapFormat(
				weekdays[0].getDate()
			);
			const startOfNextWeekDate = b.date.addDays(startOfCurrentWeekDate, 7);
			const startOfNextWeekSapPattern
                = b.date.getSapFormatFromJsDateObj(startOfNextWeekDate);
			this.fireWeekChanged({ startOfWeek: startOfNextWeekSapPattern });
			this.setSelectedDate(startOfNextWeekSapPattern);
		}, 200);
	},
	_onBtnPrevPress: function(oEvent) {
		// call in 200ms timeout in order for ripple effect to finish
		setTimeout(() => {
			const weekdays = this.getWeekdays();
			const startOfCurrentWeekDate = b.date.getJsDateObjFromSapFormat(
				weekdays[0].getDate()
			);
			const startOfPrevWeekDate = b.date.subDays(startOfCurrentWeekDate, 7);
			this.fireWeekChanged({
				startOfWeek: b.date.getSapFormatFromJsDateObj(startOfPrevWeekDate),
			});
			this.setSelectedDate(
				b.date.getSapFormatFromJsDateObj(
					b.date.subDays(startOfCurrentWeekDate, 1)
				)
			);
		}, 200);
	},
	setSelectedDate: function(sDate) {
		this.setProperty('selectedDate', sDate);
		const weekdays = this.getWeekdays();
		weekdays.forEach((weekday) => {
			weekday.setSelected(weekday.getDate() === sDate);
		});
		this.fireDaySelected();
	},
	setSelectedDateToNext: function() {
		const weekdays = this.getWeekdays();
		const selectedDayIndex = weekdays.findIndex((weekday) =>
			weekday.getSelected()
		);
		const nextDay = weekdays[selectedDayIndex + 1];
		if (nextDay) {
			this.setSelectedDate(nextDay.getDate());
		} else {
			this.getAggregation('_navRightBtn').firePress();
		}
	},
	setSelectedDateToPrev: function() {
		const weekdays = this.getWeekdays();
		const selectedDayIndex = weekdays.findIndex((weekday) =>
			weekday.getSelected()
		);
		const prevDay = weekdays[selectedDayIndex - 1];
		if (prevDay) {
			this.setSelectedDate(prevDay.getDate());
		} else {
			this.getAggregation('_navLeftBtn').firePress();
		}
	},
	renderer: function(oRm, oControl) {
		oRm.write('<div');
		oRm.writeControlData(oControl);
		oRm.addClass('z_atom_weekbar');
		oRm.writeClasses();
		oRm.write('>');
		const iconTabBar = oControl.getIconTabBar();
		oRm.renderControl(iconTabBar);
		oRm.write('<div ');
		oRm.addClass('z_atom_weekbar-weekbar');
		oRm.writeClasses();
		oRm.write('>');
		oRm.renderControl(oControl.getAggregation('_navLeftBtn'));
		oControl.getAggregation('weekdays').forEach((control) => {
			oRm.renderControl(control);
		});
		oRm.renderControl(oControl.getAggregation('_navRightBtn'));
		oRm.write('</div>');
		oRm.write('</div>');
	},
});
