import React from 'react';

// 公共属性，等价于你说的 Element<T> 里那一坨
type CommonElementProps<T> = {
  name?: string;
  style?: Omit<Partial<T>, 'position' | 'size'> & {
    /** 位置配置 */
    position?: {
      /** X/Y偏移量 */
      offset?: Vec2;
      /** 宽高缩放比例 */
      size?: Vec2;
    };
    /** 尺寸配置 */
    size?: {
      /** 尺寸偏移量 */
      offset?: Vec2;
      /** 尺寸缩放比例 */
      size?: Vec2;
    };
  };

  /** 点击事件处理器 */
  onClick?: (event: UiEvent<T>) => void;
  /** 鼠标按下事件处理器 */
  onMouseDown?: (event: UiEvent<T>) => void;
  /** 鼠标释放事件处理器 */
  onMouseUp?: (event: UiEvent<T>) => void;
  /** 元素挂载完成回调 */
  onMount?: (element: T) => void;
  /** 元素卸载前回调 */
  onUnmount?: (element: T) => void;
  /** 元素引用，获取底层DOM实例 */
  ref?: ((element: T) => void) | { current: T | null };
};

// 组件 props = UiX 自身的可选属性 + 公共 Element<T> 属性
type BaseUiProps<T> = React.PropsWithChildren<CommonElementProps<T>>;

// 专门给 Input / Image 加上事件
type InputProps = BaseUiProps<UiInput> & {
  /** 获得焦点事件处理器 */
  onFocus?: (event: UiEvent<UiInput>) => void;
  /** 失去焦点事件处理器 */
  onBlur?: (event: UiEvent<UiInput>) => void;
};

type ImageProps = BaseUiProps<UiImage> & {
  /** 图片加载完成事件处理器 */
  onLoad?: (event: UiEvent<UiImage>) => void;
};

export function Box(props: BaseUiProps<UiBox>) {
  return React.createElement('Box', props);
}
export function Text(props: BaseUiProps<UiText>) {
  const { children, ...rest } = props;

  const nextProps: BaseUiProps<UiText> & {
    textContent?: string;
    size?: Coord2;
  } = {
    ...(rest as BaseUiProps<UiText>),
  };

  if (children) {
    nextProps.textContent = children.toString();
  }
  return React.createElement('Text', nextProps);
}
export function Image(props: ImageProps) {
  return React.createElement('Image', props);
}
export function Input(props: InputProps) {
  return React.createElement('Input', props);
}
export function ScrollBox(props: BaseUiProps<UiScrollBox>) {
  return React.createElement('ScrollBox', props);
}
