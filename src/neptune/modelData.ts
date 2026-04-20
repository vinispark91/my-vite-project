import type Control from "sap/ui/core/Control";
import type JSONModel from "sap/ui/model/json/JSONModel";

function getModel(control: Control) {
	const globalModels = window as unknown as Record<string, JSONModel>;
	return globalModels[`model${control.getId()}`];
}

const modelData = {
	Find(control: Control, field: string, value: unknown, mode?: string) {
		const data = getModel(control).getData() as Record<string, unknown>[];
		const results: Record<string, unknown>[] = [];
		if (typeof mode === "undefined") {
			for (let i = data.length; i--;) {
				const row = data[i];
				if (row && row[field] == value) {
					results.push(row);
				}
			}
		}
		if (mode == "Contains") {
			for (let i = data.length; i--;) {
				const row = data[i];
				if (row && (row[field] as string).indexOf(value as string) != -1) {
					results.push(row);
				}
			}
		}
		return results;
	},

	Delete(control: Control, field: string, value: unknown) {
		const model = getModel(control);
		const data = model.getData() as Record<string, unknown>[];
		for (let i = data.length; i--;) {
			const row = data[i];
			if (row && row[field] == value) {
				data.splice(i, 1);
			}
		}
		model.setData(data);
	},

	UpdateField(control: Control, matchField: string, matchValue: unknown, targetField: string, newValue: unknown) {
		const model = getModel(control);
		const data = model.getData() as Record<string, unknown>[];
		for (let idx = data.length; idx--;) {
			const row = data[idx];
			if (row && row[matchField] == matchValue) {
				row[targetField] = newValue;
			}
		}
		model.setData(data);
	},

	Add(control: Control, record: Record<string, unknown>) {
		let data: Record<string, unknown>[];
		const model = getModel(control);
		const modelData = model.getData();
		if (typeof modelData == "undefined") {
			data = [];
		} else if (modelData!.length) {
			data = modelData!;
		} else {
			data = [];
		}
		data.push(record);
		model.setData(data);
	},

	AddArray(control: Control, records: Record<string, unknown>[]) {
		$.each(records, function (_index: number, record: Record<string, unknown>) {
			modelData.Add(control, record);
		});
	},

	Update(control: Control, field: string, value: unknown, record: Record<string, unknown>) {
		const model = getModel(control);
		const data = model.getData() as Record<string, unknown>[];
		let found = false;
		if (typeof data == "undefined") {
			modelData.Add(control, record);
		}
		for (let i = data.length; i--;) {
			const row = data[i];
			if (row && row[field] == value) {
				data[i] = record;
				found = true;
			}
		}
		if (found) {
			model.setData(data);
		} else {
			modelData.Add(control, record);
		}
	},

	UpdateArray(control: Control, field: string, records: Record<string, unknown>[]) {
		$.each(records, function (_index: number, record: Record<string, unknown>) {
			modelData.Update(control, field, record[field], record);
		});
	},

	genID() {
		let timestamp = new Date().getTime();
		const uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
			/[xy]/g,
			function (char: string) {
				const random = (timestamp + Math.random() * 16) % 16 | 0;
				timestamp = Math.floor(timestamp / 16);
				return (char == "x" ? random : (random & 7) | 8).toString(16);
			}
		);
		return uuid;
	},
};

export default modelData;