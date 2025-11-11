// src/services/adminApi.ts
import axios from "axios";

const API_URL = "http://localhost:8080/admin";

const getToken = () => localStorage.getItem("token");

const authHeaders = () => {
    const token = getToken();
    if (!token) {
      
        throw new Error(" token not found");
    }
    
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
    };
};

export interface UserInfo {
    fullName: string;
    email?: string;
    level?: string;
    latitude: number;
    longitude: number;
}

export interface UserRequestInfo {
    password: string;
    fullName: string;
    longitude: number;
    latitude: number;
}

export interface ApiResponse {
    message: string;
    [key: string]: any;
}

export const getAdminProfile = async (): Promise<UserInfo> => {
    try {
        const res = await axios.get(`${API_URL}/profile`, authHeaders());
        
        return res.data;
    } catch (error) {
        console.error(" error fetch admin profile:", error);
        throw error;
    }
};

export const editAdminProfile = async (userInfo: UserRequestInfo): Promise<ApiResponse> => {
    try {
        const res = await axios.post(`${API_URL}/editProfile`, userInfo, {
            headers: {
                ...(authHeaders().headers || {}),
                "Content-Type": "application/json",
            },
        });
        console.log(" Profile updated:", res.data);
        return res.data;
    } catch (error) {
        console.error(" Error updating admin profile:", error);
        throw error;
    }
};
