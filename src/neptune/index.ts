import appStorage from './appStorage';
import appCache from './appCache';
import modelData from './modelData';
import { _AppCache_GetCache, _AppCache_SetCache } from '../cache';
import { defaultConfig } from '../config/index';
import jsonh from './jsonh';
import type { JSONValue } from './jsonh';

window.AppStorage = appStorage;
window.AppCache = appCache;

window.ModelData = modelData;

window._AppCache_GetCache = _AppCache_GetCache;
window._AppCache_SetCache = _AppCache_SetCache;

window.jsonh = window.JSONH = jsonh;

const neptune = {
	JSON: {
		/**
		 * Stringify an object to JSON, automatically unpacking any JSONH-compressed arrays
		 *
		 * JSONH is a compression format where arrays have a number as the first element
		 * indicating the number of columns, followed by column names, then row data.
		 *
		 * @param obj - The object to stringify
		 * @returns JSON string representation
		 */
		stringify(obj: Record<string, unknown>) {
			// Iterate through object properties and unpack any JSONH arrays
			for (const key of Object.keys(obj)) {
				const value = obj[key];
				if (Array.isArray(value) && typeof value[0] === "number") {
					obj[key] = jsonh.unpack(value as JSONValue[]);
				}
			}
		
			return JSON.stringify(obj);
		}
	},
	Utils: {
		/**
		 * Recursively deserializes JSONH-encoded data
		 * @param data - Data to deserialize
		 * @returns Deserialized data
		 */
		jsonDeserialize<T>(data: T): T {
			if (data === null || typeof data === "boolean") {
				return data;
			}

			if (Array.isArray(data) && jsonh.isJSONH(data)) {
				const unpacked = jsonh.unpack(data);
				return neptune.Utils.jsonDeserialize(unpacked) as T;
			} else {
				for (const key in data) {
					const value = data[key];
					if (Array.isArray(value)) {
						if (jsonh.isJSONH(value)) {
							(data as Record<string, unknown>)[key] = jsonh.unpack(value);
						}
						neptune.Utils.jsonDeserialize(value);
					} else if (typeof value === "object") {
						neptune.Utils.jsonDeserialize(value);
					}
				}
			}

			return data;
		}
	},
	UI5Objects: {
		/**
		 * Loads UI5 Neptune Object extensions that we don't use
		 */
		load(_options: { prefix: string, version: string }) {}
	},
	/**
	 * Check if a value is empty (null, undefined, empty array, or empty plain object)
	 */
	isEmpty(value: unknown) {
		return (
			!value ||
			(Array.isArray(value) && value.length === 0) ||
			(typeof value === "object" && Object.keys(value).length === 0 && value.constructor === Object)
		);
	},
	sapClient: defaultConfig.client
};
window.neptune = neptune;

export default neptune;
