import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getAdminProfile, editAdminProfile, UserInfo, UserRequestInfo } from "@/services/adminApi";

export default function AdminProfile() {
  const [profile, setProfile] = useState<UserInfo | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UserRequestInfo>({
    fullName: '',
    password: '',
    latitude: 0,
    longitude: 0
  });

  const { toast } = useToast();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profileData = await getAdminProfile();
      setProfile(profileData);
      setFormData({
        fullName: profileData.fullName,
        password: '',
        latitude: profileData.latitude,
        longitude: profileData.longitude,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "eror",
        description: "error in get profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'latitude' || name === 'longitude' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      if (!formData.fullName.trim()) {
        toast({
          title: "error",
          description: "full name is required",
          variant: "destructive",
        });
        return;
      }

      if (formData.password && formData.password.length < 8) {
        toast({
          title: "error",
          description: "password must be more 8 char",
          variant: "destructive",
        });
        return;
      }

      const response = await editAdminProfile(formData);
      
      if (response.message === "Successfully Updated") {
        toast({
          title: "success",
          description: "profile updated successfully",
        });
        setEditMode(false);
        fetchProfile(); 
      } else {
        toast({
          title: "error",
          description: response.message || "error in update profile",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "error",
        description: "error in update profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName,
        password: '',
        latitude: profile.latitude,
        longitude: profile.longitude,
      });
    }
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">loading...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600">error in get profile</p>
          <Button onClick={fetchProfile} className="mt-4">try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Profile</h1>
        <p className="text-gray-600 mt-2">Manage your profile information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">
              {profile.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-semibold">{profile.fullName}</h3>
              {profile.email && (
                <p className="text-sm text-gray-600">{profile.email}</p>
              )}
              {profile.level && (
                <p className="text-sm text-gray-500">level: {profile.level}</p>
              )}
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName">full name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="password">new password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  placeholder="leave it empty if you don't want to change it"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  password must be more 8 char
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="latitude">latitude</Label>
                <Input
                  id="latitude"
                  name="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="longitude">longitude</Label>
                <Input
                  id="longitude"
                  name="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            {editMode ? (
              <>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {saving ? "saving..." : "save changes"}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  disabled={saving}
                >
                  cancel
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setEditMode(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                edit profile
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
