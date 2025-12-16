import React from 'react';

type OffsetSizeConfig = {
  /** 尺寸偏移量 */
  offset?: Vec2;
  /** 尺寸缩放比例 */
  size?: Vec2;
};

type StyledWithPosition<T extends UiRenderable> = Omit<
  Partial<T>,
  'position' | 'size'
> & {
  /** 位置配置 */
  position?: OffsetSizeConfig;
  /** 尺寸配置 */
  size?: OffsetSizeConfig;
};

type CommonElementProps<T extends UiRenderable> = {
  /** 样式配置 */
  style?: StyledWithPosition<T>;
  /** 水平位置，映射到 style.position.offset.x */
  x?: number;
  /** 垂直位置，映射到 style.position.offset.y */
  y?: number;
  /** 点击事件处理器 */
  onClick?: (event: UiEvent<T>) => void;
  /** 鼠标按下事件处理器 */
  onMouseDown?: (event: UiEvent<T>) => void;
  /** 鼠标释放事件处理器 */
  onMouseUp?: (event: UiEvent<T>) => void;
};

/**
 * 组件 props = UiX 自身的可选属性 + 公共 CommonElementProps<T> 属性
 */
type BaseUiProps<T extends UiRenderable> = CommonElementProps<T> & {
  children?: React.ReactNode;
};

// 统一处理 x / y 语法糖，将其转换为 style.position.offset
function resolvePositionStyle<T extends UiRenderable>(
  style: StyledWithPosition<T> | undefined,
  x?: number,
  y?: number
): StyledWithPosition<T> | undefined {
  if (x === undefined && y === undefined) {
    return style;
  }

  const baseStyle: StyledWithPosition<T> = style
    ? { ...style }
    : ({} as StyledWithPosition<T>);

  const prevPosition: OffsetSizeConfig | undefined = baseStyle.position;
  const prevOffset: Vec2 | undefined = prevPosition?.offset;

  const nextOffset: Vec2 = prevOffset
    ? Vec2.create({ x: prevOffset.x, y: prevOffset.y })
    : Vec2.create({ x: 0, y: 0 });

  if (typeof x === 'number') {
    nextOffset.x = x;
  }
  if (typeof y === 'number') {
    nextOffset.y = y;
  }

  const nextPosition: OffsetSizeConfig = {
    ...(prevPosition ?? {}),
    offset: nextOffset,
  };

  return {
    ...baseStyle,
    position: nextPosition,
  };
}

// 导出各组件的 props 类型，方便业务代码复用
export type BoxProps = BaseUiProps<UiBox>;
export type TextProps = Omit<BaseUiProps<UiText>, 'children'> & {
  children?: React.ReactNode;
};
export type ImageProps = BaseUiProps<UiImage> & {
  /** 图片加载完成事件处理器 */
  onLoad?: (event: ImageEvent) => void;
};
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
export type ScrollBoxProps = BaseUiProps<UiScrollBox>;

/**
 * Box：基础容器组件，对应底层 UiBox
 */
export const Box = React.forwardRef<UiBox, BoxProps>(function Box(props, ref) {
  const { x, y, style, ...rest } = props;

  const finalStyle = resolvePositionStyle<UiBox>(style, x, y);

  return React.createElement('Box', { ...rest, style: finalStyle, ref });
});

Box.displayName = 'Box';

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

/**
 * Image：图片组件，对应底层 UiImage
 */
export const Image = React.forwardRef<UiImage, ImageProps>(
  function Image(props, ref) {
    const { x, y, style, ...rest } = props as ImageProps & {
      x?: number;
      y?: number;
      style?: BaseUiProps<UiImage>['style'];
    };

    const finalStyle = resolvePositionStyle<UiImage>(style, x, y);

    return React.createElement('Image', { ...rest, style: finalStyle, ref });
  }
);

Image.displayName = 'Image';

/**
 * Input：输入框组件，对应底层 UiInput
 */
export const Input = React.forwardRef<UiInput, InputProps>(
  function Input(props, ref) {
    const { value, placeholder, x, y, style, onChange, onBlur, ...rest } =
      props as InputProps & {
        x?: number;
        y?: number;
        style?: BaseUiProps<UiInput>['style'];
      };

    const hostProps: Omit<InputProps, 'value' | 'onChange'> & {
      textContent?: string;
      ref?: typeof ref;
    } = {
      ...(rest as Omit<InputProps, 'value' | 'onChange'>),
      ref,
    };

    const finalStyle = resolvePositionStyle<UiInput>(style, x, y);
    if (finalStyle) {
      (hostProps as unknown as { style?: typeof finalStyle }).style =
        finalStyle;
    }

    if (typeof value === 'string') {
      hostProps.textContent = value;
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

/** Box 相关事件的统一事件类型 */
export type BoxEvent = UiEvent<UiBox>;
/** Input 相关事件的统一事件类型 */
export type InputEvent = UiEvent<UiInput>;
/** Image 相关事件的统一事件类型 */
export type ImageEvent = UiEvent<UiImage>;
/** ScrollBox 相关事件的统一事件类型 */
export type ScrollBoxEvent = UiEvent<UiScrollBox>;
/** Text 相关事件的统一事件类型 */
export type TextEvent = UiEvent<UiText>;
