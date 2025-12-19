import type { OffsetScaleConfig, StyledWithPosition } from './types';

function mergeOffsetScale(
  a?: OffsetScaleConfig,
  b?: OffsetScaleConfig
): OffsetScaleConfig | undefined {
  if (!a && !b) {
    return undefined;
  }
  return {
    ...(a ?? {}),
    ...(b ?? {}),
  };
}

/**
 * 合并两份样式：`override` 覆盖 `base`。
 *
 * 特殊规则：
 * - `position` / `size` 使用浅合并（offset/scale 可分别覆盖），避免整块丢失。
 */
export function mergeStyledWithPosition<T extends UiRenderable>(
  base: StyledWithPosition<T> | undefined,
  override: StyledWithPosition<T> | undefined
): StyledWithPosition<T> | undefined {
  if (!base && !override) {
    return undefined;
  }
  if (!base) {
    return override;
  }
  if (!override) {
    return base;
  }
  const merged = {
    ...base,
    ...override,
  } as StyledWithPosition<T>;

  merged.position = mergeOffsetScale(base.position, override.position);
  merged.size = mergeOffsetScale(base.size, override.size);

  return merged;
}
