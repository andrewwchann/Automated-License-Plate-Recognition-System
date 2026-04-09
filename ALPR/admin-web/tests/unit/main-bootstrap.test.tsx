describe("main bootstrap", () => {
  it("mounts the app into #root", async () => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';

    const render = vi.fn();
    const createRoot = vi.fn(() => ({ render }));

    vi.doMock("react-dom/client", () => ({
      default: { createRoot },
      createRoot,
    }));
    vi.doMock("../../src/routes", () => ({
      AppRoutes: () => <div>Routes</div>,
    }));

    await import("../../src/main");

    expect(createRoot).toHaveBeenCalledWith(document.getElementById("root"));
    expect(render).toHaveBeenCalledTimes(1);
  });
});
