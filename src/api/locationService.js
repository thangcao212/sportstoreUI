import api from './axiosConfig';

const locationService = {
  getAllProvinces: async () => {
    const res = await api.get('/api/locations/provinces');
    return res; // Trả về ApiResponse<List<ProvinceDTO>>
  },

  getDistrictsByProvince: async (provinceCode) => {
    const res = await api.get(`/api/locations/districts/${provinceCode}`);
    return res; // Trả về ApiResponse<List<DistrictDTO>>
  },

  getWardsByDistrict: async (districtCode) => {
    const res = await api.get(`/api/locations/wards/${districtCode}`);
    return res; // Trả về ApiResponse<List<WardDTO>>
  },
};

export default locationService;