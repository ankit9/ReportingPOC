import { Link } from 'react-router-dom';
import ThemeToggle from '../ThemeToggle';
import '../style/HeadreMenu.css'
import { getHeader } from '../services/LakeHouseService';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store/store';
import { getMenuInfoByUserRole, getReportListAsync, getUserInfoByEmailAsync } from '@/services/ReportService';
import { setNavigatorItems, setReportInfo, setReportLists, setUserInfo } from '@/store/reportStore';
import UserInfo from './UserInfo';
import { useMsal } from "@azure/msal-react";
import { resolveIcon } from './utils';


interface HeaderMenuProps {
  darkTheme: boolean;
  toggleTheme: () => void;
}
// const Navbar: React.FC<HeaderMenuProps> = ({ darkTheme }) => (

const Navbar: React.FC<HeaderMenuProps> = ({ darkTheme, toggleTheme }) => {


  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [header, setHeader] = useState<any>({});
  const [reportList, setReportList] = useState<any[]>([]);
  const [userList, setUserList] = useState<any[]>([]);
  const [baseMenuConfig, setBaseMenuConfig] = useState<any[]>([]);
  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  // const [token, setToken] = useState<string | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { accounts } = useMsal();
  const user = accounts[0];

  //console.log("User Info:", user);

  useEffect(() => {
    // const fetchToken = async () => {
    //   if (accounts.length === 0) return;

    //   try {
    //     const response = await instance.acquireTokenSilent({
    //       scopes: ["https://analysis.windows.net/powerbi/api/.default"],
    //       account: accounts[0],
    //     });
    //     setToken(response.accessToken);

    //   } catch (error) {
    //     console.warn("Silent token fetch failed, trying popup:", error);

    //     try {
    //       const response = await instance.acquireTokenPopup({
    //         scopes: ["https://analysis.windows.net/powerbi/api/.default"],
    //       });
    //       setToken(response.accessToken);
    //     } catch (popupError) {
    //       console.error("Popup token fetch failed:", popupError);
    //     }
    //   }
    // };

    // fetchToken();

    const fetchHeader = async () => {
      try {

        const role = user?.idTokenClaims?.roles
        await getNavigationDetials(role || []);

        const result = await getHeader();
        setHeader(result);
        const reportLists = await getReportListAsync();
        setReportList(reportLists);
        dispatch(setReportLists(reportLists));
        const resUserInfo = await getUserInfoByEmailAsync(user?.username || '');
        setUserList(resUserInfo);
        dispatch(setUserInfo(resUserInfo));
      } catch (err) {
        console.error("Error:", err);
      }
    };

    fetchHeader();
  }, []);
  interface NavItem {
    icon?: string;
    label: string;
    path: string;
    allowedRoles: string[];
    children?: NavItem[];
    reportId?: string;
    parentItem?: string;
    navId?: string;
  }

  const transformNavItems = (items: any[]): NavItem[] => {

    return items.map((item) => ({
      label: item.label,
      icon: item.icon,
      path: item.reportId ? `/report/${item.reportId}/${item.navId}` : "#",
      allowedRoles: [item.allowedRoles],
      reportId: item.reportId,
      parentItem: item.parentItem,
      // Only add children if the array exists and has items
      ...(item.children && item.children.length > 0
        ? { children: transformNavItems(item.children) }
        : {}),
    }));
  };



  const getNavigationDetials = async (role: any) => {
    const apiItems = await getMenuInfoByUserRole(role || []);

    dispatch(setNavigatorItems(apiItems));

    const itemMap: Record<string, any> = {};
    apiItems.forEach((item: any) => {
      itemMap[item.id] = {
        navId: item.id,
        icon: item.icon,
        label: item.name,
        path: item.icon,
        allowedRoles: item.group,
        reportId: item.reportId,
        children: [],
        parentItem: item.parentItem
      };
    });


    const tree: NavItem[] = [];

    // Build parent-child hierarchy
    apiItems.forEach((item: any) => {
      if (
        item.parentItem &&                       // must have a parent
        item.parentItem !== "main" &&            // skip "main" → top-level
        itemMap[item.parentItem]                 // ensure parent exists
      ) {
        itemMap[item.parentItem].children?.push(itemMap[item.id]);
      } else {
        tree.push(itemMap[item.id]); // root item
      }
    });
    console.log("tree..", tree);
    setBaseMenuConfig(tree);

  }
  // Set the lakehouse name in the Redux store
  // dispatch(setLakeHouseName(header['lakehouse']));

  const userRole = user.idTokenClaims?.roles || [];;// header['userRole']; // Example: "Admin", "User", "Approve"


  //  const allowedRoles = ["Data_Plexus_Read.Read"];
  // const baseMenu: NavItem[] = baseMenuConfig.map((item) => {
  //   debugger
  //   if (item.children.length > 0) {
  //     return {
  //       label: item.label,
  //       path: "/" + item.label.toLowerCase(),
  //       allowedRoles: [item.allowedRoles],
  //       children: item.children.map((report: any) => ({
  //         label: report.name,
  //         path: '/' + report.label.toLowerCase() + '/' + `${report.reportId || ''}`,
  //         allowedRoles: [report.allowedRoles],
  //       })),
  //     };
  //   } else {
  //     return {
  //       label: item.label,
  //       path: "/" + item.label.toLowerCase(),
  //       allowedRoles: item.label.toLowerCase(), // default role      
  //     };
  //   }
  // });

  const navItems: NavItem[] = [
    { icon: "Dashboard", label: "Dashboard", path: "/", allowedRoles: ["Data_Plexus_Read.Read"] },
    {
      icon: "Report",
      label: "Report",
      path: "/report",
      allowedRoles: ["Data_Plexus_Read.Read"],
      children: [
        ...reportList.map((report: any) => ({
          label: report.name,
          path: `/report/${report.id}`, // Example path with reportId
          allowedRoles: ["Data_Plexus_Read.Read"], // or per report config
        })),

      ]

    },
    { icon: "Home", label: "About", path: "/about", allowedRoles: ["Data_Plexus_Read.Read"] },
    {
      icon: "Settings", label: "Admin", path: "/admin", allowedRoles: ["Data_Plexus_Admin.Read"],
      children: [
        { icon: "Settings", label: "Navigation", path: "/admin", allowedRoles: ["Data_Plexus_Admin.Read"] },
        { icon: "Settings", label: "User Access", path: "/useraccess", allowedRoles: ["Data_Plexus_Admin.Read"] },
      ]
    },
    { icon: "Logout", label: "Logout", path: "#", allowedRoles: ["admin"] },
    ...transformNavItems(baseMenuConfig),
  ];

  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

  const toggleSubMenu = (label: string) => {
    setOpenSubMenu(prev => (prev === label ? null : label));
  };
  return (
    <div>
      <header className={`header-menu ${darkTheme ? 'header light' : 'header dark'}`}>
        <div className="header-left">
          <button className={`menu-btn ${darkTheme ? 'm-dark' : 'm-light'}`} onClick={toggleSidebar}>
            &#9776;
          </button>

          <span className="logo-text">ITC Power BI Embedded System ({header['lakehouse']})</span>
        </div>

        <div className="header-right">
          <ThemeToggle dark={darkTheme} toggleTheme={toggleTheme} />
          <UserInfo />
        </div>
      </header>

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <button className="close-btn" onClick={toggleSidebar}>&times;</button>
        <ul>
          {
            navItems
              .filter(item => item.allowedRoles.some(role => userRole?.includes(role)))
              .map(item => (

                <li key={item.path}>
                  {item.children ? (
                    <>
                      <a className="submenu-toggle" onClick={() => toggleSubMenu(item.label)}>
                        {item.icon ? React.createElement(resolveIcon(item.icon)) : null} {item.label}
                      </a>
                      <ul className={`submenu ${openSubMenu === item.label ? 'open' : ''}`}>
                        {item.children
                          .filter(sub => sub.allowedRoles.filter(role => userRole?.includes(role)))
                          .map(sub => (
                            <li key={sub.path}>
                              <Link to={sub.path}>  {sub.icon ? React.createElement(resolveIcon(sub.icon)) : null} {sub.label}</Link>
                            </li>
                          ))}
                      </ul>
                    </>
                  ) : (
                    <Link to={item.path}>  {item.icon ? React.createElement(resolveIcon(item.icon)) : null} {item.label}</Link>
                  )}
                </li>
              ))}
        </ul>

      </aside>
      {sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}
    </div>
  );
}
export default Navbar;

