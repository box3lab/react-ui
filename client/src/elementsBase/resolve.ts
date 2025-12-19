import type { OffsetScaleConfig, StyledWithPosition } from './types';
import { resolveClassNameStyle } from './classRegistry';
import { mergeStyledWithPosition } from './styleMerge';
import type { ClassStyleScope } from './classRegistry';

/**
 * 把 props 的 `x/y` 写法统一折算进 `style.position.offset`。
 *
 * - 只要传了 `x` 或 `y`，就会确保 `position.offset` 存在
 * - 未传的维度不会被改动
 */
export function resolvePositionStyle<T extends UiRenderable>(
  style: StyledWithPosition<T> | undefined,
  x?: number | `${number}%`,
  y?: number | `${number}%`
): StyledWithPosition<T> | undefined {
  if (x === undefined && y === undefined) {
    return style;
  }

  const baseStyle: StyledWithPosition<T> = style
    ? { ...style }
    : ({} as StyledWithPosition<T>);

  const prevPosition: OffsetScaleConfig | undefined = baseStyle.position;
  const prevOffset: Vec2 | undefined = prevPosition?.offset;
  const prevScale: Vec2 | undefined = prevPosition?.scale;

  const nextOffset: Vec2 = prevOffset
    ? Vec2.create({ x: prevOffset.x, y: prevOffset.y })
    : Vec2.create({ x: 0, y: 0 });
  const nextScale: Vec2 = prevScale
    ? Vec2.create({ x: prevScale.x, y: prevScale.y })
    : Vec2.create({ x: 0, y: 0 });

  const maybePercentToScale = (value: `${number}%`): number | undefined => {
    const n = Number.parseFloat(value.slice(0, -1));
    if (!Number.isFinite(n)) {
      return undefined;
    }
    return n / 100;
  };

  if (typeof x === 'number') {
    nextOffset.x = x;
  } else if (typeof x === 'string' && x.endsWith('%')) {
    const s = maybePercentToScale(x);
    if (typeof s === 'number') {
      nextScale.x = s;
    }
  }

  if (typeof y === 'number') {
    nextOffset.y = y;
  } else if (typeof y === 'string' && y.endsWith('%')) {
    const s = maybePercentToScale(y);
    if (typeof s === 'number') {
      nextScale.y = s;
    }
  }

  const nextPosition: OffsetScaleConfig = {
    ...(prevPosition ?? {}),
    offset: nextOffset,
    scale: nextScale,
  };

  return {
    ...baseStyle,
    position: nextPosition,
  };
}

/**
 * 计算元素最终 style。
 *
 * 合并优先级（从低到高）：
 * - scoped className（如 Box 专用）
 * - global className
 * - `style`（inline style）
 * - `x/y` 写入 `position.offset`
 */
export function resolveFinalStyle<T extends UiRenderable>(
  style: StyledWithPosition<T> | undefined,
  x: number | `${number}%` | undefined,
  y: number | `${number}%` | undefined,
  className: string | string[] | undefined,
  scope: Exclude<ClassStyleScope, 'global'>
): StyledWithPosition<T> | undefined {
  const classStyle = resolveClassNameStyle<T>(className, scope);
  const merged = mergeStyledWithPosition<T>(classStyle, style);
  return resolvePositionStyle<T>(merged, x, y);
}
