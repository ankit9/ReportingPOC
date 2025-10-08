import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';
import Loader from './components/Loader';
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "./services/authConfig";

const App: React.FC = () => {
  const { instance, accounts } = useMsal();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Theme setup
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    // Apply theme
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  useEffect(() => {
    const checkLogin = async () => {
      // ✅ If already signed in
      if (accounts && accounts.length > 0) {
        setIsAuthenticated(true);
        return;
      }

      try {
        // Try silent login
        await instance.ssoSilent({
          ...loginRequest,
          loginHint: accounts[0]?.username || undefined,
        });
        setIsAuthenticated(true);
      } catch (error: any) {
        console.warn("Silent login failed:", error);

        // ✅ Redirect for any interaction-required errors
        if (
          error.errorCode === "interaction_required" ||
          error.errorCode === "login_required" ||
          error.errorCode === "no_tokens_found"
        ) {
          instance.loginRedirect(loginRequest);
        }
      }
    };

    if (!isAuthenticated) {
      checkLogin();
    }
  }, [accounts, instance, isAuthenticated]);

  const toggleTheme = () => setDark(prev => !prev);

  if (!isAuthenticated) {
    return <p style={{ textAlign: "center", marginTop: "20%" }}>🔑 Signing you in...</p>;
  }

  return (
    <div>
      <Navbar darkTheme={dark} toggleTheme={toggleTheme} />
      <Loader />
      <AppRoutes />
    </div>
  );
};

export default App;



// import React, { useEffect, useState } from 'react';
// import Navbar from './components/Navbar';
// import AppRoutes from './routes/AppRoutes';
// import Loader from './components/Loader';
// import { useMsal } from "@azure/msal-react";
// import { loginRequest } from "./services/authConfig";

// const App: React.FC = () => {
//   const { instance, accounts } = useMsal();
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   // Theme setup
//   const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
//   // Skip login check on error page
//   // const currentPath = window.location.pathname;
//   // if (currentPath === "/error") return null;
//   //debugger
//   // useEffect(() => {

//   //   const checkLogin = async () => {     
//   //     if (accounts.length > 0) {
//   //       setIsAuthenticated(true);
//   //     } else {
//   //       try {
//   //         // Try silent login first
//   //         await instance.ssoSilent(loginRequest);
//   //         setIsAuthenticated(true);
//   //       } catch (error) {

//   //         console.error("Login failed:", error);
//   //         instance.loginRedirect(loginRequest);
//   //         // Redirect to error page
//   //         //window.location.replace("/error");
//   //       }
//   //     }
//   //   };

//   //   checkLogin();
//   // }, [accounts, instance]);

//   useEffect(() => {
//     const checkLogin = async () => {
//       if (accounts.length > 0) {
//         setIsAuthenticated(true);
//         return;
//       }

//       try {
//         // Try silent login (requires login_hint or sid in loginRequest)
//         await instance.ssoSilent(loginRequest);
//         setIsAuthenticated(true);
//       } catch (error) {
//         console.error("Silent login failed:", error);

//         // Avoid infinite redirect loop
//         if (typeof error === "object" && error !== null && "errorCode" in error && (error as any).errorCode === "interaction_required") {
//           instance.loginRedirect(loginRequest);
//         }
//       }
//     };

//     checkLogin();
//   }, [accounts, instance, loginRequest]);
//   //  const { instance } = useMsal();

//   // useEffect(() => {
//   //   const checkLogin = async () => {
//   //     try {
//   //       const response = await instance.ssoSilent({
//   //         scopes: ["user.read"],
//   //       });
//   //       console.log("SSO success:", response);
//   //     } catch (error) {
//   //       console.error("SSO failed:", error);
//   //     }
//   //   };

//   //   checkLogin();
//   // }, [instance]);
//   // Call API example
//   // const callApi = async () => {
//   //   if (accounts.length === 0) return;

//   //   const response = await instance.acquireTokenSilent({
//   //     ...loginRequest,
//   //     account: accounts[0],
//   //   });

//   //   const apiResponse = await fetch("https://localhost:5001/weatherforecast", {
//   //     headers: {
//   //       Authorization: `Bearer ${response.accessToken}`,
//   //     },
//   //   });

//   //   console.log(await apiResponse.json());
//   // };



//   useEffect(() => {
//     const root = document.documentElement;
//     if (dark) {
//       root.classList.add('dark');
//       localStorage.setItem('theme', 'dark');
//     } else {
//       root.classList.remove('dark');
//       localStorage.setItem('theme', 'light');
//     }
//   }, [dark]);

//   const toggleTheme = () => setDark(prev => !prev);
//   if (!isAuthenticated) {
//     // Hide all UI until login is done
//     return <p style={{ textAlign: "center", marginTop: "20%" }}>🔑 Signing you in...</p>;
//   }

//   return (
//     <div>
//       {/* <h2>Welcome {accounts[0]?.username}</h2> */}

//       <Navbar darkTheme={dark} toggleTheme={toggleTheme} />
//       <Loader />
//       <AppRoutes />
//     </div>
//   );
// };

// export default App;
