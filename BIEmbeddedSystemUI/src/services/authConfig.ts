import { PublicClientApplication, type Configuration, type PopupRequest } from "@azure/msal-browser";

export const msalConfig: Configuration = {
  auth: {
    clientId: "dc27fe6d-6926-4286-8b65-e613bcd60e9e", // 👈 From Azure AD App Registration
    authority: "https://login.microsoftonline.com/1a243c58-e262-4bf3-8a97-08e2b733f880",
    redirectUri: "http://localhost:5173",
  },
  cache: {
    cacheLocation: "localStorage",// "sessionStorage",
    storeAuthStateInCookie: false,
  },
};

// 👇 Define the scopes for your API
export const loginRequest: PopupRequest = {
  // scopes: ["api://dc27fe6d-6926-4286-8b65-e613bcd60e9e"],
  scopes: ["api://dc27fe6d-6926-4286-8b65-e613bcd60e9e/Report.Read"],
  // loginHint: window.localStorage.getItem("lastLoginHint") || undefined
  //scopes: ["user.read"],
};
// 👇 Export single MSAL instance for app
export const msalInstance = new PublicClientApplication(msalConfig);