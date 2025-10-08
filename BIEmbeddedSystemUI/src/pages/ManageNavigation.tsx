import { useEffect, useState, type JSX } from "react"
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  TextField,
//  Divider,
//  Container,
  Switch,
  OutlinedInput,
  ListSubheader,
  Collapse,
  //Chip,
  // type JSX, // Removed: JSX is not exported from @mui/material
} from "@mui/material"
import {
  // ArrowBack,
  // Help,
  Add,
  // Home,
  // Dashboard,
  // Assessment,
  // TrendingUp,
  // Campaign,
  // Hub,
  // VideoLibrary,
  // Link,
  // Info,
  // Security,
  // People,
  // Folder,
  // Work,
  // Description,
  ExpandMore,
  ChevronRight,
  Edit,
  FileCopy,
  Share,
  GetApp,
  Email,
  // Visibility,
  MoreHoriz, Delete
} from "@mui/icons-material"
import { getGroupDetails, getNavigationDetialsAsync, getRefreshWorkspaces, getReportListAsync, getReportPagesListAsync, SaveNavigationDetialsAsync } from "@/services/AdminService";
import type { INanavigationItems, IReport, IReportPages, IWorkspace } from "@/type/admin";
import SearchableSelect from "@/components/SearchableSelect";
import { resolveIcon } from "../components/utils";


export default function ManageNavigation() {
  const [getnavigationItemsState, setNavigationItemsState] = useState<INanavigationItems[]>([]);
  const [getWorkspace, getSelectedWorkspace] = useState<IWorkspace[]>([]);
  const [getGroup, getSelectedGroup] = useState<any>([]);
  const [getReport, getSelectedReport] = useState<IReport[]>([]);
  const [getReportPages, getSelectedReportPages] = useState<IReportPages[]>([]);
  const [showFilterPane, setShowFilterPane] = useState(false)
  const [showContentPane, setShowContentPane] = useState(false)
  const [showTitleDescription, setShowTitleDescription] = useState(false)
  const [reportSharingAllowed, setReportSharingAllowed] = useState(false)
  const [reportExportAllowed, setReportExportAllowed] = useState(false)

  const [selectedUsers, setSelectedUsers] = useState([
    { id: 1, name: "Lucky Lakhyan", permissions: ["edit", "copy", "share", "download", "email"] },
    { id: 2, name: "Mukul Grewal", permissions: ["edit", "copy", "share", "download", "email"] },
  ])
  const [regionSelections, setRegionSelections] = useState([
    { id: 1, regions: ["west"] },
    { id: 2, regions: ["east", "west"] },
  ])

  const handleRemoveUser = (userId: number) => {
    setSelectedUsers((prev) => prev.filter((user) => user.id !== userId))
    setRegionSelections((prev) => prev.filter((region) => region.id !== userId))
  }
  const handleRemoveRegion = (userId: number, regionToRemove: string) => {
    setRegionSelections((prev) =>
      prev.map((item) =>
        item.id === userId ? { ...item, regions: item.regions.filter((region) => region !== regionToRemove) } : item,
      ),
    )
  }
  const renderPermissionIcons = (permissions: string[]): JSX.Element => {
    const iconMap: { [key: string]: JSX.Element } = {
      edit: <Edit sx={{ fontSize: 20, color: "#2196f3" }} />,
      copy: <FileCopy sx={{ fontSize: 20, color: "#2196f3" }} />,
      share: <Share sx={{ fontSize: 20, color: "#2196f3" }} />,
      download: <GetApp sx={{ fontSize: 20, color: "#2196f3" }} />,
      email: <Email sx={{ fontSize: 20, color: "#2196f3" }} />,
    }

    return (
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        {permissions.map((permission, index) => (
          <IconButton key={index} size="small" sx={{ p: 0.5 }}>
            {iconMap[permission]}
          </IconButton>
        ))}
        <IconButton size="small" sx={{ p: 0.5 }}>
          <MoreHoriz sx={{ fontSize: 20, color: "#666" }} />
        </IconButton>
      </Box>
    )
  }
  const [DataModel, setDataModel] = useState<{
    id: number;
    root: string;
    rootId: string;
    selectedWorkspace: string;
    selectedReport: string;
    selectedContent: boolean;
    selectedPage: string[];
    showFilterPane: boolean;
    showContentPane: boolean;
    showTitleDescription: boolean;
    reportSharingAllowed: boolean;
    reportExportAllowed: boolean;
    hideTopMenu: boolean;
    hideSideMenu: boolean;
    hideFooter: boolean;
    navigationName: string;
    description: string;
    enableDynamicBinding: boolean;
    embedUrl: string;
    datasetId: string;
    showDatasetHistoryPane: boolean;
    group: string; // Not in form
    type: string; // Not in form
    icon: string; // Not in form
    order: number, // Not in form
  }>({
    id: 0,
    root: "Main",
    rootId: "Main",
    selectedWorkspace: "",
    selectedReport: "",
    selectedContent: true,
    selectedPage: [],//"Page 1",
    showFilterPane: false,
    showContentPane: false,
    showTitleDescription: false,
    reportSharingAllowed: false,
    reportExportAllowed: false,
    hideTopMenu: false,
    hideSideMenu: false,
    hideFooter: false,
    navigationName: "Home",
    description: "",
    enableDynamicBinding: false,
    embedUrl: "",
    datasetId: "",
    showDatasetHistoryPane: false,
    group: "Data_Plexus_Read.Read", // Not in form
    type: "", // Not in form
    icon: "Home", // Not in form
    order: 0, // Not in form
  });

  useEffect(() => {
    const fetchData = async () => {
      await getRefreshWorkspaceClk();
      await getNavigationDetials();
      await getGroupInfo();
    };
    fetchData();
  }, [setNavigationItemsState, getSelectedWorkspace]);

  const getGroupInfo = async () => {
    // const groups = ["Data_Plexus_Read.Read", "Data_Plexus_Write.Write", "Data_Plexus_Admin.Admin"];
    const groupInfo = await getGroupDetails();
    console.log("groupInfo", groupInfo);
    getSelectedGroup(groupInfo);
  }
  const getRefreshWorkspaceClk = async () => {
    const res = await getRefreshWorkspaces();
    getSelectedWorkspace(res);
    // Add your refresh logic here
  }
  const getNavigationDetials = async () => {
    const apiItems = await getNavigationDetialsAsync();
    const itemMap: Record<string, any> = {};
    apiItems.forEach((item: INanavigationItems) => {
      itemMap[item.id] = {
        id: item.id,
        name: item.name,
        icon: item.icon,
        active: false,
        children: [],
        parentItem: item.parentItem ?? null,
        group: item.group ?? "",
        type: item.type ?? "",
        order: item.order ?? 0,
        description: item.description ?? "",
        isDynamicBinding: item.isDynamicBinding ?? false,
        workspaceId: item.workspaceId ?? "",
        reportId: item.reportId ?? "",
        reportPageName: item.reportPageName ?? [],
        showFilterPane: item.showFilterPane ?? false,
        showContentPane: item.showContentPane ?? false,
        showTitleDescription: item.showTitleDescription ?? false,
        reportSharingAllowed: item.reportSharingAllowed ?? false,
        reportExportAllowed: item.reportExportAllowed ?? false,
        // Add missing required properties with default values
        reportPageNumber: item.reportPageNumber ?? 0,
        embedUrl: item.embedUrl ?? "",
        datasetId: item.datasetId ?? "",
        showDatasetHistoryPane: item.showDatasetHistoryPane ?? false,
      };
    });

    const tree: INanavigationItems[] = [];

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
    console.log("tree", tree);
    //return tree;
    setNavigationItemsState(tree);
    // ;
    // Fetch and set navigation details if needed
  }

  const handleWorkspaceChange = async (event: any) => {
    DataModel.selectedReport = "";
    DataModel.selectedPage = [];
    const selectedId = event;//event.target.value;
    setDataModel((prev) => ({
      ...prev,
      selectedWorkspace: selectedId,
    }));
    const res = await getReportListAsync(selectedId);
    getSelectedReport(res);

  };

  const onchangeShowFilterPane = (event: any) => {    
    setShowFilterPane(event.target.checked)
    setDataModel((prev) => ({
      ...prev,
      showFilterPane: event.target.checked,
      // selectedPage: getReportPages.map((r) => r.name)
    }));

    // DataModel.showFilterPane = event.target.checked;
  }
  const handleReportChange = async (event: any) => {

    if (event === "" || event === null || event === undefined) return;
    else {
      DataModel.selectedPage = []
      const selectedId = event;//event.target.value;
      const datasetId = getReport.find(r => r.id === selectedId)?.datasetId || DataModel.datasetId;
      const embedUrl = getReport.find(r => r.id === selectedId)?.embedUrl || DataModel.embedUrl;
      setDataModel((prev) => ({
        ...prev,
        selectedReport: selectedId,
        datasetId: datasetId,
        embedUrl: embedUrl
      }));

      const res = await getReportPagesListAsync(DataModel.selectedWorkspace, selectedId);
      const sorted = res.value.sort((a: { order: number; }, b: { order: number; }) => a.order - b.order);
      // sorted.push(reportPages[0])
      getSelectedReportPages(sorted);
    }
  }
  const [searchText, setSearchText] = useState("");

  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const handleToggleExpand = (itemId: string) => {
    setExpandedItems((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]))
    console.log("itemId", itemId)
    console.log("id Exp", getnavigationItemsState)
  }
  const renderNavigationItem = (item: INanavigationItems, level = 0) => {

    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.id.toString());
    const Icon = resolveIcon(item.icon);
    const handleDelete = (id: number) => {
      setNavigationItemsState((prev) => prev.filter((item: any) => item.id !== id));
    };

    const handleActivate = (id: number) => {

      //// both child and parent selected active     
      const updateActiveRecursive = (items: any[]): any[] =>
        items.map((item) => {
          // update children first
          const updatedChildren = item.children ? updateActiveRecursive(item.children) : [];

          // check if any child became active
          const hasActiveChild = updatedChildren.some((child) => child.active);

          return {
            ...item,
            active: item.id === id || hasActiveChild, // parent stays active if any child is active
            children: updatedChildren,
          };
        });

      setNavigationItemsState((prev) => updateActiveRecursive(prev));
      findAndUpdateRoot(getnavigationItemsState, id);
      console.log("id", getnavigationItemsState)
    };
    return (
      <Box key={item.id}>
        <ListItem
          sx={{
            border: item.active ? "2px solid #2196f3" : "1px solid #e0e0e0",
            borderRadius: 1,
            mb: 1,
            bgcolor: item.active ? "#f3f9ff" : "white",
            pl: level * 2 + 2,
            cursor: "pointer",
          }}
          onClick={() => {
            if (hasChildren) handleToggleExpand(item.id.toString());
            handleActivate(item.id);
          }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>
            {hasChildren ? isExpanded ? <ExpandMore /> : <ChevronRight /> : <Icon />}
          </ListItemIcon>
          {/* <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon> */}
          <ListItemText primary={item.name} />
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // prevent row click
              addNewSubPage(item);
            }}
            aria-label="New Sub Page"
            size="small"
          >
            <Add fontSize="small" />
          </IconButton>
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // prevent row click
              handleDelete(item.id);
            }}
            aria-label="delete"
            size="small"
          >
            <Delete fontSize="small" />
          </IconButton>

          {/* <Delete></Delete> */}
        </ListItem>

        {hasChildren && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children?.map((child: INanavigationItems) => renderNavigationItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </Box>
    )
  }
  const findAndUpdateRoot = (
    items: INanavigationItems[],
    id: number,
    parentName: string = "Main"
  ) => {
    for (const item of items) {
      if (item.id === id) {
        // if it's a parent, use "Main" or its own name
        DataModel.root = item.parentItem === "Main" ? "Main" : parentName;
        GetActiveDataModel(item);
        console.log("testing" + DataModel)
        return true;
      }

      // if item has children, pass this item's name as parentName
      if (item.children && item.children.length > 0) {
        const found = findAndUpdateRoot(item.children, id, item.name);
        if (found) return true;
      }
    }
    return false;
  };

  const GetActiveDataModel = async (item: INanavigationItems) => {

    DataModel.selectedWorkspace = item.workspaceId;
    await handleWorkspaceChange(item.workspaceId);
    await handleReportChange(item.reportId);
    const updatedModel = {
      id: item.id,
      root: DataModel.root, // preserve current root value
      rootId: item.parentItem,
      navigationName: item.name,
      selectedWorkspace: item.workspaceId,
      selectedReport: item.reportId,
      selectedContent: item.showContentPane,
      selectedPage: item.reportPageNumber
        ? item.reportPageNumber
          .split(',')
          .map(p => p.trim().replace(/^'|'$/g, "")) // remove leading/trailing single quotes
          .filter(p => p !== "")
        : [],
      showFilterPane: item.showFilterPane,
      showContentPane: item.showContentPane,
      showTitleDescription: item.showTitleDescription,
      reportSharingAllowed: item.reportSharingAllowed,
      reportExportAllowed: item.reportExportAllowed,
      hideTopMenu: DataModel.hideTopMenu, // preserve current value
      hideSideMenu: DataModel.hideSideMenu, // preserve current value
      hideFooter: DataModel.hideFooter, // preserve current value
      description: item.description,
      enableDynamicBinding: item.isDynamicBinding,
      embedUrl: item.embedUrl,
      datasetId: item.datasetId,
      showDatasetHistoryPane: item.showDatasetHistoryPane,
      group: item.group, // Not in form
      type: item.type, // Not in form
      icon: item.icon, // Not in form
      order: item.order, // Not in form
    };

    setDataModel(updatedModel);
    console.log("DataModel", updatedModel)
  };
  const SaveAndUpdateClk = async () => {
    let NanavigationItems = {
      id: DataModel.id,
      name: DataModel.navigationName,
      parentItem: DataModel.rootId,
      group: DataModel.group, // Not in form
      type: DataModel.type, // Not in form
      icon: DataModel.icon, // Not in form
      order: DataModel.order, // Not in form
      description: DataModel.description,
      isDynamicBinding: DataModel.enableDynamicBinding,
      workspaceId: DataModel.selectedWorkspace,
      reportId: DataModel.selectedReport,
      reportPageNumber: DataModel.selectedPage.toString(),
      reportPageName: "",//DataModel.selectedPage.toString(),
      embedUrl: DataModel.embedUrl,
      datasetId: DataModel.datasetId,
      showDatasetHistoryPane: DataModel.showDatasetHistoryPane,
      showFilterPane: DataModel.showFilterPane,
      showContentPane: DataModel.showContentPane,
      showTitleDescription: DataModel.showTitleDescription,
      reportSharingAllowed: DataModel.reportSharingAllowed,
      reportExportAllowed: DataModel.reportExportAllowed

    }
    console.log(NanavigationItems);
    var res = await SaveNavigationDetialsAsync(NanavigationItems);
    console.log(DataModel);
    alert("Save and Update Clicked " + res);
  }
  const addNewPage = () => {
    const updatedModel = {
      id: 0,
      root: "Main",
      rootId: "Main",
      selectedWorkspace: "",
      selectedReport: "",
      selectedContent: true,
      selectedPage: [],//"Page 1",
      showFilterPane: false,
      showContentPane: false,
      showTitleDescription: false,
      reportSharingAllowed: false,
      reportExportAllowed: false,
      hideTopMenu: false,
      hideSideMenu: false,
      hideFooter: false,
      navigationName: "Home",
      description: "",
      enableDynamicBinding: false,
      embedUrl: "",
      datasetId: "",
      showDatasetHistoryPane: false,
      group: "", // Not in form
      type: "", // Not in form
      icon: "Home", // Not in form
      order: 0, // Not in form
    };
    setDataModel(updatedModel);
  }
  const addNewSubPage = (item: any) => {
    const updatedModel = {
      id: 0,
      root: item.name,
      rootId: item.id,
      selectedWorkspace: "",
      selectedReport: "",
      selectedContent: true,
      selectedPage: [],//"Page 1",
      showFilterPane: false,
      showContentPane: false,
      showTitleDescription: false,
      reportSharingAllowed: false,
      reportExportAllowed: false,
      hideTopMenu: false,
      hideSideMenu: false,
      hideFooter: false,
      navigationName: "Sub " + item.name,
      description: "",
      enableDynamicBinding: false,
      embedUrl: "",
      datasetId: "",
      showDatasetHistoryPane: false,
      group: "", // Not in form
      type: "", // Not in form
      icon: "Home", // Not in form
      order: 0, // Not in form
    };
    setDataModel(updatedModel);
  }
  return (



    <Box sx={{ display: "flex", gap: 3, p: 3 }}>
      {/* Left Panel - Menu Structure */}
      <Paper sx={{ width: 400, p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            Menu Structure
          </Typography>
          <Button variant="contained" onClick={addNewPage} startIcon={<Add />} sx={{ textTransform: "none", bgcolor: "#2196f3" }}>
            Add New
          </Button>
        </Box>

        <Button variant="text" sx={{ textTransform: "none", color: "#2196f3", mb: 2, p: 0 }}>
          Change Sort Order
        </Button>

        <List sx={{ p: 0 }}>{getnavigationItemsState.map((item) => renderNavigationItem(item))}</List>
      </Paper>

      {/* Right Panel - Configuration */}
      <Box sx={{ flex: 1 }}>
        <Paper sx={{ p: 3, mb: 3 }}>
          {/* <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}> */}
          {/* Header with action buttons */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 500, mb: 0.5 }}>
                Edit Navigation Option
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Edit the details for your navigation option
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="outlined" sx={{ textTransform: "none" }} onClick={getRefreshWorkspaceClk}>
                Refresh Workspaces
              </Button>
              <Button variant="outlined" sx={{ textTransform: "none" }}>
                Cancel
              </Button>
              <Button variant="contained" sx={{ textTransform: "none", bgcolor: "#2196f3" }} onClick={SaveAndUpdateClk}>
                Save
              </Button>
            </Box>
          </Box>
          {/* Parent Item */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 1 }}>
              Parent Item : {DataModel.root}
            </Typography>
          </Box>

          {/* Form Fields */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Name Field */}
            <div className="grid grid-cols-2 gap-4">
              <Box>               
                <FormControl fullWidth>                
                  <TextField
                    label="Name"
                    fullWidth
                    value={DataModel.navigationName}
                    onChange={(e) => setDataModel(prev => ({ ...prev, navigationName: e.target.value }))}//setNavigationName(e.target.value)}
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
              </Box>
              <Box>
                <FormControl fullWidth>
                  <InputLabel>Group</InputLabel>
                  <Select
                    value={DataModel.group}
                    onChange={(e) => setDataModel(prev => ({ ...prev, group: e.target.value }))}
                    label="Select Group"
                  >
                    {getGroup.map((Group: any) => (
                      <MenuItem key={Group.value} value={Group.value}>
                        {Group.value}
                      </MenuItem>
                    ))}

                  </Select>
                </FormControl>
              </Box>
            </div>
            {/* Icon Selection */}
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Icon
              </Typography>
              <Button
                variant="outlined"
                sx={{
                  textTransform: "none",
                  color: "text.secondary",
                  borderColor: "#e0e0e0",
                  justifyContent: "flex-start",
                  width: "200px",
                }}
              >
                Choose Icon
              </Button>
            </Box>

            {/* Description Field */}
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Description
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={DataModel.description}
                onChange={(e) => setDataModel(prev => ({ ...prev, description: e.target.value }))}//setDescription(e.target.value)}
                variant="outlined"
                size="small"
              />
            </Box>
            {/* {DataModel.enableDynamicBinding} */}
            {/* Enable Dynamic Binding Toggle */}
            {/* <Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={DataModel.enableDynamicBinding}
                    onChange={(e) => setDataModel(prev => ({ ...prev, enableDynamicBinding: e.target.checked }))}// setEnableDynamicBinding(e.target.checked)}
                  />
                }
                label="Enable Dynamic Binding"
              />
            </Box> */}

            {/* Power BI Workspace Selection */}

            <Box>
             
              <SearchableSelect
                label="Power BI Workspace"
                options={getWorkspace}
                value={DataModel.selectedWorkspace}
                onChange={handleWorkspaceChange}
                
              />
            </Box>

            {/* Power BI Content Selection */}

            <Box>
            
              <SearchableSelect
                label="Power BI Report"
                options={getReport}
                value={DataModel.selectedReport}
                onChange={handleReportChange}
              />
            </Box>

            <Box sx={{ width: 1300 }}>
              {/* {DataModel.selectedPage} */}
              <FormControl fullWidth>
                <InputLabel> Select Report Page</InputLabel>
                <Select
                  multiple
                  label="Select Report Pages"
                  value={DataModel.selectedPage || []} // <-- store array of report.name
                  onChange={(e) => {
                    const value = e.target.value as string[];

                    if (value.includes("all")) {
                      if (DataModel.selectedPage.length === getReportPages.length) {
                        setDataModel((prev) => ({ ...prev, selectedPage: [] }));
                      } else {
                        setDataModel((prev) => ({
                          ...prev,
                          selectedPage: getReportPages.map((r) => r.name), // ✅ store name (id)
                        }));
                      }
                    } else {
                      setDataModel((prev) => ({ ...prev, selectedPage: value }));
                    }
                  }}
                  input={<OutlinedInput label="Select Report Pages" />}
                  renderValue={(selected) =>
                    // ✅ map selected names to displayNames for showing
                    getReportPages
                      .filter((r) => selected.includes(r.name))
                      .map((r) => r.displayName)
                      .join(", ")
                  }
                >
                  {/* Search box */}
                  <ListSubheader>
                    <TextField
                      size="small"
                      autoFocus
                      placeholder="Search pages..."
                      fullWidth
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </ListSubheader>

                  {/* Select All option */}
                  <MenuItem value="all">
                    <Checkbox
                      checked={DataModel.selectedPage.length === getReportPages.length}
                      indeterminate={
                        DataModel.selectedPage.length > 0 &&
                        DataModel.selectedPage.length < getReportPages.length
                      }
                    />
                    <ListItemText primary="All Pages" />
                  </MenuItem>

                  {/* Render report pages */}
                  {getReportPages
                    .filter((report) =>
                      report.displayName.toLowerCase().includes(searchText.toLowerCase())
                    )
                    .map((report) => (
                      <MenuItem key={report.name} value={report.name}>
                        <Checkbox checked={DataModel.selectedPage.includes(report.name)} />
                        <ListItemText primary={report.displayName} />
                      </MenuItem>
                    ))}
                </Select>

              </FormControl>
              {/* <Chip label={`${selectedPage} ×`} onDelete={() => { }} sx={{ bgcolor: "#e3f2fd", color: "#1976d2" }} /> */}
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 4, mb: 3, mt: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                Filter and Content Pane
              </Typography>
            
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox checked={DataModel.showFilterPane} 
                    onChange={(e) => setDataModel(prev => ({ ...prev, showContentPane: e.target.checked }))}
                    />
                  }
                  label="Show Filter Pane"
                />
                <FormControlLabel
                  control={
                    <Checkbox checked={DataModel.showContentPane} 
                    onChange={(e) => setDataModel(prev => ({ ...prev, showContentPane: e.target.checked }))}>

                    </Checkbox>
                    // onChange={onchangeShowFilterPane} 
                    
                    
                  }
                  label="Show Content Pane"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      // checked={DataModel.showTitleDescription}
                      // onChange={(e) => setShowTitleDescription(e.target.checked)}
                      
                      checked={DataModel.showTitleDescription}
                    onChange={(e) => setDataModel(prev => ({ ...prev, showTitleDescription: e.target.checked }))}
                    />
                  }
                  label="Show Title and Description"
                />
              </Box>

            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                Report Sharing
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                     
                      checked={DataModel.reportSharingAllowed}
                    onChange={(e) => setDataModel(prev => ({ ...prev, reportSharingAllowed: e.target.checked }))}
                    />
                  }
                  label="Report Sharing Allowed"
                />
                <FormControlLabel
                  control={
                    <Checkbox                      
                        checked={DataModel.reportExportAllowed}
                    onChange={(e) => setDataModel(prev => ({ ...prev, reportExportAllowed: e.target.checked }))}
                    />
                  }
                  label="Report Export Allowed"
                />
              </Box>
            </Box>
          </Box>

          {/* <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
              Copy Embed Link
            </Typography>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
              <FormControlLabel
                control={<Checkbox checked={hideTopMenu} onChange={(e) => setHideTopMenu(e.target.checked)} />}
                label="Hide Top Menu"
                sx={{ flex: 1 }}
              />
              <FormControlLabel
                control={<Checkbox checked={hideSideMenu} onChange={(e) => setHideSideMenu(e.target.checked)} />}
                label="Hide Side Menu"
                sx={{ flex: 1 }}
              />
              <FormControlLabel
                control={<Checkbox checked={hideFooter} onChange={(e) => setHideFooter(e.target.checked)} />}
                label="Hide Footer"
                sx={{ flex: 1 }}
              />
            </Box>

            <TextField
              fullWidth
              placeholder="Embed Link"
              variant="outlined"
              sx={{ mt: 2 }}
              InputProps={{
                sx: { bgcolor: "#f5f5f5" },
              }}
            /> */}
          {/* Groups/Users Selected Section */}
          {/* <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2, color: "#333" }}>
              Groups/Users Selected:
            </Typography>

           
            {selectedUsers.map((user, index) => (
              <Box key={user.id} sx={{ mb: 3 }}>
               <Box sx={{ mb: 1 }}>
                  <Chip
                    label={user.name}
                    onDelete={() => handleRemoveUser(user.id)}
                    sx={{
                      bgcolor: "#e3f2fd",
                      color: "#1976d2",
                      "& .MuiChip-deleteIcon": {
                        color: "#1976d2",
                      },
                    }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>{renderPermissionIcons(user.permissions)}</Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <FormControl size="small" sx={{ minWidth: 200 }}>
                    <Select
                      multiple
                      value={regionSelections.find((r) => r.id === user.id)?.regions || []}
                      displayEmpty
                      renderValue={(selected) => {
                        if (selected.length === 0) {
                          return <span style={{ color: "#999" }}>Select regions</span>
                        }
                        return (
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                            {selected.map((value) => (
                              <Chip
                                key={value}
                                label={value}
                                size="small"
                                onDelete={() => handleRemoveRegion(user.id, value)}
                                onMouseDown={(event) => {
                                  event.stopPropagation()
                                }}
                              />
                            ))}
                          </Box>
                        )
                      }}
                    >
                      <MenuItem value="east">East</MenuItem>
                      <MenuItem value="west">West</MenuItem>
                      <MenuItem value="north">North</MenuItem>
                      <MenuItem value="south">South</MenuItem>
                    </Select>
                  </FormControl>
                  <IconButton size="small">
                    <Visibility sx={{ color: "#666" }} />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box> */}

        </Paper>
      </Box>

    </Box>
    // </Container>
  )
}


