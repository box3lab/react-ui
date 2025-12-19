import type React from 'react';

// 公共类型与工具函数，供 UI 元素组件复用

/**
 * 尺寸/位置相关的通用配置。
 *
 * - `offset`：偏移量（像素）
 * - `scale`：缩放（0-1），用于按比例调整 size
 */
export type OffsetScaleConfig = {
  /** 尺寸偏移量 */
  offset?: Vec2;
  /** 尺寸缩放比例(0-1) */
  scale?: Vec2;
};

/**
 * 带 position/size 的样式类型。
 *
 * 说明：
 * - 这里把宿主元素的 `position` / `size` 抽象成 `OffsetScaleConfig`，方便业务按 offset/scale 写法。
 */
export type StyledWithPosition<T extends UiRenderable> = Omit<
  Partial<T>,
  'position' | 'size'
> & {
  /** 位置配置 */
  position?: OffsetScaleConfig;
  /** 尺寸配置 */
  size?: OffsetScaleConfig;
};

/**
 * UI 元素组件的通用 props。
 */
export type CommonElementProps<T extends UiRenderable> = {
  /** 样式配置 */
  style?: StyledWithPosition<T>;
  /** 元素名称，映射到 style.name */
  name?: string;
  /** 元素可见性，映射到 style.visible */
  visible?: boolean;
  /** 指针事件行为，映射到 style.pointerEventBehavior */
  pointerEventBehavior?: PointerEventBehavior;
  /** 样式类名：用于从样式表中取出预设样式，并与 style 合并 , className < style */
  className?: string | string[];
  /**
   * 水平位置：number 映射到 style.position.offset.x；
   *
   * 百分比字符串（如 '50%'）映射到 style.position.scale.x
   */
  x?: number | `${number}%`;
  /**
   * 垂直位置：number 映射到 style.position.offset.y；
   *
   * 百分比字符串（如 '50%'）映射到 style.position.scale.y
   */
  y?: number | `${number}%`;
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
export type BaseUiProps<T extends UiRenderable> = CommonElementProps<T> & {
  children?: React.ReactNode;
};
