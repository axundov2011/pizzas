import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { LocaleProvider } from "./i18n/LocaleContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <LocaleProvider>
          <App />
        </LocaleProvider>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
