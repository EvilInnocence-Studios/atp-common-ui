import { IMethods } from "@core/lib/types";
import { getResults } from "@core/lib/util";
import { bannerServices } from "./banner/services";
import { contentServices } from "./content/services";
import { linkServices } from "./link/services";
import { mediaServices } from "./media/services";
import { scheduledTaskServices } from "./scheduledTask/services";
import { settingServices } from "./setting/services";
import { synonymServices } from "./synonym/services";
import { tagGroupServices } from "./tag/services";

const serializeErrorData = (data: any): Record<string, any> => {
    if (data === null || data === undefined) {
        return {};
    }
    if (typeof data !== "object") {
        return { rawValue: String(data) };
    }

    const result: Record<string, any> = {};

    if (data instanceof Error) {
        result.errorName = data.name;
        result.errorMessage = data.message;
        if (data.stack) {
            result.stack = data.stack;
        }
    }

    if ("status" in data && data.status !== undefined) {
        result.httpStatus = data.status;
    }
    if (data.response) {
        result.httpStatus = result.httpStatus ?? data.response.status;
        if (data.response.body !== undefined) {
            result.responseBody = data.response.body;
        } else if (data.response.text) {
            result.responseText = data.response.text;
        }
    }

    for (const key of Object.keys(data)) {
        if (key === "response" || key === "req" || key === "xhr") {
            continue;
        }
        const val = data[key];
        if (val instanceof Error) {
            result[key] = serializeErrorData(val);
        } else if (typeof val !== "function") {
            result[key] = val;
        }
    }

    return result;
};

export const commonServices = (methods:IMethods) => ({
    ...tagGroupServices(methods),
    ...synonymServices(methods),
    ...bannerServices(methods),
    ...settingServices(methods),
    ...linkServices(methods),
    ...contentServices(methods),
    ...mediaServices(methods),
    ...scheduledTaskServices(methods),
    cache: {
        clear: (cacheType:string) => methods.post(`cache/${cacheType}`),
    },
    errorReport: (message:string, data:any) => methods.post("errorReport", {...serializeErrorData(data), message}).then(getResults),
});