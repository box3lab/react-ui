import React from 'react';

/**
 * 通用 UI 元素属性定义，抽象出所有控件共享的基础能力
 */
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

/**
 * 组件 props = UiX 自身的可选属性 + 公共 CommonElementProps<T> 属性
 */
type BaseUiProps<T> = React.PropsWithChildren<CommonElementProps<T>>;

/**
 * Input 组件专用 props，基于基础 UI 属性扩展输入框相关事件
 */
type InputProps = BaseUiProps<UiInput> & {
  /** 获得焦点事件处理器 */
  onFocus?: (event: UiEvent<UiInput>) => void;
  /** 失去焦点事件处理器 */
  onBlur?: (event: UiEvent<UiInput>) => void;
};

/**
 * Image 组件专用 props，基于基础 UI 属性扩展图片相关事件
 */
type ImageProps = BaseUiProps<UiImage> & {
  /** 图片加载完成事件处理器 */
  onLoad?: (event: UiEvent<UiImage>) => void;
};

/**
 * Box：基础容器组件，对应底层 UiBox
 */
export function Box(props: BaseUiProps<UiBox>) {
  return React.createElement('Box', props);
}

/**
 * Text：文本组件，对应底层 UiText
 * 会把 children 转成 textContent 传给宿主环境
 */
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

/**
 * Image：图片组件，对应底层 UiImage
 */
export function Image(props: ImageProps) {
  return React.createElement('Image', props);
}

/**
 * Input：输入框组件，对应底层 UiInput
 */
export function Input(props: InputProps) {
  return React.createElement('Input', props);
}

/**
 * ScrollBox：可滚动容器组件，对应底层 UiScrollBox
 */
export function ScrollBox(props: BaseUiProps<UiScrollBox>) {
  return React.createElement('ScrollBox', props);
}
