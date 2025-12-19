import type { StyledWithPosition } from './types';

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

function normalizeClassName(className?: string | string[]): string[] {
  if (!className) {
    return [];
  }
  if (Array.isArray(className)) {
    return className.flatMap((s) => String(s).split(/\s+/)).filter(Boolean);
  }
  return String(className).split(/\s+/).filter(Boolean);
}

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

const missingClassNameWarned = new Set<string>();
const missingClassNamePending = new Set<string>();
let missingClassNameWarnScheduled = false;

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
 *
 * @example
 * RC.Box({ primary: { backgroundOpacity: 0.9 } })
 */
const RC = {
  Global: registerClassesGlobal,
  Box: registerClassesBox,
  Text: registerClassesText,
  Image: registerClassesImage,
  Input: registerClassesInput,
  ScrollBox: registerClassesScrollBox,
} as const;

export default RC;
