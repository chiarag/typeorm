import { FindOperator } from "../FindOperator"

/**
 * FindOptions Operator.
 * Example: { someField: JsonContains({...}) }
 * @param value
 */
export function JsonContains<
    T extends Record<string | number | symbol, unknown> | unknown[],
>(value: T | FindOperator<T>): FindOperator<any> {
    const serializedValue = Array.isArray(value) ? JSON.stringify(value) : value
    return new FindOperator("jsonContains", serializedValue as any)
}
