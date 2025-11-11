import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Style-SA/hotel.css";

export default function AirportsManager() {
  const [airports, setAirports] = useState([]);
  const [filteredAirports, setFilteredAirports] = useState([]);
  const [selectedAirport, setSelectedAirport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchName, setSearchName] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  const fetchAirports = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "http://localhost:8080/super_admin/airport/airports-info",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAirports(res.data);
      setFilteredAirports(res.data);
    } catch (err) {
      setError("Download failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirports();
  }, []);

  const handleSearch = () => {
    const filtered = airports.filter(
      (airport) =>
        airport.name.toLowerCase().includes(searchName.toLowerCase()) &&
        airport.description.toLowerCase().includes(searchLocation.toLowerCase())
    );
    setFilteredAirports(filtered);
  };

  const selectAirport = (airport) => {
    setSelectedAirport(airport);
    setFormData({
      name: airport.name || "",
      ownerEmail: airport.ownerEmail || "",
      description: airport.description || "",
      address: airport.address || "",
      latitude: airport.latitude || "",
      longitude: airport.longitude || "",
      imageDTOS: airport.imageDTOS || [],
    });
  };

  const [formData, setFormData] = useState({
    name: "",
    ownerEmail: "",
    description: "",
    address: "",
    latitude: "",
    longitude: "",
    imageDTOS: [],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    if (!selectedAirport) return;
    try {
      const token = localStorage.getItem("token");
      await axios.put("http://localhost:8080/super_admin/update-airport", {
        airportId: selectedAirport.airportId,
        ...formData,
      });
      alert("The airport has been successfully updated");
      setSelectedAirport(null);
      fetchAirports();
    } catch (err) {
      alert("Failed updating");
    }
  };

  const handleDelete = async () => {
    if (!selectedAirport) return;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete the airport?"
    );
    if (!confirmDelete) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:8080/super_admin/delete-airport?id=${selectedAirport.airportId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("The airport was deleted.");
      setSelectedAirport(null);
      fetchAirports();
    } catch (err) {
      alert("Failed to delete the airport");
    }
  };

  return (
    <div className="container-hotel">
      <h1 className="title-hotel"> Airport Management</h1>

      
      <div style={{ marginBottom: "20px", textAlign: "center" }}>
        <input
          type="text"
          placeholder="search airport name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{ padding: "8px", marginRight: "10px" }}
        />
        <input
          type="text"
          placeholder="search airport description"
          value={searchLocation}
          onChange={(e) => setSearchLocation(e.target.value)}
          style={{ padding: "8px", marginRight: "10px" }}
        />
        <button onClick={handleSearch} className="btn btn-update">
          search
        </button>
      </div>

      {loading && <p>Loading airports....</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

     
      <div className="hotels-list">
        {filteredAirports.map((airport) => (
          <div
            key={airport.airportId}
            className="hotel-card"
            onClick={() => selectAirport(airport)}
          >
            <img
              src={airport.imageDTOS?.[0]?.url || "/no-image.jpg"}
              alt={airport.name}
              className="hotel-image"
            />
            <h3 className="hotel-name">{airport.name}</h3>
            <p className="hotel-location">{airport.description}</p>
          </div>
        ))}
      </div>

     
      {selectedAirport && (
        <div className="form-container-hotel">
          <h2 className="form-title-hotel">
            Editing airport data: {selectedAirport.name}
          </h2>

          <label className="label-hotel">
            Airport Name:
            <input
              className="input"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </label>

          <label className="label-hotel">
            Owner Email:
            <input
              className="input"
              type="email"
              name="ownerEmail"
              value={formData.ownerEmail}
              onChange={handleChange}
            />
          </label>

          <label className="label-hotel">
            Address:
            <input
              className="input"
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </label>

          <label className="label-hotel">
            Description:
            <textarea
              className="textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </label>

          <label className="label-hotel">
            Latitude:
            <input
              className="input"
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
            />
          </label>

          <label className="label-hotel">
            Longitude:
            <input
              className="input"
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
            />
          </label>

          <p>Airport Images:</p>
          <div className="images-container-hotel">
            {formData.imageDTOS.map((img, i) => (
              <img key={i} src={img.url} alt={`صورة ${i + 1}`} className="thumbnail" />
            ))}
          </div>

          <div className="buttons-row-hotel">
            <button className="btn btn-update" onClick={handleUpdate}>
              update
            </button>
            <button className="btn btn-delete" onClick={handleDelete}>
              delete
            </button>
            <button
              className="btn btn-cancel"
              onClick={() => setSelectedAirport(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
