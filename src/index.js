import React from "react"
import ReactDOM from 'react-dom/client';
import App from "./App"
import * as serviceWorker from "./serviceWorker"
import { BrowserRouter } from "react-router-dom"
import "./i18n"
import { Provider } from "react-redux"
import { ToastProvider } from "./hooks/ui/toast.context"
import { ManagementProvider } from "./modules/management/management.context"
import { MembersProvider } from "./modules/members/members.context"
import { EmployeesProvider } from "./modules/employees/employees.context"

import store from "./store"

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <Provider store={store}>
    <ToastProvider>
      <ManagementProvider>
        <MembersProvider>
          <EmployeesProvider>
            <BrowserRouter
              basename={process.env.PUBLIC_URL}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <App />
            </BrowserRouter>
          </EmployeesProvider>
        </MembersProvider>
      </ManagementProvider>
    </ToastProvider>
  </Provider>
);

serviceWorker.unregister()
