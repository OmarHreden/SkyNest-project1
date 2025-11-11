// src/services/dashboardApi.ts
import axios from "axios";

const API_URL = "http://localhost:8080/admin/hotel";

const getToken = () => localStorage.getItem("token");

const authHeaders = () => {
    const token = getToken();
    if (!token) {
        console.error(" token not found ");
        throw new Error("token not found");
    }
    
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
    };
};

export const getTotalBalanceForHotel = async (hotelId: number) => {
    try {
        const res = await axios.get(`${API_URL}/total_balance/${hotelId}`, authHeaders());
        console.log(" balance for hotel:", hotelId, res.data);
        return res.data.totalBalance || 0;
    } catch (error) {
        console.error("", error);
        return 0;
    }
};

export const getBookingsForHotel = async (hotelId: number, month: number, year: number) => {
    try {
        const res = await axios.get(`${API_URL}/bookingCount/${hotelId}`, {
            ...authHeaders(),
            params: { month, year }
        });
        console.log(" Bookings for hotel:", hotelId, "month:", month, "year:", year, res.data);
        return res.data.totalBookings || 0;
    } catch (error) {
        console.error("", error);
        return 0;
    }
};

export const getRoomsCountForHotel = async (hotelId: number) => {
    try {
        const res = await axios.get(`http://localhost:8080/admin/room/showAllRoom/${hotelId}`, authHeaders());
        console.log("Rooms count for hotel:", hotelId, res.data);
        const rooms = Array.isArray(res.data) ? res.data : [];
        console.log(" Rooms count for hotel:", hotelId, rooms.length);
        return rooms.length;
    } catch (error) {
        console.error("", error);
        return 0;
    }
};

export const getAllHotels = async () => {
    try {
        const res = await axios.get(`${API_URL}/showHotel_direct`, authHeaders());
        const hotels = Array.isArray(res.data) ? res.data : [];
        console.log("hotels:", hotels);
        return hotels;
    } catch (error) {
        console.error("", error);
        return [];
    }
};
