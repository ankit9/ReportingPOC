// import { Routes, Route } from 'react-router-dom';
// import Home from '../pages/Home';
// import About from '../pages/About';
// import NotFound from '../pages/NotFound';
// import Mapping from '@/pages/Mapping';
// import Source from '@/pages/Source';
// import UpdateMapping from '@/pages/UpdateMapping';

// import AdvanceRule from '@/pages/AdvanceRule';
// import Rule from '@/pages/Rule';
// import RoleManager from '@/pages/RoleManage';
// function AppRoutes() {
//   return (
//     <Routes>
//       <Route path="/" element={<Home />} />
//       <Route path="/about" element={<About />} />
//       <Route path="/source" element={<Source />} />
//       <Route path="/updateMapping" element={<UpdateMapping />} />
//       <Route path="/mapping/:tableName" element={<Mapping />} />
//       <Route path="/mapping" element={<Mapping />} />
//       <Route path='roleManagement' element={<RoleManager />} />
//       <Route path='/Rule' element={<Rule/>}/>
//       <Route path='/advanceRule' element={<AdvanceRule/>}/>

//       <Route path="*" element={<NotFound />} />
//     </Routes>
//   );
// }

// export default AppRoutes;
import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Reports from "../pages/Reports";
import Admin from "../pages/Admin";
import Useraccess from "../pages/UserMangement";
import NotFound from "../pages/NotFound";
import ErrorPage from "../pages/ErrorPage";


const AppRoutes: React.FC = () => {
  // In real app, get these from Redux/Auth Context
  // const isAuthenticated = true; // Replace with auth state
  // const userRole = "Admin"; // Replace with logged-in user role

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/report/:reportId/:navId" element={<Reports />} />
      <Route path="/report/:reportId" element={<Reports />} />
      <Route path="/useraccess" element={<Useraccess />} />
      <Route path="/about" element={<About />} />
      <Route path="/report" element={<Reports />} />
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/admin" element={<Admin />}></Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
