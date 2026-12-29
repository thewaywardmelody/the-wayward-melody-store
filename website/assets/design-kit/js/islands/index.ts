export type Island = (element: HTMLElement) => void | (() => void);
type Run = () => Promise<unknown>;
type Moment = (element: HTMLElement, run: Run) => void;
type Load = (name: string) => Promise<{ default: Island }>;

const moments: Record<string, Moment> = {
  idle: (_, run) => void (window.requestIdleCallback ?? window.setTimeout)(() => void run()),
  visible: (element, run) => {
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watcher.disconnect();
      void run();
    });
    watcher.observe(element);
  },
  click: (element, run) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      void run().then(() => element.click());
    }, { capture: true, once: true });
  },
};

export const say = (message: string): void => {
  const line = document.querySelector<HTMLElement>("[data-quiz-status]");
  if (!line) return;
  line.textContent = message;
  line.hidden = message === "";
};

export const start = (elements: Iterable<HTMLElement>, load: Load, when: Record<string, Moment> = moments): void => {
  for (const element of elements) {
    const run = () => load(element.dataset.island ?? "").then(({ default: island }) => island(element));
    (when[element.dataset.load ?? "idle"] ?? when.idle)?.(element, run);
  }
};

export const boot = (built: Record<string, Island> = {}): void => {
  const urls = JSON.parse(document.querySelector("[data-islands]")?.textContent || "{}") as Record<string, string>;
  const none = { default: () => {} };
  start(document.querySelectorAll<HTMLElement>("[data-island]"), (name) => {
    if (built[name]) return Promise.resolve({ default: built[name] });
    return urls[name] ? import(urls[name]) : Promise.resolve(none);
  });
};

const isLoop = (animation: Animation): boolean => "animationName" in animation || "transitionProperty" in animation;

export const rest = (hosts: Iterable<Element>): (() => void) => {
  const list = [...hosts];
  const away = new Set<Element>();
  const paused = new Map<Element, Set<Animation>>();
  const pause = (host: Element): void => {
    const held = paused.get(host) ?? new Set<Animation>();
    for (const animation of host.getAnimations?.({ subtree: true }) ?? []) {
      if (animation.playState !== "running" || isLoop(animation)) continue;
      animation.pause();
      held.add(animation);
    }
    paused.set(host, held);
  };
  const wake = (host: Element): void => {
    paused.get(host)?.forEach((animation) => animation.play());
    paused.delete(host);
  };
  const paint = (host: Element): void => {
    const still = document.hidden || away.has(host);
    host.toggleAttribute("data-resting", still);
    (still ? pause : wake)(host);
  };
  const watcher = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) away.delete(target);
      else away.add(target);
      paint(target);
    }
  }, { rootMargin: "15% 0px" }) : undefined;
  const turn = (): void => list.forEach(paint);
  list.forEach((host) => watcher?.observe(host));
  document.addEventListener("visibilitychange", turn);
  return () => {
    watcher?.disconnect();
    document.removeEventListener("visibilitychange", turn);
  };
};

export const takeTurn = (name: string, time: number): (() => void) | undefined => {
  const root = document.documentElement;
  if (root.dataset.moving) return;
  root.dataset.moving = name;
  const over = (): void => {
    window.clearTimeout(timer);
    if (root.dataset.moving === name) delete root.dataset.moving;
  };
  const timer = window.setTimeout(over, time);
  return over;
};

export const inTurn = (host: Element, name: string, time: number, move: () => void): (() => void) => {
  let over: (() => void) | undefined;
  let timer = 0;
  const attempt = (): void => {
    if (!document.hidden && !host.hasAttribute("data-resting")) over = takeTurn(name, time);
    if (over) move();
    else timer = window.setTimeout(attempt, 400);
  };
  attempt();
  return () => {
    window.clearTimeout(timer);
    over?.();
  };
};

type Work = (...values: never[]) => unknown;
const watcherNames = ["IntersectionObserver", "ResizeObserver", "MutationObserver"] as const;

export const owned = (init: () => void): (() => void) => {
  const undo: (() => void)[] = [];
  const scope = globalThis as unknown as Record<string, any>;
  const within = (work: () => unknown): void => {
    const targets = [scope, document as unknown as Record<string, any>];
    const listening = targets.map((target) => target.addEventListener);
    const later = scope.setTimeout;
    const watching = watcherNames.map((name) => scope[name]);
    const inside = (run: Work) => (...values: never[]) => within(() => run(...values));
    targets.forEach((target, index) => {
      target.addEventListener = (type: string, run: Work, options?: unknown) => {
        const wrapped = inside(run);
        listening[index].call(target, type, wrapped, options);
        undo.push(() => target.removeEventListener(type, wrapped));
      };
    });
    scope.setTimeout = (run: Work, delay?: number) => {
      const id = later.call(scope, inside(run), delay);
      undo.push(() => scope.clearTimeout(id));
      return id;
    };
    watcherNames.forEach((name, index) => {
      const Original = watching[index];
      if (!Original) return;
      scope[name] = class extends Original {
        constructor(run: Work, options?: unknown) {
          super(inside(run), options);
          undo.push(() => this.disconnect());
        }
      };
    });
    try {
      work();
    } finally {
      targets.forEach((target, index) => (target.addEventListener = listening[index]));
      scope.setTimeout = later;
      watcherNames.forEach((name, index) => watching[index] && (scope[name] = watching[index]));
    }
  };
  within(init);
  return () => undo.splice(0).forEach((step) => step());
};

export const tended = (init: () => void, selector: string): Island => () => {
  const release = owned(init);
  const hosts = [...document.querySelectorAll(selector)];
  const wake = rest(hosts);
  return () => {
    wake();
    release();
    for (const host of hosts) host.getAnimations?.({ subtree: true }).forEach((animation) => animation.finish());
  };
};
