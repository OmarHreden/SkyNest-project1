import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Plus,
  Search,
  MapPin,
  Star,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Hotel = {
  id: number;
  name: string;
  address: string;
  description: string;
  avgRating: number;
  imageDTOList: { id: number; imageUrl: string }[];
};

export default function Hotels() {
  const [searchTerm, setSearchTerm] = useState("");
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [hotelImages, setHotelImages] = useState<{ [key: number]: string }>({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.error("No token found");
          setHotels([]);
          return;
        }

        const res = await axios.get(
          "http://localhost:8080/admin/hotel/showHotel_direct",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const hotelsData = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.data)
            ? res.data.data
            : [];

        setHotels(hotelsData);

        hotelsData.forEach((hotel: Hotel) => {
          if (hotel.imageDTOList && hotel.imageDTOList.length > 0) {
            fetchHotelImage(hotel.id, hotel.imageDTOList[0].imageUrl);
          }
        });

        console.log("Hotels fetched:", hotelsData);
      } catch (err) {
        console.error("Error: Failed to fetch hotels", err);
        setHotels([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  const fetchHotelImage = async (hotelId: number, fileName: string) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return;

    
    const cleanFileName = fileName.split("/").pop(); 

    
    const url = `http://localhost:8080/HotelImage/${cleanFileName}`;

    console.log(" Fetching from:", url);
    console.log("token:", token);

    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "blob",
    });

    const imageUrl = URL.createObjectURL(res.data);
    setHotelImages((prev) => ({ ...prev, [hotelId]: imageUrl }));
  } catch (err) {
    console.error(" Error fetching image for hotel", hotelId, err);
  }
};


  const filteredHotels = Array.isArray(hotels)
    ? hotels.filter(
      (hotel) =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.address.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : [];

  return (
    <div className="space-y-6">
    
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Hotels</h1>
          <p className="text-muted-foreground">
            Manage your hotel properties and monitor their performance.
          </p>
        </div>
      </div>

      <Card className="shadow-elegant">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search hotels by name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      
      {loading && (
        <Card className="shadow-elegant">
          <CardContent className="text-center py-12">Loading hotels...</CardContent>
        </Card>
      )}

      
      {!loading && filteredHotels.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => (
            <Card
              key={hotel.id}
              className="shadow-elegant hover:shadow-lg transition-smooth group"
            >
              <div className="relative">
                <img
                  src={hotelImages[hotel.id] || "data:image/svg+xml;utf8,\
<svg xmlns='http://www.w3.org/2000/svg' width='400' height='250'>\
<rect width='100%' height='100%' fill='%23e5e7eb'/>\
<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='20' fill='%236b7280'>Hotel</text>\
</svg>"}
                  alt={hotel.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-3 right-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/80 backdrop-blur-sm hover:bg-white/90"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Eye className="h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          navigate(`/hotels/${hotel.id}/manage`, { state: { hotel } })
                        }
                      >
                        <Edit className="h-4 w-4" />
                        Manage
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                        Delete Hotel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{hotel.name}</CardTitle>
                    <div className="flex items-center gap-1 text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4" />
                      <span className="text-sm">{hotel.address}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{hotel.avgRating || 0}</span>
                    <span className="text-muted-foreground text-sm">rating</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{hotel.description}</p>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        navigate(`/hotels/${hotel.id}/rooms`, { state: { hotel } })
                      }
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        navigate(`/hotels/${hotel.id}/manage`, { state: { hotel } })
                      }
                    >
                      <Edit className="h-4 w-4" />
                      Manage
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && filteredHotels.length === 0 && (
        <Card className="shadow-elegant">
          <CardContent className="text-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No hotels found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm
                ? "No hotels match your search criteria."
                : "You haven't added any hotels yet."}
            </p>
            <Button variant="premium">
              <Plus className="h-4 w-4" />
              Add Your First Hotel
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
