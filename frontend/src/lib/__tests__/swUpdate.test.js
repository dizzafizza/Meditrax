// Service-worker update handshake. The failure modes here are nasty in
// production (a reload loop, or an update that never surfaces), so the
// branch that decides *when* to reload is pinned down explicitly.

function makeEnv({ hasController = true } = {}) {
  const listeners = {};
  const swListeners = {};
  const registration = {
    waiting: null,
    installing: null,
    update: jest.fn(() => Promise.resolve()),
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    fire: (type) => (listeners[type] || []).forEach((fn) => fn()),
  };
  const container = {
    controller: hasController ? {} : null,
    register: jest.fn(() => Promise.resolve(registration)),
    addEventListener: (type, fn) => { (swListeners[type] = swListeners[type] || []).push(fn); },
    removeEventListener: (type, fn) => {
      swListeners[type] = (swListeners[type] || []).filter((f) => f !== fn);
    },
    fire: (type) => (swListeners[type] || []).forEach((fn) => fn()),
  };
  Object.defineProperty(global.navigator, "serviceWorker", { value: container, configurable: true, writable: true });
  const reload = jest.fn();
  delete window.location;
  window.location = { reload };
  return { registration, container, reload };
}

// A worker that has finished installing and is now waiting.
function waitingWorker() {
  return { postMessage: jest.fn(), state: "installed" };
}

afterEach(() => {
  jest.useRealTimers();
  jest.resetModules();
});

describe("registerServiceWorker", () => {
  test("reports a version that was already waiting from a previous visit", async () => {
    const { registration } = makeEnv();
    registration.waiting = waitingWorker();
    const { registerServiceWorker } = require("../swUpdate");
    const onUpdate = jest.fn();
    registerServiceWorker(onUpdate);
    await Promise.resolve(); await Promise.resolve();
    expect(onUpdate).toHaveBeenCalledWith(registration);
  });

  test("reports an update that installs while the app is open", async () => {
    const { registration } = makeEnv();
    const { registerServiceWorker } = require("../swUpdate");
    const onUpdate = jest.fn();
    registerServiceWorker(onUpdate);
    await Promise.resolve(); await Promise.resolve();
    expect(onUpdate).not.toHaveBeenCalled();

    // A new worker installs, then lands in waiting.
    const stateListeners = [];
    registration.installing = { addEventListener: (t, fn) => t === "statechange" && stateListeners.push(fn), state: "installing" };
    registration.fire("updatefound");
    registration.installing.state = "installed";
    registration.waiting = waitingWorker();
    stateListeners.forEach((fn) => fn());
    expect(onUpdate).toHaveBeenCalledWith(registration);
  });

  test("a first-ever install is not reported as an update", async () => {
    // No existing controller => this is the very first registration, not an
    // update, and prompting someone to 'reload for a new version' on their
    // first visit would be nonsense.
    const { registration } = makeEnv({ hasController: false });
    const { registerServiceWorker } = require("../swUpdate");
    const onUpdate = jest.fn();
    registerServiceWorker(onUpdate);
    await Promise.resolve(); await Promise.resolve();

    const stateListeners = [];
    registration.installing = { addEventListener: (t, fn) => t === "statechange" && stateListeners.push(fn), state: "installing" };
    registration.fire("updatefound");
    registration.installing.state = "installed";
    stateListeners.forEach((fn) => fn());
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("controllerchange does NOT reload unless the user accepted an update", async () => {
    // The regression that matters: the controller also changes on a first
    // install, and reloading there is a surprise refresh mid-visit.
    const { container, reload } = makeEnv({ hasController: false });
    const { registerServiceWorker } = require("../swUpdate");
    registerServiceWorker(jest.fn());
    await Promise.resolve(); await Promise.resolve();
    container.fire("controllerchange");
    expect(reload).not.toHaveBeenCalled();
  });

  test("does nothing at all where service workers are unsupported", () => {
    Object.defineProperty(global.navigator, "serviceWorker", { value: undefined, configurable: true, writable: true });
    expect("serviceWorker" in navigator).toBe(true); // present but unusable
    const { registerServiceWorker } = require("../swUpdate");
    expect(() => registerServiceWorker(jest.fn())()).not.toThrow();
  });
});

describe("applyUpdate", () => {
  test("asks the waiting worker to activate, then reloads once it takes over", async () => {
    const { registration, container, reload } = makeEnv();
    registration.waiting = waitingWorker();
    const { registerServiceWorker, applyUpdate } = require("../swUpdate");
    registerServiceWorker(jest.fn());
    await Promise.resolve(); await Promise.resolve();

    applyUpdate(registration);
    expect(registration.waiting.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });
    expect(reload).not.toHaveBeenCalled(); // not until it actually takes control

    container.fire("controllerchange");
    expect(reload).toHaveBeenCalledTimes(1);

    // A second controllerchange must not reload again (reload-loop guard).
    container.fire("controllerchange");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("falls back to reloading if the worker never takes control", async () => {
    jest.useFakeTimers();
    const { registration, reload } = makeEnv();
    registration.waiting = waitingWorker();
    const { registerServiceWorker, applyUpdate } = require("../swUpdate");
    registerServiceWorker(jest.fn());
    await Promise.resolve(); await Promise.resolve();

    applyUpdate(registration);
    expect(reload).not.toHaveBeenCalled();
    jest.advanceTimersByTime(3000);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("is a no-op when nothing is waiting", () => {
    makeEnv();
    const { applyUpdate } = require("../swUpdate");
    expect(() => applyUpdate({ waiting: null })).not.toThrow();
    expect(() => applyUpdate(null)).not.toThrow();
  });
});
