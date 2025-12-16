import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolvePositionStyle } from '../elementsBase';

export type TextProps = Omit<BaseUiProps<UiText>, 'children'> & {
  children?: React.ReactNode;
};

/** Text 相关事件的统一事件类型 */
export type TextEvent = UiEvent<UiText>;

/**
 * Text：文本组件，对应底层 UiText
 * 会把 children 转成 textContent 传给宿主环境
 */
export const Text = React.forwardRef<UiText, TextProps>(
  function Text(props, ref) {
    const { children, x, y, style, ...rest } = props as TextProps & {
      x?: number;
      y?: number;
      style?: BaseUiProps<UiText>['style'];
    };

    const finalStyle = resolvePositionStyle<UiText>(style, x, y);

    const nextProps: Omit<TextProps, 'children'> & {
      textContent?: string;
    } = {
      ...(rest as Omit<TextProps, 'children'>),
      style: finalStyle,
    };

    if (children !== undefined && children !== null) {
      const parts = React.Children.toArray(children).map((child) => {
        if (typeof child === 'string' || typeof child === 'number') {
          return String(child);
        }
        return '';
      });
      nextProps.textContent = parts.join('');
    }

    return React.createElement('Text', { ...nextProps, ref });
  }
);

Text.displayName = 'Text';
