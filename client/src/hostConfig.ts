type Type = 'Box' | 'Text' | 'Image' | 'Input' | 'ScrollBox';
type Props = Record<string, unknown>;
type Container = UiScreen;
type Instance = UiElement;
type TextInstance = UiText;
type PublicInstance = Instance;
type HostContext = object;
type UpdatePayload = Record<string, unknown> | null;

type UiEventHandler = (event: unknown) => void;

interface UiNodeEventsHost {
  on?<K extends string>(type: K, listener: UiEventHandler): void;
  off?<K extends string>(type: K, listener: UiEventHandler): void;
  remove?<K extends string>(type: K, listener: UiEventHandler): void;
}

const mountedNodes = new WeakSet<UiNode>();

function attachToParent(child: Instance, parent: Instance | Container): void {
  (child as UiNode).parent = parent as unknown as UiNode;
}

function detachFromParent(node: UiNode): void {
  node.parent = undefined;
}

function applyCoordProperty(nodeCoord: Coord2, styleCoord: Coord2) {
  if (!styleCoord) {
    return;
  }

  if (styleCoord.offset) {
    if (typeof styleCoord.offset.copy === 'function') {
      nodeCoord.offset.copy(styleCoord.offset);
    } else if (typeof styleCoord.offset === 'object') {
      nodeCoord.offset.x = styleCoord.offset.x ?? nodeCoord.offset.x;
      nodeCoord.offset.y = styleCoord.offset.y ?? nodeCoord.offset.y;
    }
  }

  if (styleCoord.scale) {
    if (typeof styleCoord.scale.copy === 'function') {
      nodeCoord.scale.copy(styleCoord.scale);
    } else if (typeof styleCoord.scale === 'object') {
      nodeCoord.scale.x = styleCoord.scale.x ?? nodeCoord.scale.x;
      nodeCoord.scale.y = styleCoord.scale.y ?? nodeCoord.scale.y;
    }
  }
}

const nodeEventHandlers = new WeakMap<UiNode, Record<string, UiEventHandler>>();

const eventNameMap: Record<string, string> = {
  onClick: 'pointerdown',
  onMouseDown: 'pointerdown',
  onMouseUp: 'pointerup',
  onFocus: 'focus',
  onBlur: 'blur',
  onLoad: 'load',
};

function applyColorProperty(nodeColor: Vec3, styleColor: Vec3) {
  if (!styleColor) {
    return;
  }

  if (typeof styleColor.copy === 'function') {
    nodeColor.copy(styleColor);
  } else if (
    typeof styleColor === 'object' &&
    'r' in styleColor &&
    'g' in styleColor &&
    'b' in styleColor
  ) {
    nodeColor.r = styleColor.r;
    nodeColor.g = styleColor.g;
    nodeColor.b = styleColor.b;
  }
}

function updateEventHandlers(instance: Instance, newProps: Props): void {
  const node = instance as UiNode;
  const eventsHost = (node as unknown as { events?: UiNodeEventsHost }).events;

  if (!eventsHost || typeof eventsHost !== 'object') {
    return;
  }

  const prevHandlers = nodeEventHandlers.get(node);
  if (prevHandlers) {
    for (const [eventName, handler] of Object.entries(prevHandlers)) {
      if (typeof eventsHost.off === 'function') {
        eventsHost.off(eventName, handler);
      } else if (typeof eventsHost.remove === 'function') {
        eventsHost.remove(eventName, handler);
      }
    }
  }

  const nextHandlers: Record<string, UiEventHandler> = {};

  for (const key in newProps) {
    if (!key.startsWith('on')) {
      continue;
    }

    const handler = newProps[key];
    if (typeof handler !== 'function') {
      continue;
    }

    const eventName = eventNameMap[key] || key.toLowerCase().substring(2);

    if (typeof eventsHost.on === 'function') {
      eventsHost.on(eventName, handler as UiEventHandler);
      nextHandlers[eventName] = handler as UiEventHandler;
    }
  }

  if (Object.keys(nextHandlers).length > 0) {
    nodeEventHandlers.set(node, nextHandlers);
  } else {
    nodeEventHandlers.delete(node);
  }
}

function applyProps(
  instance: Instance,
  _oldProps: Props,
  newProps: Props
): void {
  const target = instance as unknown as Record<string, unknown>;

  const styleProp = newProps.style;
  if (styleProp && typeof styleProp === 'object') {
    const style = styleProp as Record<string, unknown>;

    if (style.position && 'position' in (instance as UiRenderable)) {
      applyCoordProperty(
        (instance as UiRenderable).position,
        style.position as Coord2
      );
    }

    if (style.size && 'size' in (instance as UiRenderable)) {
      applyCoordProperty((instance as UiRenderable).size, style.size as Coord2);
    }

    for (const styleKey in style) {
      const styleValue = style[styleKey];

      if (styleKey === 'position' || styleKey === 'size') {
        continue;
      }

      if (!(styleKey in target)) {
        continue;
      }

      const targetField = target[styleKey];

      if (styleValue && typeof styleValue === 'object') {
        if (
          styleKey.toLowerCase().includes('color') &&
          typeof targetField === 'object'
        ) {
          applyColorProperty(targetField as Vec3, styleValue as Vec3);
        } else if (
          targetField &&
          typeof targetField === 'object' &&
          typeof (targetField as Vec3).copy === 'function'
        ) {
          (targetField as Vec3).copy(styleValue as Vec3);
        } else if (targetField && typeof targetField === 'object') {
          Object.assign(targetField, styleValue);
        } else {
          target[styleKey] = styleValue;
        }
      } else {
        target[styleKey] = styleValue;
      }
    }
  }

  for (const key in newProps) {
    if (
      key === 'style' ||
      key === 'children' ||
      key === 'ref' ||
      key === 'className'
    ) {
      continue;
    }
    if (key.startsWith('on')) {
      continue;
    }

    const value = newProps[key];

    if (key in target) {
      target[key] = value;
    }
  }
  updateEventHandlers(instance, newProps);
}

function callUnmountLifecycle(node: UiNode): void {
  mountedNodes.delete(node);
  nodeEventHandlers.delete(node);
}

const hostConfig = {
  supportsMutation: true,

  supportsPersistence: false,
  supportsHydration: false,

  noTimeout: -1,
  now: Date.now,

  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,

  getRootHostContext(): HostContext {
    return {};
  },

  getChildHostContext(parentHostContext: HostContext): HostContext {
    return parentHostContext;
  },

  shouldSetTextContent(): boolean {
    return false;
  },

  createInstance(type: Type, props: Props): Instance {
    console.log(`[react-ui] createInstance: ${type}`, props);
    let node: UiElement;
    switch (type) {
      case 'Box':
        node = UiBox.create();
        break;
      case 'Text':
        node = UiText.create();
        break;
      case 'Image':
        node = UiImage.create();
        break;
      case 'Input':
        node = UiInput.create();
        break;
      case 'ScrollBox':
        node = UiScrollBox.create();
        break;
      default:
        throw new Error(`Unknown type: ${type}`);
    }

    applyProps(node, {}, props);
    return node;
  },

  createTextInstance(text: string): TextInstance {
    console.log(`[react-ui] createTextInstance: "${text}"`);
    const node: UiText = UiText.create();
    node.textContent = text;
    if (node.size) {
      const { offset } = node.size;
      const { scale } = node.size;

      if (offset) {
        offset.copy(Vec2.create({ x: 0, y: 0 }));
      }

      if (scale) {
        scale.copy(Vec2.create({ x: 1, y: 1 }));
      }
    }
    applyProps(node, {}, { textContent: text });
    return node;
  },

  appendInitialChild(parentInstance: Instance, child: Instance): void {
    (child as UiNode).parent = parentInstance;
  },

  finalizeInitialChildren(): boolean {
    return false;
  },

  prepareUpdate(
    instance: Instance,
    type: Type,
    oldProps: Props,
    newProps: Props
  ): UpdatePayload {
    return newProps;
  },

  commitUpdate(
    instance: Instance,
    updatePayload: UpdatePayload,
    _type: Type,
    oldProps: Props,
    newProps: Props
  ): void {
    if (!updatePayload) {
      return;
    }
    console.log(`[react-ui] commitUpdate`, instance, newProps);
    applyProps(instance, oldProps, newProps);
  },

  appendChild(parentInstance: Instance, child: Instance): void {
    console.log(`[react-ui] appendChild`, child, '-> parent:', parentInstance);
    attachToParent(child, parentInstance);
  },

  insertBefore(parentInstance: Instance, child: Instance): void {
    console.log(`[react-ui] insertBefore`, child, '-> parent:', parentInstance);
    attachToParent(child, parentInstance);
  },

  appendChildToContainer(container: Container, child: Instance): void {
    console.log(`[react-ui] appendChildToContainer`, child, '-> container:', container);
    attachToParent(child, container);
  },

  insertInContainerBefore(container: Container, child: Instance): void {
    console.log(`[react-ui] insertInContainerBefore`, child, '-> container:', container);
    attachToParent(child, container);
  },

  removeChild(parentInstance: Instance, child: Instance): void {
    console.log(`[react-ui] removeChild`, child);
    callUnmountLifecycle(child as UiNode);
    detachFromParent(child as UiNode);
  },

  removeChildFromContainer(container: Container, child: Instance): void {
    console.log(`[react-ui] removeChildFromContainer`, child);
    callUnmountLifecycle(child as UiNode);
    detachFromParent(child as UiNode);
  },

  clearContainer(container: Container): void {
    const root = container as unknown as UiNode & { children?: UiNode[] };

    if (Array.isArray(root.children)) {
      const children = root.children.slice();
      for (const child of children) {
        callUnmountLifecycle(child);
        detachFromParent(child);
      }
    }
  },

  detachDeletedInstance(instance: Instance): void {
    const node = instance as UiNode;
    callUnmountLifecycle(node);
    detachFromParent(node);
  },

  prepareForCommit(): unknown {
    return null;
  },

  resetAfterCommit(): void {},

  getPublicInstance(instance: Instance): PublicInstance {
    return instance;
  },

  commitTextUpdate(
    textInstance: TextInstance,
    _oldText: string,
    newText: string
  ): void {
    console.log(`[react-ui] commitTextUpdate: "${newText}"`);
    (textInstance as UiText).textContent = newText;
  },

  resetTextContent(instance: Instance): void {
    const node = instance as UiNode & { textContent?: string };
    if ('textContent' in node) {
      node.textContent = '';
    }
  },

  hideInstance(instance: Instance): void {
    console.log(`[react-ui] hideInstance`, instance);
    (instance as UiRenderable).visible = false;
  },

  hideTextInstance(textInstance: TextInstance): void {
    console.log(`[react-ui] hideTextInstance`, textInstance);
    (textInstance as UiRenderable).visible = false;
  },

  unhideInstance(instance: Instance): void {
    console.log(`[react-ui] unhideInstance`, instance);
    (instance as UiRenderable).visible = true;
  },

  unhideTextInstance(textInstance: TextInstance): void {
    console.log(`[react-ui] unhideTextInstance`, textInstance);
    (textInstance as UiRenderable).visible = true;
  },
};

export default hostConfig;
