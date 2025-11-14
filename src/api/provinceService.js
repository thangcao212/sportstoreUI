import api from './axiosConfig';

const provinceService = {
  // Lấy tất cả tỉnh
  getAllProvinces: async () => {
    const res = await api.get('/api/provinces');
    return res.data; // ApiResponse<List<Province>>
  },

  // Lấy quận theo tỉnh
  // getDistrictsByProvince: async (provinceCode) => {
  //   const res = await api.get(`/api/provinces/${provinceCode}/districts`);
  //   return res.data; // ApiResponse<List<District>>
  // },

  // // Lấy phường theo quận
  // getWardsByDistrict: async (districtCode) => {
  //   const res = await api.get(`/api/districts/${districtCode}/wards`);
  //   return res.data; // ApiResponse<List<Ward>>
  // },

  getWardsByProvince: async (provinceCode) => {
    const res = await api.get(`/api/provinces/${provinceCode}/wards`);
    return res.data; // ApiResponse<List<Ward>>
  },
};

export default provinceService;
