import axios from "axios";

const axiosService = axios.create({
  baseURL: "http://localhost:5000/api",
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
