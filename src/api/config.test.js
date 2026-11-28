describe("backend configuration", () => {
  const originalUrl = process.env.REACT_APP_API_URL;

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env.REACT_APP_API_URL;
    } else {
      process.env.REACT_APP_API_URL = originalUrl;
    }
    jest.resetModules();
  });

  it("uses the configured backend for API requests and relative images", () => {
    process.env.REACT_APP_API_URL = "https://pizza.onrender.com/";
    jest.resetModules();
    const { getImageUrl } = require("./config");
    const axiosService = require("./axiosService").default;

    expect(axiosService.defaults.baseURL).toBe("https://pizza.onrender.com/api");
    expect(getImageUrl("/img/pizza.jpg")).toBe("https://pizza.onrender.com/img/pizza.jpg");
    expect(getImageUrl("img/pizza.jpg")).toBe("https://pizza.onrender.com/img/pizza.jpg");
  });

  it("preserves absolute and missing image URLs", () => {
    const { getImageUrl } = require("./config");

    expect(getImageUrl("https://example.com/pizza.jpg")).toBe("https://example.com/pizza.jpg");
    expect(getImageUrl("//example.com/pizza.jpg")).toBe("//example.com/pizza.jpg");
    expect(getImageUrl(undefined)).toBeUndefined();
    expect(getImageUrl("")).toBe("");
  });

  it("defaults to the local backend", () => {
    delete process.env.REACT_APP_API_URL;
    jest.resetModules();
    const { getImageUrl } = require("./config");
    const axiosService = require("./axiosService").default;

    expect(axiosService.defaults.baseURL).toBe("http://localhost:5000/api");
    expect(getImageUrl("/img/pizza.jpg")).toBe("http://localhost:5000/img/pizza.jpg");
  });
});
