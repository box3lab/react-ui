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

  return {
    render(element: React.ReactNode) {
      reconciler.updateContainer(element, root, null, () => null);
    },
  };
}

export function render(element: React.ReactNode, container: UiNode) {
  const root = createRoot(container);
  root.render(element);
  return root;
}
