sap.m.Button.extend('bouvet.m.ChangeClockinCostBtn', {
	metadata: {
		properties: {
			mainText: { type: 'string', defaultValue: '' },
			subText1: { type: 'string', defaultValue: '' },
			subText2: { type: 'string', defaultValue: '' },
			subText3: { type: 'string', defaultValue: '' },
			subText4: { type: 'string', defaultValue: '' },
			time: { type: 'string', defaultValue: '' },
		},
	},
	renderer: function(oRm, oControl) {
		oRm.write('<button title="endre kostnadstilordning"');
		oRm.writeControlData(oControl);
		oRm.addClass('z_atom_change_clockin_cost_btn ripple');
		oRm.writeClasses();
		oRm.write('><div ');
		oRm.addClass('z_atom_change_clockin_cost_btn-time z_uu_text-medium');
		oRm.writeClasses();
		oRm.write(`>${oControl.getTime()}</div>`);
		oRm.write('<div ');
		oRm.addClass('z_atom_change_clockin_cost_btn-cost_assignment');
		oRm.writeClasses();
		oRm.write('>');
		const mainText = oControl.getMainText();
		if (mainText) {
			oRm.write('<div ');
			oRm.addClass('z_uu_text-large');
			oRm.writeClasses();
			oRm.write(`>${mainText}</div>`);
		}
		const subText1 = oControl.getSubText1();
		if (subText1) {
			oRm.write('<div ');
			oRm.addClass('z_uu_text-medium');
			oRm.writeClasses();
			oRm.write(`>${subText1}</div>`);
		}
		const subText2 = oControl.getSubText2();
		if (subText2) {
			oRm.write('<div ');
			oRm.addClass('z_uu_text-medium');
			oRm.writeClasses();
			oRm.write(`>${subText2}</div>`);
		}
		const subText3 = oControl.getSubText3();
		if (subText3) {
			oRm.write('<div ');
			oRm.addClass('z_uu_text-medium');
			oRm.writeClasses();
			oRm.write(`>${subText3}</div>`);
		}
		const subText4 = oControl.getSubText4();
		if (subText4) {
			oRm.write('<div ');
			oRm.addClass('z_uu_text-medium');
			oRm.writeClasses();
			oRm.write(`>${subText4}</div>`);
		}
		oRm.write('</div>');
		oRm.write('</button>');
	},
});
