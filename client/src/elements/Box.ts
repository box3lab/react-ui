import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolveFinalStyle } from '../elementsBase';

export type BoxProps = BaseUiProps<UiBox>;
/** Box 相关事件的统一事件类型 */
export type BoxEvent = UiEvent<UiBox>;

/**
 * Box：基础容器组件，对应底层 UiBox
 */
export const Box = React.forwardRef<UiBox, BoxProps>(function Box(props, ref) {
  const { x, y, style, className, ...rest } = props as BoxProps & {
    x?: number | `${number}%`;
    y?: number | `${number}%`;
    style?: BoxProps['style'];
  };

  const finalStyle = resolveFinalStyle<UiBox>(style, x, y, className, 'Box');

  return React.createElement('Box', { ...rest, style: finalStyle, ref });
});

Box.displayName = 'Box';
