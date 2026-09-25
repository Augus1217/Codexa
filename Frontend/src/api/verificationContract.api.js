import axios from "axios";
import BASE_URL from "../Pages/auth/baseURL";

// Helper for auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token"); // Adhere to app's auth
  return {
    headers: {
      Authorization: `Bearer ${token}`
    },
    withCredentials: true
  };
};

export const generateContract = async (teamId, issueId) => {
  const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract`, {}, getAuthHeaders());
  return res.data;
};

export const getCurrentContract = async (teamId, issueId) => {
  const res = await axios.get(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract`, getAuthHeaders());
  return res.data;
};

export const getGenerationState = async (teamId, issueId) => {
  const res = await axios.get(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract/state`, getAuthHeaders());
  return res.data;
};

export const getContractVersions = async (teamId, issueId) => {
  const res = await axios.get(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract/versions`, getAuthHeaders());
  return res.data;
};

export const updateContract = async (teamId, issueId, updates) => {
  const res = await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract`, updates, getAuthHeaders());
  return res.data;
};

export const approveContract = async (teamId, issueId) => {
  const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract/approve`, {}, getAuthHeaders());
  return res.data;
};

export const regenerateContract = async (teamId, issueId) => {
  const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract/regenerate`, {}, getAuthHeaders());
  return res.data;
};

export const createManualContract = async (teamId, issueId) => {
  const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract/manual`, {}, getAuthHeaders());
  return res.data;
};

export const deleteContract = async (teamId, issueId) => {
  const res = await axios.delete(`${BASE_URL}/teams/${teamId}/issues/${issueId}/verification-contract`, getAuthHeaders());
  return res.data;
};
