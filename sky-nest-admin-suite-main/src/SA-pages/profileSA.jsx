import { useEffect, useState } from 'react';
import axios from 'axios';
import "../Style-SA/Profile_SA.css"; 
export default function SuperAdminProfile() {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', password: '', latitude: 0, longitude: 0 });

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('http://localhost:8080/super_admin/profile', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => {
      setProfile(res.data);
      setFormData({
        fullName: res.data.fullName,
        password: '',
        latitude: res.data.latitude,
        longitude: res.data.longitude,
      });
    });
  }, []);

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.post('http://localhost:8080/super_admin/editProfile', formData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.data.message === 'Successfully Updated') setEditMode(false);
  };

  if (!profile) return <div className="loading">loading</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.fullName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="profile-name">{profile.fullName}</h2>
          <p className="profile-email">{profile.email}</p>
          <p className="profile-level">Level: {profile.level}</p>
        </div>
      </div>

      <div className="profile-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              disabled={!editMode}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={!editMode}
            />
          </div>
          <div className="form-group">
            <label>Latitude</label>
            <input
              type="number"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              disabled={!editMode}
            />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input
              type="number"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              disabled={!editMode}
            />
          </div>
        </div>

        <div className="form-actions">
          {editMode ? (
            <>
              <button onClick={() => setEditMode(false)} className="btn cancel">Cancel</button>
              <button onClick={handleSave} className="btn save">Save</button>
            </>
          ) : (
            <button onClick={() => setEditMode(true)} className="btn edit">Edit Profile</button>
          )}
        </div>
      </div>
    </div>
  );
}
