import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolveFinalStyle } from '../elementsBase';

export type ScrollBoxProps = BaseUiProps<UiScrollBox>;
/** ScrollBox 相关事件的统一事件类型 */
export type ScrollBoxEvent = UiEvent<UiScrollBox>;

/**
 * ScrollBox：可滚动容器组件，对应底层 UiScrollBox
 */
export const ScrollBox = React.forwardRef<UiScrollBox, ScrollBoxProps>(
  function ScrollBox(props, ref) {
    const { x, y, style, className, ...rest } = props as ScrollBoxProps & {
      x?: number | `${number}%`;
      y?: number | `${number}%`;
      style?: BaseUiProps<UiScrollBox>['style'];
    };

    const finalStyle = resolveFinalStyle<UiScrollBox>(
      style,
      x,
      y,
      className,
      'ScrollBox'
    );

    return React.createElement('ScrollBox', {
      ...rest,
      style: finalStyle,
      ref,
    });
  }
);

ScrollBox.displayName = 'ScrollBox';
