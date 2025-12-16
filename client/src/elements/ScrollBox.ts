import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolvePositionStyle } from '../elementsBase';

export type ScrollBoxProps = BaseUiProps<UiScrollBox>;
/** ScrollBox 相关事件的统一事件类型 */
export type ScrollBoxEvent = UiEvent<UiScrollBox>;

/**
 * ScrollBox：可滚动容器组件，对应底层 UiScrollBox
 */
export const ScrollBox = React.forwardRef<UiScrollBox, ScrollBoxProps>(
  function ScrollBox(props, ref) {
    const { x, y, style, ...rest } = props as ScrollBoxProps & {
      x?: number;
      y?: number;
      style?: BaseUiProps<UiScrollBox>['style'];
    };

    const finalStyle = resolvePositionStyle<UiScrollBox>(style, x, y);

    return React.createElement('ScrollBox', {
      ...rest,
      style: finalStyle,
      ref,
    });
  }
);

ScrollBox.displayName = 'ScrollBox';
