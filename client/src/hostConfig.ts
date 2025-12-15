type Type = 'Box' | 'Text' | 'Image' | 'Input' | 'ScrollBox';
type Props = Record<string, unknown>;
type Container = UiScreen;
type Instance = UiElement;
type TextInstance = never;
type PublicInstance = Instance;
type HostContext = object;
type UpdatePayload = Record<string, unknown> | null;

// Ui 事件处理函数类型（这里不关心具体 UiEvent 泛型，只要是函数即可）
type UiEventHandler = (event: unknown) => void;

// UiNode.events 的最小能力描述，用于类型约束，避免使用 any
interface UiNodeEventsHost {
  on?<K extends string>(type: K, listener: UiEventHandler): void;
  off?<K extends string>(type: K, listener: UiEventHandler): void;
  remove?<K extends string>(type: K, listener: UiEventHandler): void;
}

// 生命周期回调类型
type LifecycleHandler = (node: UiNode) => void;

// 保存每个节点的生命周期回调
const nodeLifecycleCallbacks = new WeakMap<
  UiNode,
  { onMount?: LifecycleHandler; onUnmount?: LifecycleHandler }
>();

// 记录已经触发过 onMount 的节点，避免重复调用
const mountedNodes = new WeakSet<UiNode>();

// 辅助：处理 Coord2（position / size）
function applyCoordProperty(nodeCoord: Coord2, styleCoord: Coord2) {
  if (!styleCoord) {
    return;
  }

  // 处理偏移
  if (styleCoord.offset) {
    if (typeof styleCoord.offset.copy === 'function') {
      nodeCoord.offset.copy(styleCoord.offset);
    } else if (typeof styleCoord.offset === 'object') {
      nodeCoord.offset.x = styleCoord.offset.x ?? nodeCoord.offset.x;
      nodeCoord.offset.y = styleCoord.offset.y ?? nodeCoord.offset.y;
    }
  }

  // 处理缩放
  if (styleCoord.scale) {
    if (typeof styleCoord.scale.copy === 'function') {
      nodeCoord.scale.copy(styleCoord.scale);
    } else if (typeof styleCoord.scale === 'object') {
      nodeCoord.scale.x = styleCoord.scale.x ?? nodeCoord.scale.x;
      nodeCoord.scale.y = styleCoord.scale.y ?? nodeCoord.scale.y;
    }
  }
}

// 事件处理器缓存：用于在更新时解绑旧的监听器
const nodeEventHandlers = new WeakMap<UiNode, Record<string, UiEventHandler>>();

// React 风格事件名到底层 UI 事件名的映射
const eventNameMap: Record<string, string> = {
  onClick: 'pointerdown',
  onMouseDown: 'pointerdown',
  onMouseUp: 'pointerup',
  onFocus: 'focus',
  onBlur: 'blur',
  onLoad: 'load',
};

// 辅助：处理颜色 Vec3（xxxColor）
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

function applyProps(
  instance: Instance,
  _oldProps: Props,
  newProps: Props
): void {
  const target = instance as unknown as Record<string, unknown>;

  // 1. 先单独处理 style
  const styleProp = newProps.style;
  if (styleProp && typeof styleProp === 'object') {
    const style = styleProp as Record<string, unknown>;

    // 先处理 position / size 这类复合属性
    if (style.position && 'position' in (instance as UiRenderable)) {
      applyCoordProperty(
        (instance as UiRenderable).position,
        style.position as Coord2
      );
    }

    if (style.size && 'size' in (instance as UiRenderable)) {
      applyCoordProperty((instance as UiRenderable).size, style.size as Coord2);
    }

    // 处理其余样式字段
    for (const styleKey in style) {
      const styleValue = style[styleKey];

      // 已在上面单独处理
      if (styleKey === 'position' || styleKey === 'size') {
        continue;
      }

      // 如果实例上没有这个字段，跳过
      if (!(styleKey in target)) {
        continue;
      }

      const targetField = target[styleKey];

      if (styleValue && typeof styleValue === 'object') {
        // 颜色属性：xxxColor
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
          // 具有 copy 方法的对象（Vec2 / Vec3 等）
          (targetField as Vec3).copy(styleValue as Vec3);
        } else if (targetField && typeof targetField === 'object') {
          // 其他对象，做浅合并
          Object.assign(targetField, styleValue);
        } else {
          // 否则直接赋值
          target[styleKey] = styleValue;
        }
      } else {
        // 简单类型直接赋值
        target[styleKey] = styleValue;
      }
    }
  }

  // 2. 再处理除 style 以外的普通 props
  for (const key in newProps) {
    if (key === 'style' || key === 'children' || key === 'ref') {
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

  // 3. 处理事件 props（onClick / onMouseDown / onMouseUp）
  const node = instance as UiNode;
  const eventsHost = (node as unknown as { events?: UiNodeEventsHost }).events;

  if (eventsHost && typeof eventsHost === 'object') {
    // 先解绑旧的事件监听器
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

  // 4. 处理生命周期回调（onMount / onUnmount）
  const lifecycle: {
    onMount?: LifecycleHandler;
    onUnmount?: LifecycleHandler;
  } = nodeLifecycleCallbacks.get(node) ?? {};

  if (typeof newProps.onMount === 'function') {
    lifecycle.onMount = newProps.onMount as LifecycleHandler;
  }

  if (typeof newProps.onUnmount === 'function') {
    lifecycle.onUnmount = newProps.onUnmount as LifecycleHandler;
  }

  if (lifecycle.onMount || lifecycle.onUnmount) {
    nodeLifecycleCallbacks.set(node, lifecycle);
  }

  // 首次挂载后异步触发 onMount，避免在尚未完全挂载时执行用户回调
  if (!mountedNodes.has(node) && lifecycle.onMount) {
    mountedNodes.add(node);
    const { onMount } = lifecycle;
    setTimeout(() => {
      // 确保节点仍然挂在树上再调用回调
      if (node.parent && onMount) {
        onMount(node);
      }
    }, 0);
  }
}

// 辅助：执行 onUnmount 并清理生命周期相关状态
function callUnmountLifecycle(node: UiNode): void {
  const lifecycle = nodeLifecycleCallbacks.get(node);
  if (lifecycle?.onUnmount) {
    lifecycle.onUnmount(node);
  }

  nodeLifecycleCallbacks.delete(node);
  mountedNodes.delete(node);
  nodeEventHandlers.delete(node);
}

// HostConfig 仅在运行时被 react-reconciler 使用，这里让 TS 按对象字面量推断类型，避免显式 any
const hostConfig = {
  // 标记为基于“变更（mutation）”的渲染器
  supportsMutation: true,

  // 不支持持久化 / 水合能力
  supportsPersistence: false,
  supportsHydration: false,

  // React 18 要求提供的 noTimeout 标记值
  noTimeout: -1,
  // 时间相关能力，给 React 调度使用
  now: Date.now,

  // 定时器调度：React 18 在某些场景会调用这些方法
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

  createTextInstance(): TextInstance {
    throw new Error(
      'Text nodes are not supported; use <Text> component instead.'
    );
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
    applyProps(instance, oldProps, newProps);
  },

  appendChild(parentInstance: Instance, child: Instance): void {
    (child as UiNode).parent = parentInstance;
  },

  insertBefore(
    parentInstance: Instance,
    child: Instance,
    _beforeChild: Instance
  ): void {
    (child as UiNode).parent = parentInstance;
  },

  appendChildToContainer(container: Container, child: Instance): void {
    (child as UiNode).parent = container as unknown as UiNode;
  },

  insertInContainerBefore(
    container: Container,
    child: Instance,
    _beforeChild: Instance
  ): void {
    (child as UiNode).parent = container as unknown as UiNode;
  },

  removeChild(parentInstance: Instance, child: Instance): void {
    callUnmountLifecycle(child as UiNode);
    (child as UiNode).parent = undefined;
  },

  removeChildFromContainer(container: Container, child: Instance): void {
    callUnmountLifecycle(child as UiNode);
    (child as UiNode).parent = undefined;
  },

  clearContainer(container: Container): void {
    const root = container as unknown as UiNode & { children?: UiNode[] };

    if (Array.isArray(root.children)) {
      const children = root.children.slice();
      for (const child of children) {
        callUnmountLifecycle(child);
        (child as UiNode).parent = undefined;
      }
    }
  },

  detachDeletedInstance(_instance: Instance): void {},

  prepareForCommit(): unknown {
    return null;
  },

  resetAfterCommit(): void {},

  getPublicInstance(instance: Instance): PublicInstance {
    return instance;
  },

  commitTextUpdate() {},

  resetTextContent(): void {},

  hideInstance(): void {},
  hideTextInstance(): void {},
  unhideInstance(): void {},
  unhideTextInstance(): void {},
};

export default hostConfig;
