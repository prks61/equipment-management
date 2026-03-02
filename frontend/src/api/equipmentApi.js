import axios from "axios";

const BASE = "http://localhost:8080/api";

export const getEquipment = () => axios.get(`${BASE}/equipment`);
export const createEquipment = (data) => axios.post(`${BASE}/equipment`, data);
export const updateEquipment = (id, data) =>
  axios.put(`${BASE}/equipment/${id}`, data);
export const deleteEquipment = (id) => axios.delete(`${BASE}/equipment/${id}`);
export const getEquipmentTypes = () => axios.get(`${BASE}/equipment-types`);

export const getMaintenanceLogs = (id) =>
  axios.get(`${BASE}/equipment/${id}/maintenance`);
export const addMaintenanceLog = (data) =>
  axios.post(`${BASE}/maintenance`, data);
