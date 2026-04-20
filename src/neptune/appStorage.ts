import type JSONModel from "sap/ui/model/json/JSONModel";
import jsonh from "./jsonh"
import type { JSONValue } from "./jsonh";

interface CacheConfig {
    id: string;
    model?: JSONModel,
    type?: "DB" | "IDB" | "LS";
    online?: (defaultValue: unknown) => void;
    event?: (data: unknown) => void;
    jsonh?: boolean;
    encryption?: boolean;
    successFn?: (data?: unknown) => void;
    errorFn?: (error?: unknown) => void;
    scope?: string;
    isArray?: boolean;
    data?: unknown;
}

export const AppStorage = {
    getCache(
        configOrId: CacheConfig | string,
        model?: CacheConfig["model"],
        type?: CacheConfig["type"],
        online?: CacheConfig["online"],
        event?: CacheConfig["event"],
        jsonh?: boolean,
        encryption?: boolean,
        successFn?: CacheConfig["successFn"],
        errorFn?: CacheConfig["errorFn"],
        scope?: string,
        isArray?: boolean
    ) {
        const config: CacheConfig =
            typeof configOrId !== "object"
                ? {
                      id: configOrId,
                      model,
                      type,
                      online,
                      event,
                      jsonh,
                      encryption,
                      successFn,
                      errorFn,
                      scope,
                      isArray,
                  }
                : configOrId;
        this._AppCache_GetCache_LS(config);
    },
    setCache(
        configOrId: CacheConfig | string,
        model?: CacheConfig["model"],
        type?: CacheConfig["type"],
        data?: unknown,
        jsonh?: boolean,
        encryption?: boolean,
        successFn?: CacheConfig["successFn"],
        errorFn?: CacheConfig["errorFn"],
        scope?: string
    ) {
        const config: CacheConfig =
            typeof configOrId !== "object"
                ? {
                      id: configOrId,
                      model,
                      type,
                      data,
                      jsonh,
                      encryption,
                      successFn,
                      errorFn,
                      scope,
                  }
                : configOrId;
        this._AppCache_SetCache_LS(config);
    },
    /**
     * Get data from LocalStorage
     */
    _AppCache_GetCache_LS(config: CacheConfig): void {
        sap.ui.requireSync("jquery.sap.storage");
        const storage = $.sap.storage($.sap.storage.Type.local, config.scope);
        const defaultValue = config.isArray ? [] : {};
        let data = storage.get(config.id);

        // Call online callback if data is empty
        if (typeof config.online === "function" && neptune.isEmpty(data)) {
            config.online(defaultValue);
        }

        if (!data) {
            if (typeof config.successFn === "function") {
                config.successFn(defaultValue);
            }
            if (typeof config.event === "function") {
                config.event(defaultValue);
            }
            return;
        }

        if (typeof data === "string" && data.indexOf("[") !== 0 && data.indexOf("{") !== 0) {
            return;
        }

        // Parse and decompress
        let parsedData = config.jsonh
            ? typeof data === "string"
                ? jsonh.unpack(JSON.parse(data) as JSONValue[])
                : data
            : typeof data === "string"
              ? JSON.parse(data)
              : data;

        if (jsonh.isJSONH(parsedData)) {
            parsedData = jsonh.unpack(parsedData);
        }

        // Set data to model if provided
        if (config.model) {
            try {
                config.model.setData(parsedData);
            } catch (error) {
                console.error("AppStorage._AppCache_GetCache_LS: Could not set data to model: " + config.id);
                config.model.setData(defaultValue);
            }
        }

        if (typeof config.successFn === "function") {
            config.successFn(parsedData);
        }
        if (typeof config.event === "function") {
            config.event(parsedData);
        }
    },

    /**
     * Set data to LocalStorage
     */
    _AppCache_SetCache_LS(config: CacheConfig): void {
        sap.ui.requireSync("jquery.sap.storage");
        try {
            const storage = $.sap.storage($.sap.storage.Type.local, config.scope);
            let dataStr: string;

            if (config.data) {
                dataStr = JSON.stringify(config.data);
            } else if (config.model) {
                dataStr = config.jsonh ? JSON.stringify(jsonh.pack(config.model.getData())) : config.model.getJSON();
            } else {
                dataStr = "{}";
            }

            storage.remove(config.id);
            storage.put(config.id, dataStr);

            if (typeof config.successFn === "function") {
                config.successFn();
            }
        } catch (error) {
            console.error(error);
            if (typeof config.errorFn === "function") {
                config.errorFn(error);
            }
        }
    }
};

export default AppStorage;