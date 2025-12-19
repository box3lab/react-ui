import { cx } from './cx';
import type { StyledWithPosition } from './types';

/**
 * className -> 样式配置 的映射表类型。
 *
 * - key：className 字符串
 * - value：对应 UiX 的部分样式（Partial<UiX>）
 */
type ClassStyleMap<T extends UiRenderable> = Record<string, Partial<T>>;

/**
 * className 样式作用域。
 *
 * - `global`：全局注册表（作为所有元素的 fallback）
 * - 其它值：按元素类型隔离的注册表（如 `Text` 只命中 `Text`）
 */
export type ClassStyleScope =
  | 'global'
  | 'Box'
  | 'Text'
  | 'Image'
  | 'Input'
  | 'ScrollBox';

/**
 * 归一化 className：支持 string / string[]，并按空白分割。
 */
function normalizeClassName(className?: string | string[]): string[] {
  if (!className) {
    return [];
  }
  if (Array.isArray(className)) {
    return className.flatMap((s) => String(s).split(/\s+/)).filter(Boolean);
  }
  return String(className).split(/\s+/).filter(Boolean);
}

/**
 * 全局与按元素类型拆分的 className -> 样式 注册表。
 */
const globalClassStyleRegistry: ClassStyleMap<UiRenderable> =
  Object.create(null);
const scopedClassStyleRegistry: Record<
  Exclude<ClassStyleScope, 'global'>,
  ClassStyleMap<UiRenderable>
> = {
  Box: Object.create(null),
  Text: Object.create(null),
  Image: Object.create(null),
  Input: Object.create(null),
  ScrollBox: Object.create(null),
};

/**
 * 未注册 className 的告警去重与延迟队列。
 */
const missingClassNameWarned = new Set<string>();
const missingClassNamePending = new Set<string>();
let missingClassNameWarnScheduled = false;

/**
 * 延迟（异步）打印“未注册 className”的 warning，不打断渲染流程。
 */
function warnMissingClassNameDeferred(key: string): void {
  if (missingClassNameWarned.has(key)) {
    return;
  }
  missingClassNamePending.add(key);
  if (missingClassNameWarnScheduled) {
    return;
  }
  missingClassNameWarnScheduled = true;
  globalThis.setTimeout(() => {
    missingClassNameWarnScheduled = false;
    if (!missingClassNamePending.size) {
      return;
    }
    const items = Array.from(missingClassNamePending);
    missingClassNamePending.clear();
    for (const item of items) {
      if (missingClassNameWarned.has(item)) {
        continue;
      }
      missingClassNameWarned.add(item);
      console.warn(`未注册的 className：${item}`);
    }
  }, 0);
}

/**
 * 将一批样式注册到指定 scope 的注册表中。
 */
function registerClassStylesFor<T extends UiRenderable>(
  scope: ClassStyleScope,
  styles: ClassStyleMap<T>
): void {
  if (scope === 'global') {
    Object.assign(globalClassStyleRegistry, styles);
  } else {
    Object.assign(scopedClassStyleRegistry[scope], styles);
  }
}

/**
 * 注册全局 className 样式（所有元素都可命中，作为 fallback）。
 */
function registerClassesGlobal(styles: ClassStyleMap<UiRenderable>): void {
  registerClassStylesFor('global', styles);
}

/**
 * 注册 Box 专用 className 样式。
 */
function registerClassesBox(styles: ClassStyleMap<UiBox>): void {
  registerClassStylesFor('Box', styles);
}

/**
 * 注册 Text 专用 className 样式。
 */
function registerClassesText(styles: ClassStyleMap<UiText>): void {
  registerClassStylesFor('Text', styles);
}

/**
 * 注册 Image 专用 className 样式。
 */
function registerClassesImage(styles: ClassStyleMap<UiImage>): void {
  registerClassStylesFor('Image', styles);
}

/**
 * 注册 Input 专用 className 样式。
 */
function registerClassesInput(styles: ClassStyleMap<UiInput>): void {
  registerClassStylesFor('Input', styles);
}

/**
 * 注册 ScrollBox 专用 className 样式。
 */
function registerClassesScrollBox(styles: ClassStyleMap<UiScrollBox>): void {
  registerClassStylesFor('ScrollBox', styles);
}

type DefineTarget = {
  Box(styles: ClassStyleMap<UiBox>): void;
  Text(styles: ClassStyleMap<UiText>): void;
  Image(styles: ClassStyleMap<UiImage>): void;
  Input(styles: ClassStyleMap<UiInput>): void;
  ScrollBox(styles: ClassStyleMap<UiScrollBox>): void;
};

/**
 * 主题化 define 的函数签名：接收 namespace + 回调。
 */
type ThemedDefine = (namespace: string, fn: (t: DefineTarget) => void) => void;

function withNamespace<T extends UiRenderable>(
  namespace: string,
  styles: ClassStyleMap<T>
): ClassStyleMap<T> {
  const result: ClassStyleMap<T> = Object.create(null);
  for (const key in styles) {
    if (Object.prototype.hasOwnProperty.call(styles, key)) {
      const value = styles[key];
      if (value && typeof value === 'object') {
        result[`${namespace}.${key}`] = value;
      }
    }
  }
  return result;
}

/**
 * 按语义分组注册样式：会自动为 className 加上前缀 `namespace.`。
 *
 * @example
 * RC.define('card', (t) => {
 *   t.Box({
 *     base: {...},      // 实际注册为 'card.base'
 *     active: {...},    // 实际注册为 'card.active'
 *   });
 *   t.Text({
 *     title: {...},     // 实际注册为 'card.title'
 *   });
 * });
 */
function define(namespace: string, fn: (t: DefineTarget) => void): void {
  const target: DefineTarget = {
    Box(styles) {
      registerClassesBox(withNamespace(namespace, styles));
    },
    Text(styles) {
      registerClassesText(withNamespace(namespace, styles));
    },
    Image(styles) {
      registerClassesImage(withNamespace(namespace, styles));
    },
    Input(styles) {
      registerClassesInput(withNamespace(namespace, styles));
    },
    ScrollBox(styles) {
      registerClassesScrollBox(withNamespace(namespace, styles));
    },
  };

  fn(target);
}

/**
 * 按主题 + 语义分组注册样式：会自动为 namespace 加上 `theme:` 前缀。
 *
 * @example
 * RC.theme('default', (define) => {
 *   define('card', (t) => {
 *     t.Box({ base: {...} });   // 实际注册为 'default:card.base'
 *   });
 * });
 */
function theme(
  themeName: string,
  fn: (defineWithTheme: ThemedDefine) => void
): void {
  const themedDefine: ThemedDefine = (namespace, inner) => {
    define(`${themeName}:${namespace}`, inner);
  };

  fn(themedDefine);
}

export function resolveClassNameStyle<T extends UiRenderable>(
  className: string | string[] | undefined,
  scope: Exclude<ClassStyleScope, 'global'>
): StyledWithPosition<T> | undefined {
  const names = normalizeClassName(className);
  if (!names.length) {
    return undefined;
  }
  const out: Record<string, unknown> = {};
  const scoped = scopedClassStyleRegistry[scope];
  for (const n of names) {
    const scopedStyle = scoped[n];
    if (scopedStyle && typeof scopedStyle === 'object') {
      Object.assign(out, scopedStyle);
    }
    const globalStyle = globalClassStyleRegistry[n];
    if (globalStyle && typeof globalStyle === 'object') {
      Object.assign(out, globalStyle);
    }

    if (!scopedStyle && !globalStyle) {
      warnMissingClassNameDeferred(`${scope}.${n}`);
    }
  }
  return out as unknown as StyledWithPosition<T>;
}

/**
 * 便捷命名空间式注册 API。
 */
const RC = {
  Global: registerClassesGlobal,
  Box: registerClassesBox,
  Text: registerClassesText,
  Image: registerClassesImage,
  Input: registerClassesInput,
  ScrollBox: registerClassesScrollBox,
  cx: cx,
  define,
  theme,
} as const;

export default RC;
