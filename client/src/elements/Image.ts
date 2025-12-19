import React from 'react';
import type { BaseUiProps } from '../elementsBase';
import { resolveFinalStyle } from '../elementsBase';

/** Image 相关事件的统一事件类型 */
export type ImageEvent = UiEvent<UiImage>;

export type ImageProps = BaseUiProps<UiImage> & {
  /** 图片来源，对应底层 UiImage 的 image */
  src?: string;
  /** 图片展示模式，对应底层 UiImage 的 imageDisplayMode */
  mode?: ImageDisplayMode;
  /** 图片加载完成事件处理器 */
  onLoad?: (event: ImageEvent) => void;
};

/**
 * Image：图片组件，对应底层 UiImage
 */
export const Image = React.forwardRef<UiImage, ImageProps>(
  function Image(props, ref) {
    const { x, y, style, className, src, mode, ...rest } =
      props as ImageProps & {
        x?: number | `${number}%`;
        y?: number | `${number}%`;
        style?: BaseUiProps<UiImage>['style'];
      };

    const finalStyle = resolveFinalStyle<UiImage>(
      style,
      x,
      y,
      className,
      'Image'
    );

    const hostProps: Omit<ImageProps, 'src' | 'mode'> = {
      ...(rest as Omit<ImageProps, 'src' | 'mode'>),
    };

    if (typeof src === 'string') {
      (hostProps as unknown as { image?: UiImage['image'] }).image = src;
    }

    if (typeof mode === 'number') {
      (
        hostProps as unknown as {
          imageDisplayMode?: UiImage['imageDisplayMode'];
        }
      ).imageDisplayMode = mode;
    }

    return React.createElement('Image', {
      ...hostProps,
      style: finalStyle,
      ref,
    });
  }
);

Image.displayName = 'Image';
