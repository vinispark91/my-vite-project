/**
 * JSONH - JSON Homogeneous Collections Compressor
 *
 * Compresses arrays of objects with similar structures by extracting
 * common keys into a header, reducing redundancy in JSON serialization.
 *
 * Packed format: [keyCount, key1, key2, ..., keyN, value1_1, value1_2, ..., value1_N, value2_1, ...]
 * Where:
 *   - keyCount: number of keys in each object
 *   - key1..keyN: the property names
 *   - values: flattened array of all values for each object
 */

export type JSONObject = { [key: string]: JSONValue };
export type JSONValue = string | number | boolean | null | undefined | JSONObject | JSONValue[];


/**
 * Extracts all unique keys from an array of objects
 */
function extractKeys(array: JSONObject[]) {
    const keys: string[] = [];

    for (const obj of array) {
        for (const key in obj) {
            if (keys.indexOf(key) === -1) {
                keys.push(key);
            }
        }
    }

    return keys;
}

/**
 * Packs a non-empty array of objects into JSONH format
 */
function packArray(array: JSONObject[]) {
    const length = array.length;
    const keys = extractKeys(array);
    const keyCount = keys.length;
    const packed = new Array(length * keyCount);

    let index = 0;
    for (let i = 0; i < length; i++) {
        const obj = array[i];
        for (let k = 0; k < keyCount; k++) {
            packed[index++] = obj[keys[k]];
        }
    }

    // Result: [keyCount, ...keys, ...values]
    return ([keyCount] as JSONValue[]).concat(keys, packed);
}

/**
 * Packs an array of objects into JSONH format
 * Returns the original array if empty
 */
function pack(array: JSONObject[]) {
    return array.length ? packArray(array) : array;
}

/**
 * Unpacks a JSONH formatted array back to an array of objects
 */
function unpack(packed: JSONValue[]) {
    if (!packed || !packed.length) {
        return [];
    }

    // If first element is an object, it's already unpacked
    if (typeof packed[0] === 'object') {
        return packed as JSONObject[];
    }

    const keyCount = packed[0] as number;
    const totalLength = packed.length;
    const objectCount = (totalLength - keyCount - 1) / keyCount || 0;
    const result = new Array<JSONObject>(objectCount);

    let valueIndex = 1 + keyCount;
    let resultIndex = 0;

    while (valueIndex < totalLength) {
        const obj: JSONObject = {};
        for (let k = 0; k < keyCount; k++) {
            const key = packed[k + 1] as string;
            obj[key] = packed[valueIndex++];
        }
        result[resultIndex++] = obj;
    }

    return result;
}

/**
 * Parses a JSONH string and unpacks it to an array of objects
 */
function parse(text: string) {
    return unpack(JSON.parse(text) as JSONValue[]);
}

/**
 * Packs an array and stringifies it to JSON
 */
function stringify(array: JSONObject[], replacer?: (key: string, value: JSONValue) => JSONValue, space?: string | number) {
    return JSON.stringify(pack(array), replacer, space);
}

/**
 * Checks if an array is in JSONH packed format
 */
function isJSONH(value: unknown): value is JSONValue[] {
    if (!Array.isArray(value)) {
        return false;
    }

    const keyCount = value[0];
    if (typeof keyCount !== 'number') {
        return false;
    }

    if (value.length > 1 && typeof value[1] === 'number') {
        return false;
    }
    
    for (let i = 1; i <= keyCount; i++) {
        if (typeof value[i] !== 'string') {
            return false;
        }
    }

    return true;
}

const jsonh = {
    pack,
    unpack,
    parse,
    stringify,
    isJSONH
};

export default jsonh;