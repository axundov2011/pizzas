import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { LocaleProvider } from "./i18n/LocaleContext";
import { AuthProvider } from "./auth/AuthContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <LocaleProvider>
          <AuthProvider><App /></AuthProvider>
        </LocaleProvider>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
