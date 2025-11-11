// src/services/airportApi.ts
import axios from "axios";

const API_URL = "http://localhost:8080/admin/airport";
const FLIGHT_API_URL = "http://localhost:8080/admin/flight";

const getToken = () => localStorage.getItem("token");

const authHeaders = () => {
    const token = getToken();
    if (!token) {
        console.error(" o token found in localStorage");
        throw new Error("Authentication token not found");
    }
    
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
    };
};

export const getAllAirports = async () => {
    try {
        const res = await axios.get(`${API_URL}/showAirportsDirect`, authHeaders());
       
        return res.data;
    } catch (error) {
     
        return [];
    }
};


export type TripTypeAndReservation = "ONE_WAY" | "ROUND_TRIP" | string;

export type FlightRequest = {
    startingPoint: string;
    destination: string;
    startingPointDate: string;
    destinationDate: string; 
    numberOfChairs: number;
    tripType: TripTypeAndReservation;
    airportId: number;
    basePrice: number;
    // currentPrice: number;
};

export type FlightResponse = {
    id: number;
    startingPoint: string;
    destination: string;
    startingPointDate: string;
    destinationDate: string;
    numberOfChairs: number;
    tripType: TripTypeAndReservation;
    airportId: number;
    basePrice: number;
    currentPrice: number;
};

export type FlightInfoUpdate = {
    flightId: number;
    startingPointDate: string;
    destinationDate: string;
};


export const getAllFlightsForAirport = async (airportId: number): Promise<FlightResponse[]> => {
    console.log("airportId", airportId);
    try {
        const res = await axios.get(`${FLIGHT_API_URL}/allFlight/${airportId}`, authHeaders());
        console.log("res.data", res.data);
        return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
        console.error(" Error fetching flights:", error);
        return [];
    }
};

export const createFlight = async (payload: FlightRequest) => {
    console.log("payload", payload);
    try {
        const res = await axios.post(`${FLIGHT_API_URL}/createFlight`, payload, {
            
            headers: {
                ...(authHeaders().headers || {}),
                "Content-Type": "application/json",
            },
        });
        return res.data;
    } catch (error) {
        console.error("error created flight:", error);
        throw error;
    }
};

export const updateFlightTime = async (payload: FlightInfoUpdate) => {
    try {
        // Backend expects capitalized key: StartingPointDate (per FlightInfoUpdate DTO)
        const mapped = {
            flightId: payload.flightId,
            StartingPointDate: payload.startingPointDate,
            destinationDate: payload.destinationDate,
        };
        const res = await axios.post(`${FLIGHT_API_URL}/updateFlightTime`, mapped, {
            ...authHeaders(),
            headers: {
                ...(authHeaders().headers || {}),
                "Content-Type": "application/json",
            },
        });
        return res.data;
    } catch (error) {
        console.error("", error);
        throw error;
    }
};

export const updateFlightPrice = async (flightId: number, price: number) => {
    try {
        const res = await axios.post(`${FLIGHT_API_URL}/updatePrice/${flightId}`, null, {
            ...authHeaders(),
            params: { price },
        });
        return res.data;
    } catch (error) {
        console.error("", error);
        throw error;
    }
};

export const deleteFlight = async (flightId: number) => {
   console.log("flightId", flightId);
    try {
        const res = await axios.delete(`${FLIGHT_API_URL}/deleteFlight/${flightId}`, authHeaders());
        return res.data;
    } catch (error) {
        console.error("", error);
        throw error;
    }
};

export const getCertainAirport = async (airportId: number) => {
    try {
        const res = await axios.get(`${API_URL}/showCertainAirport/${airportId}`, authHeaders());
      
        return res.data;
    } catch (error) {
        console.error("", error);
        return null;
    }
};

export const uploadAirportImage = async (airportId: number, file: File) => {
    try {
        const token = getToken();
        if (!token) throw new Error("No token found");

        const formData = new FormData();
        formData.append("image", file);

        const res = await axios.post(`${API_URL}/upload/${airportId}`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
        });

        console.log(" image uploaded:", res.data);
        return res.data;
    } catch (error) {
        console.error(" uploading airport image:", error);
        throw error;
    }
};

export const uploadFlightImage = async (flightId: number, file: File) => {
    try {
        const token = getToken();
        if (!token) throw new Error("No token found");

        const formData = new FormData();
        formData.append("image", file);

        const res = await axios.post(`${FLIGHT_API_URL}/upload/${flightId}`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
        });

        console.log(" image uploaded:", res.data);
        return res.data;
    } catch (error) {
        console.error("uploading flight image:", error);
        throw error;
    }
};

export const getTotalBalanceForAirport = async (airportId: number) => {
    try {
        const res = await axios.get(`${API_URL}/totalBalance/${airportId}`, authHeaders());
        console.log(" total balance for airport:", airportId, res.data);
        return res.data;
    } catch (error) {
        console.error("error fetching total balance:", error);
        return 0;
    }
};

export const getBookingsForAirport = async (airportId: number, month: number, year: number) => {
    try {
        const res = await axios.get(`${API_URL}/bookingCount/${airportId}`, {
            ...authHeaders(),
            params: { month, year }
        });
        console.log(" Bookings for airport:", airportId, "month:", month, "year:", year, res.data);
        return res.data.totalBookings || 0;
    } catch (error) {
        console.error(" bookings :", error);
        return 0;
    }
};

export const getAirportImageUrl = (fileName: string) => {
    return `${API_URL}/${fileName}`;
};
