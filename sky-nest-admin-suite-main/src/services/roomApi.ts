// src/services/roomApi.ts
import axios from "axios";

const API_URL = "http://localhost:8080/admin/room";

const getToken = () => localStorage.getItem("token");

const authHeaders = () => {
    const token = getToken();
    if (!token) {
      
        throw new Error("Authentication token not found");
    }
    
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
    };
};

export type RoomUpdateData = {
    price?: number;              
            
};


export const getRoomImageUrl = (imageName: string) => {
   
    return `http://localhost:8080/images/rooms/${imageName}`;
};

export const getAllRooms = (hotelId: number) => {
    console.log("hotelId  room" + hotelId);
    return axios.get(`${API_URL}/showAllRoom/${hotelId}`, authHeaders());
};


export const updateRoomInfo = (hotelId: number, roomId: number, updateData: RoomUpdateData) => {
    const payload: Record<string, unknown> = {};
    if (typeof updateData.price === 'number') payload.price = updateData.price;
   
    return axios.put(`${API_URL}/updateRoomInfo/${hotelId}?roomId=${roomId}`, authHeaders());
};

export const deleteRoom = (hotelId: number, roomId: number) => {
    return axios.delete(`${API_URL}/deleteRoom/${hotelId}?roomId=${roomId}`, authHeaders());
};

// export const uploadRoomImage = (hotelId: number, roomId: number, file: File) => {
//     const formData = new FormData();
//     formData.append("image", file);

//     return axios.post(
//         `${API_URL}/uploadRoomImage/${hotelId}?roomId=${roomId}`,
//         formData,
//         {
//             headers: {
//                 "Content-Type": "multipart/form-data",
//                 Authorization: `Bearer ${getToken}`,
//             },
//         }
//     );
// };
 
export const uploadRoomImage = (hotelId: number, roomId: number, file: File) => {
    console.log("upload room image:", { hotelId, roomId, fileName: file.name });
    
    if (!hotelId || !roomId) {
      
        throw new Error("Hotel ID or Room ID is missing");
    }
    
    const formData = new FormData();
    formData.append("roomId", roomId.toString());
    formData.append("image", file);

    console.log("formData:", {
        roomId: roomId.toString(),
        fileName: file.name,
        fileSize: file.size
    });

    return axios
        .post(`${API_URL}/uploadRoomImage/${hotelId}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${getToken()}`,
            },
        })
        .then((res) => {
            console.log("", res.data);
            return res;
        })
        .catch((err) => {
           
            if (err.response) {
                console.error("Response status:", err.response.status);
                console.error("Response data:", err.response.data);
            }
            throw err;
        });
};


// export const updateRoomPrice = (hotelId: number, roomId: number, price: number) => {
//     return axios.post(`${API_URL}/update_price/${hotelId}?roomId=${roomId}&price=${price}`, null, authHeaders());
// };

export const getBookingRooms = (hotelId: number) => {
    return axios.get(`${API_URL}/showBookingRoom/${hotelId}`, authHeaders());
};

export const getNotBookingRooms = (hotelId: number) => {
    return axios.get(`${API_URL}/showNotBookingRoom/${hotelId}`, authHeaders());
};
