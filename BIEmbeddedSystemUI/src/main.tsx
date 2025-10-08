import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css'; // Make sure this includes the Tailwind CSS
import { Provider } from 'react-redux';
import { store } from './store/store';

// import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import {  msalInstance } from "./services/authConfig";

// const msalInstance = new PublicClientApplication(msalConfig);
// ReactDOM.createRoot(document.getElementById('root')!).render(
//   <Provider store={store}>
//     <React.StrictMode>
//       <MsalProvider instance={msalInstance}>
//         <BrowserRouter>
//           <App />
//         </BrowserRouter>
//       </MsalProvider>
//     </React.StrictMode>
//   </Provider>
// );

async function init() {
  
  await msalInstance.initialize(); // 🔑 must await this before using MSAL

  const root = ReactDOM.createRoot(document.getElementById("root")!);
  root.render(
    <Provider store={store}>
      <React.StrictMode>
        
        <MsalProvider instance={msalInstance}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </MsalProvider>
      </React.StrictMode>
    </Provider>
  );
}

init();