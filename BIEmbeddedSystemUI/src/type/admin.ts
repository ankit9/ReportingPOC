// Admin related types

export interface IWorkspace {
    id: string;
    name: string;
    email: string;
    capacityId: string;
    dataflowStorageId: string;
    defaultDatasetStorageFormat: string;
    isOnDedicatedCapacity: boolean;
    isReadOnly: boolean;
    logAnalyticsWorkspace: string;
}
export interface IReport {
    id: string;
    name: string;
    datasetId: string;
    appId: string;
    description: string;
    reportType: string;
    originalReportId: string;
    isOwnedByMe: string;
    webUrl: string;
    embedUrl: string;
}
export interface IReportPages {
    displayName: string;
    name: string;
    order: number;

}

export interface INanavigationItems {
    active: boolean;
    expanded?: boolean;
    children?: INanavigationItems[];
    id: number;
    name: string;
    parentItem: string;
    group: string;
    type: string;
    icon: string;//React.ElementType;
    order: number;
    description: string;
    isDynamicBinding: boolean;
    workspaceId: string;
    reportId: string;
    reportPageNumber: string;
    reportPageName: string;
    embedUrl: string;
    datasetId: string;
    showDatasetHistoryPane: boolean;
    showFilterPane: boolean;
    showContentPane: boolean;
    showTitleDescription: boolean;
    reportSharingAllowed: boolean;
    reportExportAllowed: boolean;
    isActive: boolean;
    createdDate: string;
    createdBy: string;
    updateDate: string;
    updateBy: string;
}
export interface IUserAccess {
    id: number;
    userId: string;
    userEmail: string;
    nagivationId: number;
    showDatasetPane: boolean;
    showEdit: boolean;
    showBookmark: boolean;
}
export interface Iuser {
    userName: string;
    email: string;
    role: string;
    group: string;
}