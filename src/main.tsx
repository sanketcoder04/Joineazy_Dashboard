import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppProvider } from "./context/AppProvider";
import "./index.css";
import { appTheme } from "./config/theme";
import ConfigProvider from "antd/es/config-provider";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProvider>
      <ConfigProvider theme={appTheme}>
        <App />
      </ConfigProvider>
    </AppProvider>
  </React.StrictMode>,
);
