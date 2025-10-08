import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getReportEmbed = async (reportId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/embedinfo?ReportId=' + reportId);
  return response.data;
};
export const getReportListAsync = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getReportList');
  return response.data;
};
export const getDatasetRefreshAsync = async (datasetId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getDatasetRefresh?datasetId=' + datasetId);
  return response.data;
};
export const getDatasetHistoryAsync = async (datasetId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getDatasetHistory?datasetId=' + datasetId);
  return response.data;
};
export const getMenuInfoByUserRole = async (data: any): Promise<any> => {
  const response = await Http.post<any>('/v1/PBIManagement/get-userMenuByGroup', data);
  return response.data;
};

export const getReportInfoByNav = async (navId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/PBIManagement/get-navigationManagementById?Id=' + navId);
  return response.data;
};
export const getUserInfoByEmailAsync = async (userEmail: string): Promise<any> => {
  const response = await Http.get<any>('/v1/PBIManagement/get-navigationUserAccessByEmail?userEmail=' + userEmail);
  return response.data;
};