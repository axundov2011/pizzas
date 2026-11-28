import axios from "axios";
import { backendUrl } from "./config";

const axiosService = axios.create({
  baseURL: `${backendUrl}/api`,
});

axiosService.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const apiError = new Error(
        error.response.data?.message ||
          `Backend xətası: ${error.response.status}`
      );
      apiError.code = error.response.data?.code;
      apiError.status = error.response.status;
      return Promise.reject(apiError);
    }

    return Promise.reject(error);
  }
);

export default axiosService;
