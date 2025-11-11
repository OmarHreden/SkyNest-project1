import React, { useState } from 'react';
import axios from 'axios';
import '../../Style-SA/Add_hotel.css';

function AddHotel() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    email: '',
    latitude: '',
    longitude: ''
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

    try {
      const res = await axios.post(
        'http://localhost:8080/super_admin/hotel/create-hotel',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          withCredentials: true
        }
      );

      
      console.log(res.data);
    } catch (err) {
      
      console.error(err);
    }
  };

  return (
    <div className="form-container-ah">
      <h2>Add Hotel</h2>
      <form onSubmit={handleSubmit}>
        <label className="ah">Hotel Name</label>
        <input className="input-hotl" type="text" name="name" onChange={handleChange} required />

        <label className="ah">Description</label>
        <textarea name="description" onChange={handleChange} required />

        <label className="ah">Address</label>
        <input className="input-hotl" type="text" name="address" onChange={handleChange} required />

        <label className="ah">Email</label>
        <input className="input-hotl" type="email" name="email" onChange={handleChange} required />

        <label className="ah">Latitude</label>
        <input className="input-hotl" type="number" step="any" name="latitude" onChange={handleChange} required />

        <label className="ah">Longitude</label>
        <input className="input-hotl" type="number" step="any" name="longitude" onChange={handleChange} required />

        <button type="submit">Add Hotel</button>
      </form>
    </div>
  );
}

export default AddHotel;
