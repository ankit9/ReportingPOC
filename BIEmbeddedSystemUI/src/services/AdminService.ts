import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getRefreshWorkspaces = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getWorkspaceInfo');
    return response.data;
};
export const getReportListAsync = async (workspace: any): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getReportListByWorkspace?workspaceId=' + workspace);
    return response.data;
};
export const getReportPagesListAsync = async (workspace: any, reportId: any): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getReportsPagesList?workspaceId=' + workspace + '&reportId=' + reportId);
    return response.data;
}

export const getNavigationDetialsAsync = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/PBIManagement/get-navigationManagement');
    return response.data;
}
export const SaveNavigationDetialsAsync = async (data: any): Promise<any> => {
    const response = await Http.post<any>('/v1/PBIManagement/save-navigationManagement', data);
    return response.data;
}
export const getNavigationUserAccess = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/PBIManagement/get-navigationUserAccess');
    return response.data;
}
export const saveNavigationUserAccess = async (data: any): Promise<any> => {
    const response = await Http.post<any>('/v1/PBIManagement/save-navigationUserAccess', data);
    return response.data;
}

export const getGroupDetails = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/Home/getRolesList');
    return response.data;
}
export const getUserInformation = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/Home/getUserList');
    return response.data;
}
// export const getReportListAsync = async (): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getReportList');
//   return response.data;
// };
// export const getDatasetRefreshAsync = async (datasetId:string): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getDatasetRefresh?datasetId='+datasetId);
//   return response.data;
// };
// export const getDatasetHistoryAsync = async (datasetId:string): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getDatasetHistory?datasetId='+datasetId)  ;
//   return response.data;
// };