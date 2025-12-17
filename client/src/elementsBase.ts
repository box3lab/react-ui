import type React from 'react';

// 公共类型与工具函数，供 UI 元素组件复用

export type OffsetScaleConfig = {
  /** 尺寸偏移量 */
  offset?: Vec2;
  /** 尺寸缩放比例(0-1) */
  scale?: Vec2;
};

export type StyledWithPosition<T extends UiRenderable> = Omit<
  Partial<T>,
  'position' | 'size'
> & {
  /** 位置配置 */
  position?: OffsetScaleConfig;
  /** 尺寸配置 */
  size?: OffsetScaleConfig;
};

export type CommonElementProps<T extends UiRenderable> = {
  /** 样式配置 */
  style?: StyledWithPosition<T>;
  /** 元素名称，映射到 style.name */
  name?: string;
  /** 元素可见性，映射到 style.visible */
  visible?: boolean;
  /** 指针事件行为，映射到 style.pointerEventBehavior */
  pointerEventBehavior?: PointerEventBehavior;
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
export type BaseUiProps<T extends UiRenderable> = CommonElementProps<T> & {
  children?: React.ReactNode;
};

// 统一处理 x / y，将其转换为 style.position.offset
export function resolvePositionStyle<T extends UiRenderable>(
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

  const prevPosition: OffsetScaleConfig | undefined = baseStyle.position;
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

  const nextPosition: OffsetScaleConfig = {
    ...(prevPosition ?? {}),
    offset: nextOffset,
  };

  return {
    ...baseStyle,
    position: nextPosition,
  };
}
