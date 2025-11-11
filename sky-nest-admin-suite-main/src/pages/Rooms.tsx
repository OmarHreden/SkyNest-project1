import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddRoomDialog } from "@/components/rooms/AddRoomDialog";
import { Search, ArrowLeft, DollarSign, Trash2, Image } from "lucide-react";
import { getAllRooms, getRoomImageUrl, deleteRoom } from "../services/roomApi";
import { UploadRoomImageDialog } from "../pages/UploadRoomImageDialog";
import { toast } from "@/components/ui/use-toast";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";

type Room = {
  id?: number;
  roomId?: number;
  room_type?: string;
  room_count?: number;
  status?: "Empty" | "Booking" | "Maintenance" | string;
  imageDTOList?: { imageUrl: string }[];
  basePrice?: number;
  currentPrice?: number;
  numberOfPerson?: number;
  numberOfBed?: number;
  isHasKitchen?: boolean;
  hotelName?: string;
  location?: string;
};

export default function Rooms() {
  const { hotelId } = useParams();
  const navigate = useNavigate();
const[newBasePrice,setNewBasePrice]=useState("");
const[newCurrentPrice,setNewCurrentPrice]=useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomImages, setRoomImages] = useState<{ [key: number]: string }>({});

  console.log(rooms);

  const fetchRoomImage = async (roomId: number, imageUrl: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      console.log(" Fetching image for room", roomId, "from:", imageUrl);

      const res = await axios.get(imageUrl, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const imageBlobUrl = URL.createObjectURL(res.data);
      setRoomImages((prev) => ({ ...prev, [roomId]: imageBlobUrl }));
      console.log(" image loaded for room", roomId, "URL:", imageBlobUrl);
    } catch (err) {
      console.error(" error fetching image for room", roomId, err);
    }
  };

  const isRoomLike = (item: unknown): item is Room => {
    if (!item || typeof item !== "object") return false;
    const obj = item as Record<string, unknown>;
    return (
      typeof obj === "object" && (
        "room_type" in obj ||
        "roomId" in obj ||
        "id" in obj
      )
    );
  };

  const extractRooms = (raw: unknown): Room[] => {
    const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
    const getArrayField = (obj: unknown, key: string): unknown[] | null => {
      if (!isObject(obj)) return null;
      const value = obj[key];
      return Array.isArray(value) ? value : null;
    };
    const candidates = Array.isArray(raw)
      ? raw
      : getArrayField(raw, "rooms")
      ?? getArrayField(raw, "data")
      ?? getArrayField(raw, "content")
      ?? getArrayField(raw, "roomDTOList")
      ?? [];
    return (candidates as unknown[]).filter(isRoomLike) as Room[];
  };

  const fetchRooms = async () => {
    if (!hotelId) return;
    try {
      const res = await getAllRooms(Number(hotelId));
      console.log("Rooms fetched:", res.data);
      const roomsData = extractRooms(res?.data as unknown);
      setRooms(roomsData);
      // fetch images
      roomsData.forEach((room: Room) => {
        if (room.imageDTOList && room.imageDTOList.length > 0) {
          fetchRoomImage(room.id || room.roomId || 0, room.imageDTOList[0].imageUrl);
        }
      });
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      if (!hotelId) return;
      await fetchRooms();
    };
    run();

    return () => {
      Object.values(roomImages).forEach(blobUrl => {
        URL.revokeObjectURL(blobUrl);
      });
    };
  }, [hotelId]);

  const handleRoomAdded = (newRoom: Room) => {
   
    if (!isRoomLike(newRoom)) {
      fetchRooms();
      return;
    }
    setRooms(prev => {
      const merged = [...prev, newRoom];
      return merged;
    });
    if (newRoom.imageDTOList && newRoom.imageDTOList.length > 0) {
      fetchRoomImage(newRoom.id || newRoom.roomId || 0, newRoom.imageDTOList[0].imageUrl);
    }
  };

  const handleRoomDeleted = async (roomId: number) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;
    
    if (room.status === "Booking") {
      toast({
        title: "Cannot delete room",
        description: "Cannot delete a room that is currently booked. Please wait until the booking is completed.",
        variant: "destructive",
      });
      return;
    }
    
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${room.room_type} - Room ${room.room_count}?\n\nThis action cannot be undone.`
    );
    
    if (!confirmDelete) return;
    
    try {
      console.log(" deleting room:", roomId);
      await deleteRoom(Number(hotelId), roomId);
      
      setRooms(prev => prev.filter(room => room.id !== roomId));
      
      setRoomImages(prev => {
        const newImages = { ...prev };
        delete newImages[roomId];
        return newImages;
      });
      
      toast({
        title: "Room deleted successfully",
        description: `${room.room_type} - Room ${room.room_count} has been removed.`,
      });
    } catch (err: unknown) {
      console.error(" failed to delete room:", err);
      
      let errorMessage = "Could not delete the room. Please try again.";
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data) {
        errorMessage = String(err.response.data.message);
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      toast({
        title: "error deleting room",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const updateRoomPrice = async (roomId: number, basePrice: number, currentPrice: number) => {
    console.log(" updateRoomPrice function called with:", { roomId, basePrice, currentPrice });
    
    try {
      const token = localStorage.getItem("token");
      if (!token) {
      
        toast({ title: ".", variant: "destructive" });
        return false;
      }

      if (!hotelId) {
        console.log(" no hotelId found");
        toast({ title: "hotel ID not found", variant: "destructive" });
        return false;
      }

      console.log(" updating room price:", {
        hotelId,
        roomId,
        basePrice,
        currentPrice,
        url: `http://localhost:8080/admin/room/update_price/${hotelId}`,
        params: { roomId, price: currentPrice },
        token: token.substring(0, 20) + "..." // Show first 20 chars of token
      });

      console.log(" sending request to:", `http://localhost:8080/admin/room/update_price/${hotelId}`);
      console.log(" with params:", { roomId, price: currentPrice });

     
      const res = await axios.post(
        `http://localhost:8080/admin/room/update_price/${hotelId}`,
        null,
        {
          params: { roomId, price: currentPrice }, 
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );
      
    
      
      if (res.data.message === "Successfully  updated price") {
        
        toast({ title: "Price updated successfully" });
        return true;
      } else {
      
        toast({ title: res.data.message || "Failed to update price", variant: "destructive" });
        return false;
      }
    } catch (err: unknown) {
     
      
      
      let errorMessage = "failed to update price";
      if (err && typeof err === 'object' && 'response' in err) {
        const response = err as { response?: { data?: { message?: string }, status?: number } };
        if (response?.response?.data?.message) {
          errorMessage = response.response.data.message;
        } else if (response?.response?.status) {
          if (response.response.status === 403) {
            errorMessage = "   try logging  again.";
          } else if (response.response.status === 401) {
            errorMessage = "please login again.";
          } else {
            errorMessage = ` ${response.response.status}`;
          }
        }
      }
      
     
      toast({ title: errorMessage, variant: "destructive" });
      return false;
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch =
      room.room_count?.toString().includes(searchTerm) ||
      room.room_type?.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "all") return matchesSearch;
    if (activeTab === "available") return matchesSearch && room.status === "Empty";
    if (activeTab === "booked") return matchesSearch && room.status === "Booking";
    if (activeTab === "maintenance") return matchesSearch && room.status === "Maintenance";

    return matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Empty":
        return <Badge variant="default" className="bg-success">Available</Badge>;
      case "Booking":
        return <Badge variant="secondary" className="bg-primary">Booked</Badge>;
      case "Maintenance":
        return <Badge variant="secondary" className="bg-warning text-warning-foreground">Maintenance</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const roomCounts = {
    all: rooms.length,
    available: rooms.filter(r => r.status === "Empty").length,
    booked: rooms.filter(r => r.status === "Booking").length,
    maintenance: rooms.filter(r => r.status === "Maintenance").length,
  };

  const hotelName = rooms[0]?.hotelName || "Unknown Hotel";
  const hotelLocation = rooms[0]?.location || "Unknown Location";

  if (loading) return <p>Loading...</p>;

  if (!rooms.length) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-2">no rooms found</h2>
        <p className="text-muted-foreground mb-4">
          This hotel doesn't have any rooms 
        </p>
        <div className="flex gap-2 justify-center">
          <Button onClick={() => navigate("/hotels")} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Hotels
          </Button>
          <Button 
            onClick={() => window.location.reload()} 
            variant="default"
          >
             retry
          </Button>
          <AddRoomDialog
            hotelId={Number(hotelId)}
            onRoomAdded={handleRoomAdded}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
     
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/hotels")}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{hotelName} - Rooms</h1>
            <p className="text-muted-foreground">{hotelLocation} • Manage rooms and pricing</p>
          </div>
        </div>
        <AddRoomDialog
          hotelId={Number(hotelId)}
          onRoomAdded={handleRoomAdded}
        />
      </div>

     
      <Card className="shadow-elegant">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search rooms by number or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All Rooms ({roomCounts.all})</TabsTrigger>
              <TabsTrigger value="available">Available ({roomCounts.available})</TabsTrigger>
              <TabsTrigger value="booked">Booked ({roomCounts.booked})</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance ({roomCounts.maintenance})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

     
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map(room => {
          console.log(" room data:", {
            id: room.id,
            roomId: room.roomId,
            room_type: room.room_type,
            imageDTOList: room.imageDTOList
          });
          
          return (
            <Card key={room.id} className="shadow-elegant hover:shadow-lg transition-smooth group">
              <CardHeader className="pb-2">
                <CardTitle>{room.room_type} - Room {room.room_count}</CardTitle>
                {getStatusBadge(room.status)}
              </CardHeader>
              
              {(() => {
                const hasImages = room.imageDTOList && room.imageDTOList.length > 0;
                const roomId = room.id || 0;
                const imageBlobUrl = roomImages[roomId];
                
               
                
                if (hasImages && imageBlobUrl) {
                  return (
                    <div className="relative">
                      <img 
                        src={imageBlobUrl} 
                        alt={`${room.room_type} Room`} 
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          console.error("image failed  load:", imageBlobUrl);
                          const imgElement = e.currentTarget as HTMLImageElement;
                          imgElement.style.display = 'none';
                          const fallbackDiv = imgElement.nextElementSibling as HTMLDivElement;
                          if (fallbackDiv) {
                            fallbackDiv.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="hidden w-full h-48 bg-gray-200 flex items-center justify-center">
                        <span className="text-muted-foreground">Image failed  load</span>
                      </div>
                    </div>
                  );
                } else if (hasImages && !imageBlobUrl) {
                  return (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <span className="text-muted-foreground">Loading image...</span>
                    </div>
                  );
                } else {
                  return (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  );
                }
              })() as React.ReactElement}
              
              <CardContent className="space-y-1">
                <p>Base Price: ${room.basePrice}</p>
                <p>Current Price: ${room.currentPrice}</p>
                <p>Capacity: {room.numberOfPerson} persons</p>
                <p>Beds: {room.numberOfBed}</p>
                <p>Kitchen: {room.isHasKitchen ? "Yes" : "No"}</p>
                <div className="flex gap-2 mt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <DollarSign className="h-4 w-4 mr-2" />
                        Update Price
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Price for {room.room_type} - Room {room.room_count}</DialogTitle>
                        <DialogDescription>
                          Current Base Price: ${room.basePrice} | Current Price: ${room.currentPrice}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">New Base Price</label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="New Base Price"
                            value={newBasePrice || room.basePrice || 0}
                            onChange={(e) => setNewBasePrice(Number(e.target.value))}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">New Current Price</label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="New Current Price"
                            value={newCurrentPrice || room.currentPrice || 0}
                            onChange={(e) => setNewCurrentPrice(Number(e.target.value))}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" onClick={() => {
                            setUpdatingPriceId(null);
                            setNewBasePrice(0);
                            setNewCurrentPrice(0);
                          }}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={async () => {
                              const basePrice = newBasePrice || room.basePrice || 0;
                              const currentPrice = newCurrentPrice || room.currentPrice || 0;
                              
                              if (basePrice <= 0 || currentPrice <= 0) {
                                toast({ title: "Prices must be greater than zero", variant: "destructive" });
                                return;
                              }
                              
                              const success = await updateRoomPrice(room.roomId || room.id , basePrice, currentPrice);
                            
                            }}
                          >
                            Update Price
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={() => handleRoomDeleted(room.id || 0)}
                    disabled={room.status === "Booking"}
                    title={room.status === "Booking" ? "Cannot delete booked room" : "Delete room"}
                    className="hover:bg-destructive/90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <UploadRoomImageDialog 
                    hotelId={Number(hotelId)} 
                    roomId={room.roomId || room.id} 
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}