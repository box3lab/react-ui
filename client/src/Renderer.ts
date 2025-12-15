import type React from 'react';
import reconciler from './reconciler';

type Root = ReturnType<typeof reconciler.createContainer>;

type CreateContainerFn = (
  containerInfo: UiNode,
  tag: number,
  root: null,
  isStrictMode: boolean,
  concurrentUpdatesByDefaultOverride: null,
  identifierPrefix: string,
  onRecoverableError: () => void,
  hydrationCallbacks: null
) => Root;

/**
 * createRoot：在指定的 UI 节点上创建一个 React 根容器
 */
export function createRoot(container: UiNode) {
  const createContainer =
    reconciler.createContainer as unknown as CreateContainerFn;

  const root: Root = createContainer(
    container,
    0,
    null,
    false,
    null,
    '',
    () => null,
    null
  );

  // 返回一个带有 render 方法的对象，兼容 React 18 的 root API
  return {
    // 调用时会触发一次完整的协调与渲染
    render(element: React.ReactNode) {
      reconciler.updateContainer(element, root, null, () => null);
    },
  };
}

/**
 * render：一个简单的快捷方法，等价于 createRoot(container).render(element)
 */
export function render(element: React.ReactNode, container: UiNode) {
  const root = createRoot(container);
  root.render(element);
  return root;
}
