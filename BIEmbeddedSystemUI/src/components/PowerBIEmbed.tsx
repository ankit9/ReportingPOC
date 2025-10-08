// PowerBIEmbed.tsx

import React, { useEffect, useRef, useState } from 'react';

// Import Power BI types
import { models, Report, type IEmbedConfiguration } from 'powerbi-client';
import { getDatasetHistoryAsync, getDatasetRefreshAsync, getReportInfoByNav, getUserInfoByEmailAsync, getReportEmbed } from '@/services/ReportService';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import type { INanavigationItems, IUserAccess } from '@/type/admin';
import { setDatasetId, setUserInfo } from '@/store/reportStore';
import { RefreshIcon, EditIcon, HistoryIcon, MoreVertIcon, DataObjectIcon, ShareIcon, DescriptionIcon, FullscreenIcon,PrintIcon } from "./Icons";
import PopupList from './PopupList';
import { useMsal } from "@azure/msal-react";

interface PowerBIEmbedProps {
    reportId: string;
    navId: string;
}

const PowerBIEmbed: React.FC<PowerBIEmbedProps> = ({ reportId, navId }) => {
    console.log("PowerBIEmbed props:", { reportId, navId });
    const reportRef = useRef<HTMLDivElement>(null);
    const powerbi = (window as any)['powerbi'];

    const [pages, setPages] = useState<{ name: string; displayName: string }[]>([]);

    const dispatch = useDispatch();

    const [open, setOpen] = useState(false);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const reportStore = useSelector(
        (state: RootState) => state.report
    );
    const { instance, accounts } = useMsal();
    const [token, setToken] = useState<string | null>(null);
    const [userList, setUserList] = useState<any[]>([]);
    const [getmasterData, setmasterData] = useState<any>();
    useEffect(() => {
        console.log("User 1" + accounts.length);
        setLoading(true);
        const fetchToken = async () => {
            if (accounts.length === 0) return;

            try {
                const response = await instance.acquireTokenSilent({
                    scopes: ["https://analysis.windows.net/powerbi/api/.default"],
                    account: accounts[0],
                });
                setToken(response.accessToken);
                setLoading(false);
            } catch (error) {
                console.warn("Silent token fetch failed, trying popup:", error);

                try {
                    const response = await instance.acquireTokenPopup({
                        scopes: ["https://analysis.windows.net/powerbi/api/.default"],
                    });
                    setToken(response.accessToken);
                } catch (popupError) {
                    console.error("Popup token fetch failed:", popupError);
                }
            }
        };

        fetchToken();
    }, [instance, accounts, token]);

    useEffect(() => {
        console.log("User 2");
        if (!token) return;// Wait until token is available
        debugger
        //if (!reportId || !navId) 
        console.log("User 3");
        {
            const loadData = async () => {
                debugger
                // Replace 'any' with the correct type if known, e.g., 'any[]' or a specific interface
                let masterData: any;
                let userData: IUserAccess[] = [];
                if (reportStore.reportList.length != 0 || reportStore.navigatorItems.length != 0) {
                    reportStore.navigatorItems.forEach((item: any) => {
                        if (item.id === Number(navId)) {
                            masterData = item;
                            setmasterData(item);
                        }
                    });
                }
                else {
                    masterData = await getReportInfoByNav(navId);
                    setmasterData(masterData);
                }
                console.log(getmasterData)
                if (reportStore.setUserInfo.length == undefined) {
                    const resUserInfo = await getUserInfoByEmailAsync(accounts[0]?.username || '');
                    userData = resUserInfo;
                    setUserList(resUserInfo);
                    dispatch(setUserInfo(resUserInfo));
                    console.log(reportStore.setUserInfo)
                    console.log("User Info from store 1:", userList);
                } else {
                    userData = reportStore.setUserInfo;
                    setUserList(reportStore.setUserInfo);
                    console.log(reportStore.setUserInfo)
                    console.log("User Info from store:", userList);
                }

                if (masterData != "undefined" && userData.length != 0) {
                    try {
                        dispatch(setDatasetId(masterData.datasetId));
                        const reportLoadConfig: IEmbedConfiguration = {
                            type: 'report',
                            tokenType: models.TokenType.Aad,
                            accessToken: token,                        // tokenType: models.TokenType.Embed, // Use Embed token for embedding    // accessToken: embedParams.EmbedToken.Token, // Use the embed token from your backend
                            embedUrl: masterData.embedUrl,
                            permissions: models.Permissions.All,

                            // datasetBinding: {
                            //     // datasetId: masterData.DatasetId,
                            //     paginatedReportBindings: [{
                            //         sourceDatasetId: masterData.sourceDatasetId,//"originalDatasetId",
                            //         targetDatasetId: masterData.targetDatasetId //datasetId,
                            //     }]
                            // },

                            // viewMode: models.ViewMode.View,
                            settings: {
                                //  personalBookmarksEnabled: true,//userList.length > 0 ? userList[0].showBookmark : false,
                                bookmarksPaneEnabled: userData.length > 0 ? userData[0].showBookmark : false,
                                personalBookmarksEnabled: userData.length > 0 ? userData[0].showBookmark : false,
                                //  bookmarksPaneEnabled: true,
                                panes: {
                                    // bookmarks: {
                                    //     visible: true
                                    // }
                                    filters: { visible: masterData.showFilterPane },
                                    pageNavigation: {
                                        visible: masterData.showContentPane,
                                        position: 1
                                    },
                                },
                                // bars: {
                                //     statusBar: { visible: true }
                                // },
                                navContentPaneEnabled: !masterData.showContentPane, //hide the left pane

                                // persistentFiltersEnabled: true,
                                //    bookmarksPaneEnabled: true,
                            },
                        };

                        if (reportRef.current) {
                            const report: Report = powerbi.embed(reportRef.current, reportLoadConfig);

                            report.off('loaded');
                            report.on('loaded', async () => {
                                console.log('Report load successful');

                                console.log("Report loaded ✅");

                                const pages = await report.getPages();
                                console.log("Report pages:", pages.map(p => p.name));
                                // List of pages you want to allow
                                let allowedPages: string | string[] = [];

                                reportStore.navigatorItems.forEach(async (item: any) => {
                                    if (item.reportId === reportId) {
                                        allowedPages = item.reportPageNumber
                                            ? item.reportPageNumber
                                                .split(',')
                                                .map((p: string) => p.trim().replace(/^'|'$/g, "")) // remove leading/trailing single quotes
                                                .filter((p: string) => p !== "")
                                            : [];
                                    }
                                })

                                console.log("Allowed Pages:", reportStore);
                                // const allowedPages = [
                                //     "d9bc23a340eb08ffe20a", "b050e80f6da00cd2e4e9",
                                //     "82199be584b0620988cf"
                                // ];



                                try {
                                    const allPages = await report.getPages();
                                    console.log("Filtered Pages:", allPages);
                                    const filteredPages = allPages
                                        .filter(p => allowedPages.includes(p.name))
                                        .map(p => ({ name: p.name, displayName: p.displayName }));

                                    console.log("Filtered Pages:", filteredPages);
                                    setPages(filteredPages);

                                    const defaultPage = filteredPages.find(p => p.name === allowedPages[1]);
                                    if (defaultPage) {
                                        await report.setPage(defaultPage.name);
                                    }
                                } catch (error) {
                                    console.error("Error loading pages:", error);
                                }


                                //  const pages = await report.getPages();
                                // const targetPage = pages.find(p => p.displayName === pageName);
                                // if (targetPage) {
                                //     await targetPage.setActive();
                                // }



                                // Power BI JS SDK does not support hiding/showing pages via API.
                                // You can only set the active page.
                                // Set the default landing page
                                // const defaultPage = pages.find(p => p.name === "82199be584b0620988cf");
                                // if (defaultPage) {

                                //     //await defaultPage.isActive(0); // 0 = Visible, 1 = Hidden, 2 = Disabled
                                //     await defaultPage.setActive();
                                //     console.log("Set default page:", defaultPage.displayName);
                                // }


                            });

                            report.off('rendered');
                            report.on('rendered', () => {
                                console.log('Report render successful');
                            });

                            report.off('error');
                            report.on('error', (event: any) => {
                                const errorMsg = event.detail;
                                console.error('Power BI Embed Error:', errorMsg);
                            });
                        }


                        //}
                    } catch (err: any) {
                        console.error('Error loading embed info:', err);

                        const errorMessage = err?.response?.data || err.message || 'Unknown error';
                        alert(`Error Details:\n${errorMessage}`);
                    }
                } else {
                    alert("You don't have access to view this report. Please contact your administrator.");
                }
            };

            loadData();
        }
    }, [reportId, token]);

    const refreshDataset = async () => {

        //console.log('DatasetId:', reportStore.datasetid);
        if (reportStore.datasetid == null || reportStore.datasetid == '') {
            alert("DatasetId is not available for this report");
            return;
        }
        const response = await getDatasetRefreshAsync(reportStore.datasetid);
        if (response)
            alert("please wait for few minutes to complete the refresh operation for more details click on history button");

        setAnchorEl(null);

    };
    const historyDataset = async () => {
        setLoading(true);
        const response = await getDatasetHistoryAsync(reportStore.datasetid);
        setData(response)
        setLoading(false)
        handleOpen();
        setAnchorEl(null);
        //alert(response);
        //console.log('DatasetId:', reportStore.datasetid);
    };
    const EditReport = async () => {
        setLoading(true);
        // reportRef.current!.innerHTML = ""; // Clear previous embed
        //try {
        const response = await getReportEmbed(reportId);
        // if (!response.ok) {
        //     alert("Error while fetching the embed details");
        //     const errorData = await response.json();
        //     throw new Error(errorData?.error?.message || "Failed to get embed token");
        // }

        const embedParams = (response) as any;
        //const report: Report = powerbi.embed(reportRef.current);
        const reportLoadConfig: IEmbedConfiguration = {
            type: 'report',
            tokenType: models.TokenType.Embed,
            accessToken: embedParams.EmbedToken.Token,
            embedUrl: embedParams.EmbedReport[0].EmbedUrl,
            permissions: models.Permissions.All,
            // viewMode: models.ViewMode.Edit,
            settings: {
                panes: {
                    filters: { visible: true },
                    pageNavigation: { visible: true, position: 1 },
                },
                bars: {
                    statusBar: { visible: true },
                },
            },
        };

        if (reportRef.current) {
            const report: Report = powerbi.embed(reportRef.current, reportLoadConfig);

            report.off('loaded');
            report.on('loaded', () => {
                report.switchMode("edit"); // Switch to edit mode after loading
                console.log('Report load successful');
                setLoading(false);
                debugger

            });

            report.off('rendered');
            report.on('rendered', () => {
                debugger
                console.log('Report render successful');
                if (!response.ok) {
                    alert("Error while fetching the embed details");
                    setLoading(false);
                    return;
                }
            });

            report.off('error');
            report.on('error', (event: any) => {
                debugger
                const errorMsg = event.detail;
                console.error('Power BI Embed Error:', errorMsg);
            });
            // report.switchMode("edit");
        }
        // } catch (err: any) {
        //     console.error("API Error:", err);
        // }
    };
    // const EditReport = async () => {
    //     if (reportRef.current) {
    //         const report: Report = powerbi.get(reportRef.current) as Report;
    //         report.switchMode("edit");
    //     }
    //     setAnchorEl(null);
    // };

    const refreshREport = async () => {
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
            await report.refresh();
        }
        setAnchorEl(null);
    };

    const fullScreen = async () => {
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
            await report.fullscreen();
        }
        setAnchorEl(null);

    }
    
    const PrintReport= async () => {
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
             await report.print();
        }
        setAnchorEl(null);
    }

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open1 = Boolean(anchorEl);

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (anchorEl) {
            // if menu is already open, close it
            setAnchorEl(null);
        } else {
            // if closed, open it
            setAnchorEl(event.currentTarget);
        }
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleNavigation = async (pageName: string) => {
        if (reportRef.current) {
            try {
                const report: Report = powerbi.get(reportRef.current) as Report;
                await report.setPage(pageName);
            } catch (error) {
                console.error("Navigation error:", error);
            }
        }
    };


    return (
        <div className="embed-container">
            <div className="float-right p-2 flex space-x-4 bg-gray-100 p-4 border-b border-gray-300 min-h-[73px]">
                <IconButton color="primary" onClick={refreshREport} aria-label="refresh report">
                    <RefreshIcon />
                </IconButton>
                {/* <Button variant="contained" onClick={refreshREport}>
                    Refresh Report
                </Button> */}
                {userList[0]?.showEdit && (
                    <IconButton color="primary" onClick={EditReport} aria-label="Edit report">
                        <EditIcon />
                    </IconButton>)}
                <IconButton color="primary" onClick={fullScreen} aria-label="Full Screen">
                    <FullscreenIcon />
                </IconButton>
                  <IconButton color="primary" onClick={PrintReport} aria-label="Full Screen">
                    <PrintIcon />
                </IconButton>
                {/* <MenuItem onClick={() => fullScreen()}>
                    <ListItemIcon>
                        <FullscreenIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Full Screen</ListItemText>
                </MenuItem> */}
                {/* <Button variant="contained" >
                    Edit Report
                </Button> */}

                <IconButton
                    color="inherit"
                    aria-label="Menu"
                    onClick={handleMenuOpen}
                    aria-controls={open1 ? "report-menu" : undefined}
                    aria-haspopup="true"
                    aria-expanded={open1 ? "true" : undefined}
                >
                    <MoreVertIcon />
                    <Menu
                        id="report-menu"
                        anchorEl={anchorEl}
                        open={open1}
                        onClose={handleMenuClose}
                        PaperProps={{
                            sx: { width: 250, borderRadius: 2 },
                        }}
                    >
                        <Typography variant="subtitle2" sx={{ px: 2, pt: 1, color: "gray" }}>
                            REPORT OPTIONS
                        </Typography>

                        <MenuItem onClick={() => refreshREport()}>
                            <ListItemIcon>
                                <RefreshIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText>Refresh Visuals</ListItemText>
                        </MenuItem>
                        <MenuItem onClick={() => fullScreen()}>
                            <ListItemIcon>
                                <FullscreenIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText>Full Screen</ListItemText>
                        </MenuItem>

                        {getmasterData?.reportSharingAllowed && (
                            <MenuItem>
                                <ListItemIcon>
                                    <ShareIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Report Sharing</ListItemText>
                            </MenuItem>)}
                        {getmasterData?.reportExportAllowed && (
                            <MenuItem >
                                <ListItemIcon>
                                    <DescriptionIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Report Export</ListItemText>
                            </MenuItem>
                        )}
                        {userList[0]?.showEdit && (
                            <MenuItem onClick={() => EditReport()}>
                                <ListItemIcon>
                                    <EditIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Edit Report</ListItemText>
                            </MenuItem>
                        )}
                        <Divider />
                        {userList[0]?.showDatasetPane && (
                            <MenuItem onClick={() => refreshDataset()}>
                                <ListItemIcon>
                                    <DataObjectIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Refresh Semantic Model</ListItemText>
                            </MenuItem>
                        )}
                        <MenuItem onClick={() => historyDataset()}>
                            <ListItemIcon>
                                <HistoryIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText>HIstory</ListItemText>
                        </MenuItem>
                    </Menu>
                </IconButton>
                {/* <Button variant="contained" onClick={refreshDataset}>
                    Refresh
                </Button>
                <Button variant="contained" onClick={historyDataset}>
                    History
                </Button> */}

            </div>

            {/* <div style={{ marginBottom: "10px" }}>
                {pages.map(page => (
                    <button key={page.name} onClick={() => handleNavigation(page.name)} className='primary-button m-1'>
                        {page.displayName}
                    </button>
                ))}
            </div> */}

            <div>

                {/* {!getmasterData?.showContentPane && ( */}

                <nav className="flex space-x-4 bg-gray-100 p-4 border-b border-gray-300 min-h-[73px]">
                    {!getmasterData?.showContentPane && pages.map(page => (
                        <button
                            key={page.name}
                            onClick={() => handleNavigation(page.name)}
                            className="px-4 py-2 bg-white rounded shadow hover:bg-blue-100 transition "
                        >
                            {page.displayName}
                        </button>
                    ))}
                </nav>
                {/* )} */}
            </div>
            <div ref={reportRef} style={{ height: '100vh', width: '100%' }} />


            <PopupList
                open={open}
                onClose={handleClose}
                title="Refresh History"
                data={data}
                loading={loading}
            />
        </div>
    );
};

export default PowerBIEmbed;


