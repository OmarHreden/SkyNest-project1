import React, { useState } from 'react';
import axios from 'axios';
import '../../Style-SA/Add_hotel.css'; 

function AddAirport() {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        location: '',
        latitude: '',
        longitude: '',
        email: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            alert("no token");
            return;
        }

      
        const payload = {
            name: formData.name,
            description: formData.description,
            location: formData.location,
            latitude: Number(formData.latitude),
            longitude: Number(formData.longitude),
            email: formData.email
        };

        try {
            const res = await axios.post(
                'http://localhost:8080/super_admin/airport/create-airport',
                payload, 
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                        ,
                         withCredentials: true
                    }
                }
            );

           
           

            setFormData({
                name: '',
                description: '',
                location: '',
                latitude: '',
                longitude: '',
                email: ''
            });
        } catch (err) {
            console.error(err);
            if (err.response) {
                alert(`  (${err.response.status}) - ${err.response.data?.message || 'Server error'}`);
            }
        }
    };


    return (
        <div className="form-container-ah">
            <h2>Add Airport</h2>
            <form onSubmit={handleSubmit}>
                <label className="ah">Airport Name</label>
                <input
                    className="input-hotl"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <label className="ah">Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                />

                <label className="ah">Location</label>
                <input
                    className="input-hotl"
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                />

                <label className="ah">Latitude</label>
                <input
                    className="input-hotl"
                    type="number"
                    step="any"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleChange}
                    required
                />

                <label className="ah">Longitude</label>
                <input
                    className="input-hotl"
                    type="number"
                    step="any"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleChange}
                    required
                />

                <label className="ah">Email</label>
                <input
                    className="input-hotl"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <button type="submit">Add Airport</button>
            </form>
        </div>
    );
}

export default AddAirport;
