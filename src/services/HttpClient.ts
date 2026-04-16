import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

const createHttpClient = (baseURL: string, headers?: any): AxiosInstance => {
  const client = axios.create({
    baseURL: baseURL,
    headers: headers || {
      'Content-Type': 'application/json',
    },
  });

  const handleSuccess = (response: AxiosResponse): AxiosResponse => {
    return response;
  };

  const handleError = (error: AxiosError): Promise<never> => {
    return Promise.reject(error);
  };

  client.interceptors.response.use(handleSuccess, handleError);

  return client;
};

export const httpClient = (baseURL: string, headers?: any) => {
  const client = createHttpClient(baseURL, headers);

  const post = async <T>(url: string, data: any = {}): Promise<T> => {
    try {
      const response = await client.post<T>(url, data);
      return response.data;
    } catch (error) {
      console.error('HTTP Post Error:', error);
      throw error;
    }
  };

  const get = async <T>(url: string): Promise<T> => {
    try {
      const response = await client.get<T>(url);
      return response.data;
    } catch (error: any) {
      console.error('HTTP Get Error:', error.response);
      throw error;
    }
  };

  const put = async <T>(url: string, data: any = {}): Promise<T> => {
    try {
      const response = await client.put<T>(url, data);
      return response.data;
    } catch (error) {
      console.error('HTTP Put Error:', error);
      throw error;
    }
  };

  const del = async <T>(url: string, data?: any): Promise<T> => {
    try {
      const response = await client.request<T>({
        method: 'DELETE',
        url,
        data, // body data for DELETE
      });
      return response.data;
    } catch (error) {
      console.error('HTTP Delete Error:', error);
      throw error;
    }
  };

  // Implement other HTTP methods as needed

  return {
    post,
    get,
    put,
    delete: del,
    // Add other HTTP methods here
  };
};
