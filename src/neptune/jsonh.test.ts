import { describe, it, expect } from 'vitest';
import jsonh from './jsonh';

describe('JSONH', () => {
    describe('pack', () => {
        it('returns empty array when given empty array', () => {
            expect(jsonh.pack([])).toEqual([]);
        });

        it('packs a single object', () => {
            const input = [{ name: 'Alice', age: 30 }];
            const result = jsonh.pack(input);
            // [keyCount, ...keys, ...values]
            expect(result).toEqual([2, 'name', 'age', 'Alice', 30]);
        });

        it('packs multiple objects with same keys', () => {
            const input = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
            ];
            const result = jsonh.pack(input);
            expect(result).toEqual([2, 'name', 'age', 'Alice', 30, 'Bob', 25]);
        });

        it('handles objects with different keys by collecting all unique keys', () => {
            const input = [
                { a: 1 },
                { b: 2 },
            ];
            const result = jsonh.pack(input);
            // keys: a, b — first object has a=1, b=undefined; second has a=undefined, b=2
            expect(result).toEqual([2, 'a', 'b', 1, undefined, undefined, 2]);
        });

        it('handles objects with mixed value types', () => {
            const input = [{ str: 'hello', num: 42, bool: true, nil: null }];
            const result = jsonh.pack(input);
            expect(result).toEqual([4, 'str', 'num', 'bool', 'nil', 'hello', 42, true, null]);
        });

        it('handles objects with a single key', () => {
            const input = [{ x: 1 }, { x: 2 }, { x: 3 }];
            const result = jsonh.pack(input);
            expect(result).toEqual([1, 'x', 1, 2, 3]);
        });
    });

    describe('unpack', () => {
        it('returns empty array for empty input', () => {
            expect(jsonh.unpack([])).toEqual([]);
        });

        it('returns empty array for null/undefined input', () => {
            expect(jsonh.unpack(null as any)).toEqual([]);
            expect(jsonh.unpack(undefined as any)).toEqual([]);
        });

        it('returns input as-is if first element is an object (already unpacked)', () => {
            const input = [{ name: 'Alice' }];
            expect(jsonh.unpack(input)).toEqual([{ name: 'Alice' }]);
        });

        it('unpacks a single packed object', () => {
            const packed = [2, 'name', 'age', 'Alice', 30];
            expect(jsonh.unpack(packed)).toEqual([{ name: 'Alice', age: 30 }]);
        });

        it('unpacks multiple packed objects', () => {
            const packed = [2, 'name', 'age', 'Alice', 30, 'Bob', 25];
            expect(jsonh.unpack(packed)).toEqual([
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
            ]);
        });

        it('handles undefined values in packed data', () => {
            const packed = [2, 'a', 'b', 1, undefined, undefined, 2];
            expect(jsonh.unpack(packed)).toEqual([
                { a: 1, b: undefined },
                { a: undefined, b: 2 },
            ]);
        });
    });

    describe('pack/unpack roundtrip', () => {
        it('roundtrips a simple array of objects', () => {
            const original = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
            ];
            expect(jsonh.unpack(jsonh.pack(original))).toEqual(original);
        });

        it('roundtrips objects with null values', () => {
            const original = [
                { a: null, b: 'hello' },
                { a: 'world', b: null },
            ];
            expect(jsonh.unpack(jsonh.pack(original))).toEqual(original);
        });

        it('roundtrips objects with nested values', () => {
            const original = [
                { data: [1, 2, 3], meta: { ok: true } },
                { data: [4, 5], meta: { ok: false } },
            ];
            expect(jsonh.unpack(jsonh.pack(original))).toEqual(original);
        });

        it('roundtrips a large array', () => {
            const original = Array.from({ length: 100 }, (_, i) => ({
                id: i,
                value: `item_${i}`,
                active: i % 2 === 0,
            }));
            expect(jsonh.unpack(jsonh.pack(original))).toEqual(original);
        });
    });

    describe('stringify / parse roundtrip', () => {
        it('roundtrips through JSON string form', () => {
            const original = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
            ];
            const json = jsonh.stringify(original);
            expect(typeof json).toBe('string');
            expect(jsonh.parse(json)).toEqual(original);
        });

        it('stringify accepts space parameter', () => {
            const original = [{ a: 1 }];
            const pretty = jsonh.stringify(original, undefined, 2);
            expect(pretty).toContain('\n');
        });
    });

    describe('isJSONH', () => {
        it('returns true for valid packed arrays', () => {
            expect(jsonh.isJSONH([2, 'name', 'age', 'Alice', 30])).toBe(true);
        });

        it('returns true for single-key packed array', () => {
            expect(jsonh.isJSONH([1, 'x', 1, 2, 3])).toBe(true);
        });

        it('returns false for non-array input', () => {
            expect(jsonh.isJSONH('hello' as any)).toBe(false);
        });

        it('returns false if first element is not a number', () => {
            expect(jsonh.isJSONH(['a', 'b'])).toBe(false);
        });

        it('returns false if second element is also a number (plain number array)', () => {
            expect(jsonh.isJSONH([1, 2, 3])).toBe(false);
        });

        it('returns false if keys are not strings', () => {
            expect(jsonh.isJSONH([2, 'name', 42])).toBe(false);
        });

        it('returns false for array of objects (unpacked)', () => {
            expect(jsonh.isJSONH([{ name: 'Alice' }])).toBe(false);
        });

        it('returns true for zero-value packed data after keys', () => {
            expect(jsonh.isJSONH([1, 'key'])).toBe(true);
        });
    });
});