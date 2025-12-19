/**
 * cx：组合 className 的小工具，支持 string / 数组 / 对象 写法。
 *
 * - falsy 值（false/null/undefined/''）会被忽略
 * - 数组会被展开递归处理
 * - 对象会按 value 为 truthy 的 key 收集
 *
 * @example
 * cx('a', 'b') // 'a b'
 * cx('a', false && 'b') // 'a'
 * cx(['a', 'b']) // 'a b'
 * cx({ a: true, b: false }) // 'a'
 */
export type ClassValue =
  | string
  | number
  | null
  | undefined
  | boolean
  | ClassValue[]
  | { [key: string]: boolean | null | undefined };

export function cx(...values: ClassValue[]): string {
  const result: string[] = [];

  const pushValue = (v: ClassValue): void => {
    if (!v) {
      return;
    }
    if (typeof v === 'string' || typeof v === 'number') {
      if (v !== '') {
        result.push(String(v));
      }
      return;
    }
    if (Array.isArray(v)) {
      for (const item of v) {
        pushValue(item);
      }
      return;
    }
    if (typeof v === 'object') {
      for (const key in v) {
        if (Object.prototype.hasOwnProperty.call(v, key) && v[key]) {
          result.push(key);
        }
      }
    }
  };

  for (const v of values) {
    pushValue(v);
  }

  return result.join(' ');
}
