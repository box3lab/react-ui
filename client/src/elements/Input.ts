import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolveFinalStyle } from '../elementsBase';

/** Input 相关事件的统一事件类型 */
export type InputEvent = UiEvent<UiInput>;

export type InputProps = BaseUiProps<UiInput> & {
  /** 获得焦点事件处理器 */
  onFocus?: (event: InputEvent) => void;
  /** 失去焦点事件处理器 */
  onBlur?: (event: InputEvent) => void;
  /** 受控输入值，对应底层 UiInput 的 textContent */
  value?: string;
  /** 占位提示文本，对应底层 UiInput 的 placeholder */
  placeholder?: string;
  /** 值变更回调，在失去焦点时触发 */
  onChange?: (value: string, event: InputEvent) => void;
};

/**
 * Input：输入框组件，对应底层 UiInput
 * 会把 children 转成 textContent 传给宿主环境
 */
export const Input = React.forwardRef<UiInput, InputProps>(
  function Input(props, ref) {
    const {
      value,
      placeholder,
      children,
      x,
      y,
      style,
      className,
      onChange,
      onBlur,
      ...rest
    } = props as InputProps & {
      x?: number | `${number}%`;
      y?: number | `${number}%`;
      style?: BaseUiProps<UiInput>['style'];
    };

    const hostProps: Omit<InputProps, 'value' | 'onChange'> & {
      textContent?: string;
      ref?: typeof ref;
    } = {
      ...(rest as Omit<InputProps, 'value' | 'onChange'>),
      ref,
    };

    const finalStyle = resolveFinalStyle<UiInput>(
      style,
      x,
      y,
      className,
      'Input'
    );
    if (finalStyle) {
      (hostProps as unknown as { style?: typeof finalStyle }).style =
        finalStyle;
    }

    if (typeof value === 'string') {
      hostProps.textContent = value;
    } else if (children !== undefined && children !== null) {
      const parts = React.Children.toArray(children).map((child) => {
        if (typeof child === 'string' || typeof child === 'number') {
          return String(child);
        }
        return '';
      });
      hostProps.textContent = parts.join('');
    }

    if (typeof placeholder === 'string') {
      hostProps.placeholder = placeholder;
    }

    if (onChange) {
      hostProps.onBlur = (event: InputEvent) => {
        const current = event.target.textContent ?? '';
        onChange(current, event);
        if (onBlur) {
          onBlur(event);
        }
      };
    } else if (onBlur) {
      hostProps.onBlur = onBlur;
    }

    return React.createElement('Input', hostProps);
  }
);

Input.displayName = 'Input';
