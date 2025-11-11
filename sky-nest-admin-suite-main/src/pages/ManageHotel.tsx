import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { Building2, UploadCloud } from "lucide-react";

type Hotel = {
    id: number;
    name: string;
    address: string;
    description: string;
    avgRating: number;
    imageDTOList: { id: number; imageUrl: string }[];
};

type Place = {
    placeId: number;
    placeName: string;
    description: string;
    imageDTOList: { id: number; imageUrl: string }[];
};

export default function ManageHotel() {
    const location = useLocation();
    const hotel: Hotel | undefined = location.state?.hotel;

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");

    const [placeName, setPlaceName] = useState("");
    const [placeDescription, setPlaceDescription] = useState("");
    const [placeImage, setPlaceImage] = useState<File | null>(null);
    const [places, setPlaces] = useState<Place[]>([]);
   
    const fetchPlaces = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `http://localhost:8080/admin/hotel/show-hotelPlace/${hotel?.id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log("show hotel place", res.data);
            setPlaces(res.data);
            return res.data;
        } catch (err) {
            console.error("Error fetching places:", err);
            return [];
        }
    };

    useEffect(() => {
        if (!hotel) return;
        fetchPlaces();
    }, [hotel?.id]);

       

    if (!hotel) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500 font-medium">No hotel data provided.</p>
            </div>
        );
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        const token = localStorage.getItem("token");
        if (!token) {
            setMessage("No token found. Please login.");
            return;
        }

        const formData = new FormData();
        formData.append("hotelId", hotel.id?.toString() || "");
        formData.append("image", selectedFile);

        try {
            setUploading(true);
            const res = await axios.post(
                "http://localhost:8080/admin/hotel/upload",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (res.data.message === "successfully uploaded") {
                setMessage("Image uploaded successfully!");
                setSelectedFile(null);
                fetchHotelImages();
            } else {
                setMessage("Upload failed. Try again.");
            }
        } catch (err) {
            console.error(err);
            setMessage("Error uploading image.");
        } finally {
            setUploading(false);
        }
    };

    const fetchHotelImages = async () => {
        
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                "http://localhost:8080/admin/hotel/showHotel_direct",
                { headers: { Authorization: `Bearer ${token}` } ,
                    responseType: "blob",
            }
            );
            console.log("showhote direact :"+res.data);

            const updatedHotel = res.data.find((h: Hotel) => h.id === hotel.id);
            if (updatedHotel) hotel.imageDTOList = updatedHotel.imageDTOList;
        } catch (err) {
            console.error("Error fetching hotel images:", err);
        }
    };

    // const handleCreatePlace = async () => {
    //     try {
    //         const token = localStorage.getItem("token");
    //       
    //         const res = await axios.post(
    //             "http://localhost:8080/admin/hotel/createPlace",
    //             { placeName, description: placeDescription, hotelId: hotel.id },
    //             { headers: { Authorization: `Bearer ${token}` } }
    //         );
    //         const newPlace = res.data;
    //         console.log("plac id "+newPlace.id);
            
    //         // setPlaces((prev) => [...prev, newPlace]);
    //         // fetchPlaces();
    //        
    //         if (placeImage) {
    //             const formData = new FormData();
    //             formData.append("placeId", newPlace.id);
    //             formData.append("file", placeImage);
    //             await axios.post("http://localhost:8080/admin/hotel/uploadImageToPlace", formData, {
    //                 headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
    //             });
    //            
    //             // fetchPlaces();
    //         }

    //        
    //         setPlaceName("");
    //         setPlaceDescription("");
    //         setPlaceImage(null);
    //     } catch (err) {
    //         console.error("error creating place:", err);
    //     }
    // };
    const handleCreatePlace = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await axios.post(
                "http://localhost:8080/admin/hotel/createPlace",
                { placeName, description: placeDescription, hotelId: hotel.id },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // console.log("response from createplace:", res.data);

            const updatedPlaces = await fetchPlaces();

            if (placeImage && updatedPlaces.length > 0) {
                const newPlace = updatedPlaces[updatedPlaces.length - 1];    
                const formData = new FormData();
                formData.append("placeId", String(newPlace.placeId));
                formData.append("file", placeImage);
                console.log("id place"+newPlace.placeId)

                await axios.post(
                    "http://localhost:8080/admin/hotel/uploadImageToPlace",
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );

                console.log(" image uploded for place:", newPlace.id);

                await fetchPlaces();
            }

            setPlaceName("");
            setPlaceDescription("");
            setPlaceImage(null);
        } catch (err) {
            console.error("error creating place:", err);
        }
    };


    const handleDeletePlace = async (placeId: number) => {
        console.log("id place" + placeId);
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8080/admin/hotel/deletePlace/${placeId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setPlaces((prev) => prev.filter((p) => p.placeId !== placeId));
        } catch (err) {
            console.error("error delting place:", err);
        }
    };

    const handleEditPlace = async (placeId: number) => {

        const newName = prompt("New Place Name:");
        const newDesc = prompt("New Description:");
        if (!newName || !newDesc) return;
        console.log("id place" + placeId);

        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `http://localhost:8080/admin/hotel/update-hotelPlace/${placeId}`,
                null,
                {
                    params: { placeName: newName, placeDescription: newDesc },
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setPlaces((prev) =>
                prev.map((p) => (p.placeId === placeId ? { ...p, placeName: newName, description: newDesc } : p))
            );
        } catch (err) {
            console.error("error updatin place:", err);
        }
    };

    return (
        <div className="space-y-6">

            <div className="flex items-center gap-4">
                <Building2 className="h-10 w-10 text-primary" />
                <div>
                    <h1 className="text-2xl font-bold text-foreground">{hotel.name}</h1>
                    <p className="text-muted-foreground">{hotel.address}</p>
                </div>
            </div>

            <Card className="shadow-elegant">
                <CardHeader>
                    <CardTitle>Hotel Description</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>{hotel.description}</p>
                </CardContent>
            </Card>

            <Card className="shadow-elegant">
                <CardHeader>
                    <CardTitle>Upload Hotel Image</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input type="file" onChange={handleFileChange} />
                    <Button
                        variant="default"
                        onClick={handleUpload}
                        disabled={!selectedFile || uploading}
                        className="flex items-center gap-2"
                    >
                        <UploadCloud className="h-4 w-4" />
                        {uploading ? "Uploading..." : "Upload Image"}
                    </Button>
                    {message && <p className="text-sm text-foreground">{message}</p>}
                </CardContent>
            </Card>

            {hotel.imageDTOList && hotel.imageDTOList.length > 0 && (
                <Card className="shadow-elegant">
                    <CardHeader>
                        <CardTitle>Existing Hotel Images</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {hotel.imageDTOList.map((img) => (
                            <img
                                key={img.id}
                                src={img.imageUrl}
                                alt={`Hotel ${hotel.name}`}
                                className="w-full h-32 object-cover rounded-lg"
                            />
                        ))}
                    </CardContent>
                </Card>
            )}

            <Card className="shadow-elegant">
                <CardHeader>
                    <CardTitle>Add New Place Near Hotel</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input
                        placeholder="Place Name"
                        value={placeName}
                        onChange={(e) => setPlaceName(e.target.value)}
                    />
                    <Input
                        placeholder="Description"
                        value={placeDescription}
                        onChange={(e) => setPlaceDescription(e.target.value)}
                    />
                    <Input type="file" onChange={(e) => setPlaceImage(e.target.files?.[0] || null)} />
                    <Button
                        variant="default"
                        onClick={handleCreatePlace}
                        disabled={!placeName || !placeDescription}
                    >
                        Create Place
                    </Button>
                </CardContent>
            </Card>

            {places.length > 0 && (
                <Card className="shadow-elegant">
                    <CardHeader>
                        <CardTitle>Existing Places Near Hotel</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {places.map((place) => (
                            <div key={place.placeId} className="border p-2 rounded">
                                <h3 className="font-semibold">{place.placeName}</h3>
                                <p className="text-sm text-muted-foreground">{place.description}</p>
                                {place.imageDTOList && place.imageDTOList[0] && (
                                    <img
                                        src={place.imageDTOList[0].imageUrl}
                                        alt={place.placeName}
                                        className="w-full h-32 object-cover rounded-lg mt-2"
                                    />
                                )}
                                <div className="flex gap-2 mt-2">
                                    <Button size="sm" variant="default" onClick={() => handleEditPlace(place.placeId)}>
                                        Edit
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleDeletePlace(place.placeId)}>
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
