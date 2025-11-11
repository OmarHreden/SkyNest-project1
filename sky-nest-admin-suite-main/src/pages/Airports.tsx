import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Eye, 
  Edit, 
  Trash2, 
  Plane, 
  MapPin, 
  Star 
} from "lucide-react";
import { getAllAirports } from "../services/airportApi";
import { UploadAirportImageDialog } from "../components/airports/UploadAirportImageDialog";
import axios from "axios";

type Airport = {
  airportId: number;
  name: string;
  location: string;
  description?: string;
  imageDTOList?: { id: number; imageUrl: string }[];
};

export default function Airports() {
  const navigate = useNavigate();
  const [airports, setAirports] = useState<Airport[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [airportImages, setAirportImages] = useState<{ [key: number]: string }>({});

//   console.log("Airports component mounted"+airports.id);
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const res = await getAllAirports();
        const airportsData = Array.isArray(res) ? res : [];

        setAirports(airportsData);
console.log("airportsData",airportsData[0].airportId);
// console.log("airports",airports[0].airportId);
        airportsData.forEach((airport: any) => {
          const list = Array.isArray(airport.imageDTOList)
            ? airport.imageDTOList
            : Array.isArray(airport.airportImages)
            ? airport.airportImages
            : [];
          if (list.length > 0 && list[0]?.imageUrl) {
            fetchAirportImage(airport.airportId, list[0].imageUrl as string);
          }
        });

        console.log("Airports fetched:", airportsData);
      } catch (err) {
        console.error("Error: Failed to fetch airports", err);
        setAirports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAirports();
  }, [navigate]);

  const fetchAirportImage = async (airportId: number, fileName: string) => {
    try {
      const token = localStorage.getItem("token");
     const cleanFileName = fileName.split("/").pop(); 

    const url = `http://localhost:8080/AirportImage/${cleanFileName}`;

    console.log(" Fetching from:", url);
    console.log("token:", token);

    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "blob",
    });
      const imageUrl = URL.createObjectURL(res.data);
      setAirportImages((prev) => ({ ...prev, [airportId]: imageUrl }));
    } catch (err) {
      console.error("Error fetching image for airport", airportId, err);
    }
  };

  const filteredAirports = Array.isArray(airports)
    ? airports.filter(
        (airport) =>
          airport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          airport.location.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Airports</h1>
          <p className="text-muted-foreground">
            Manage your airport properties and monitor their performance.
          </p>
        </div>
       
      </div>

     
      <Card className="shadow-elegant">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search airports by name or location..."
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
          <CardContent className="text-center py-12">Loading airports...</CardContent>
        </Card>
      )}

     
      {!loading && filteredAirports.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAirports.map((airport) => (
            <Card
              key={airport.airportId}
              className="shadow-elegant hover:shadow-lg transition-smooth group"
            >
              <div className="relative">
                <img
                  src={airportImages[airport.airportId] || "data:image/svg+xml;utf8,\
<svg xmlns='http://www.w3.org/2000/svg' width='400' height='250'>\
<rect width='100%' height='100%' fill='%23e5e7eb'/>\
<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='20' fill='%236b7280'>Airport</text>\
</svg>"}
                  alt={airport.name}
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
                          navigate(`/airports/${airport.airportId}/manage`, { state: { airport } })
                        }
                      >
                        <Edit className="h-4 w-4" />
                        Manage
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                        Delete Airport
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{airport.name}</CardTitle>
                    <div className="flex items-center gap-1 text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4" />
                      <span className="text-sm">{airport.location}</span>
                    </div>
                  </div>
                  <Badge variant="secondary" className="ml-2">
                    <Plane className="h-3 w-3 mr-1" />
                    Airport
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                {airport.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {airport.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Star className="h-4 w-4 text-warning" />
                    <span>4.5</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/airports/${airport.airportId}/manage`, { state: { airport } })
                      }
                    >
                      Manage Airport
                    </Button>
                    <UploadAirportImageDialog airportId={airport.airportId} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

    
      {!loading && filteredAirports.length === 0 && (
        <Card className="shadow-elegant">
          <CardContent className="text-center py-12">
            <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No airports found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? "Try adjusting your search terms." : "Get started by adding your first airport."}
            </p>
            <Button variant="premium">
              <Plus className="h-4 w-4 mr-2" />
              Add New Airport
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
