import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Building2, Bed, Calendar, DollarSign, TrendingUp, Users, MapPin, Star, Plane } from "lucide-react";
import { 
  getTotalBalanceForHotel, 
  getBookingsForHotel, 
  getRoomsCountForHotel, 
  getAllHotels 
} from "../services/dashboardApi";
import { 
  getTotalBalanceForAirport, 
  getBookingsForAirport, 
  getAllAirports 
} from "../services/airportApi";

type Hotel = {
  id: number;
  name: string;
  address: string;
};

type Airport = {
  id: number;
  name: string;
  location: string;
};

type DashboardStats = {
  totalRooms: number;
  totalBalance: number;
  totalBookings: number;
};

type MonthlyBookings = {
  month: string;
  bookings: number;
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("hotels");
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);
  const [selectedAirportId, setSelectedAirportId] = useState<number | null>(null);
  const [hotelStats, setHotelStats] = useState<DashboardStats>({
    totalRooms: 0,
    totalBalance: 0,
    totalBookings: 0
  });
  const [airportStats, setAirportStats] = useState<DashboardStats>({
    totalRooms: 0,
    totalBalance: 0,
    totalBookings: 0
  });
  const [monthlyHotelBookings, setMonthlyHotelBookings] = useState<MonthlyBookings[]>([]);
  const [monthlyAirportBookings, setMonthlyAirportBookings] = useState<MonthlyBookings[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log(" Fetching hotels and airports");
        const [hotelsData, airportsData] = await Promise.all([
          getAllHotels(),
          getAllAirports()
        ]);
        
        console.log(" Hotels data:", hotelsData);
        console.log(" Airports data:", airportsData);
        
      
        const normalizedHotels = (Array.isArray(hotelsData) ? hotelsData : [])
          .filter((hotel: unknown) => hotel && typeof hotel === 'object' && hotel !== null && 'id' in hotel && hotel.id !== undefined && hotel.id !== null)
          .map((hotel: unknown) => ({ ...(hotel as Record<string, unknown>), id: Number((hotel as Record<string, unknown>).id) })) as Hotel[];
        
       
        const normalizedAirports = (Array.isArray(airportsData) ? airportsData : [])
          .filter((airport: unknown) => {
            if (!airport || typeof airport !== 'object' || airport === null) return false;
            const airportObj = airport as Record<string, unknown>;
            
            const hasId = 'id' in airportObj && airportObj.id !== undefined && airportObj.id !== null;
            const hasAirportId = 'airportId' in airportObj && airportObj.airportId !== undefined && airportObj.airportId !== null;
            return hasId || hasAirportId;
          })
          .map((airport: unknown) => {
            const airportObj = airport as Record<string, unknown>;
            
            const idValue = airportObj.airportId !== undefined ? airportObj.airportId : airportObj.id;
            return { ...airportObj, id: Number(idValue) };
          }) as Airport[];
        
        setHotels(normalizedHotels);
        setAirports(normalizedAirports);
        
        if (normalizedHotels.length > 0) {
          console.log(" Setting selected hotel ID:", normalizedHotels[0].id);
          setSelectedHotelId(normalizedHotels[0].id);
        }
        if (normalizedAirports.length > 0) {
          console.log(" Setting selected airport ID:", normalizedAirports[0].id);
          setSelectedAirportId(normalizedAirports[0].id);
        }
      } catch (error) {
        console.error(" Failed to fetch data:", error);
        setHotels([]);
        setAirports([]);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchHotelStats = async () => {
      if (!selectedHotelId) return;
      
      setLoading(true);
      try {
        const [roomsCount, totalBalance, currentMonthBookings] = await Promise.all([
          getRoomsCountForHotel(selectedHotelId),
          getTotalBalanceForHotel(selectedHotelId),
          getBookingsForHotel(selectedHotelId, currentMonth, currentYear)
        ]);

        setHotelStats({
          totalRooms: roomsCount,
          totalBalance: totalBalance,
          totalBookings: currentMonthBookings
        });

        const monthlyData: MonthlyBookings[] = [];
        const monthNames = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];

        for (let i = 5; i >= 0; i--) {
          const targetMonth = currentMonth + i;
          const targetYear = currentYear;
          let month = targetMonth;
          let year = targetYear;
          
          if (month > 12) {
            month -= 12;
            year += 1;
          }

          const bookings = await getBookingsForHotel(selectedHotelId, month, year);
          monthlyData.push({
            month: monthNames[month - 1],
            bookings: bookings
          });
        }

        setMonthlyHotelBookings(monthlyData);
      } catch (error) {
        console.error("Failed to fetch hotel stats:", error);
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === "hotels") {
      fetchHotelStats();
    }
  }, [selectedHotelId, currentMonth, currentYear, activeTab]);

  useEffect(() => {
    const fetchAirportStats = async () => {
      if (!selectedAirportId) return;
      
      setLoading(true);
      try {
        const [totalBalance, currentMonthBookings] = await Promise.all([
          getTotalBalanceForAirport(selectedAirportId),
          getBookingsForAirport(selectedAirportId, currentMonth, currentYear)
        ]);

        setAirportStats({
          totalRooms: 0,    
          totalBalance: totalBalance,
          totalBookings: currentMonthBookings
        });

        const monthlyData: MonthlyBookings[] = [];
        const monthNames = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];

        for (let i = 5; i >= 0; i--) {
          const targetMonth = currentMonth + i;
          const targetYear = currentYear;
          let month = targetMonth;
          let year = targetYear;
          
          if (month > 12) {
            month -= 12;
            year += 1;
          }

          const bookings = await getBookingsForAirport(selectedAirportId, month, year);
          monthlyData.push({
            month: monthNames[month - 1],
            bookings: bookings
          });
        }

        setMonthlyAirportBookings(monthlyData);
      } catch (error) {
        console.error("Failed to fetch airport stats:", error);
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === "airports") {
      fetchAirportStats();
    }
  }, [selectedAirportId, currentMonth, currentYear, activeTab]);

  const selectedHotel = hotels.find(h => h.id === selectedHotelId);
  const selectedAirport = airports.find(a => a.id === selectedAirportId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            {activeTab === "hotels" 
              ? (selectedHotel ? `Viewing stats for ${selectedHotel.name}` : "Select a hotel to view stats")
              : (selectedAirport ? `Viewing stats for ${selectedAirport.name}` : "Select an airport to view stats")
            }
          </p>
        </div>
        
       
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="hotels" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Hotels
          </TabsTrigger>
          <TabsTrigger value="airports" className="flex items-center gap-2">
            <Plane className="h-4 w-4" />
            Airports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hotels" className="space-y-6">
          <div className="flex items-center gap-4">
            {hotels.length > 0 ? (
              <Select value={selectedHotelId ? selectedHotelId.toString() : ""} onValueChange={(value) => setSelectedHotelId(Number(value))}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select a hotel" />
                </SelectTrigger>
                <SelectContent>
                  {hotels.map((hotel) => (
                    <SelectItem key={hotel.id} value={hotel.id?.toString() || ""}>
                      {hotel.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="text-muted-foreground">No hotels available</div>
            )}
          </div>

          {selectedHotel ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="shadow-elegant hover:shadow-lg transition-smooth">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total Rooms
                    </CardTitle>
                    <Bed className="h-5 w-5 text-success" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {loading ? "..." : hotelStats.totalRooms}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Available rooms in {selectedHotel.name}
                    </p>
                  </CardContent>
                </Card>

                <Card className="shadow-elegant hover:shadow-lg transition-smooth">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total Balance
                    </CardTitle>
                    <DollarSign className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {loading ? "..." : `$${hotelStats.totalBalance.toLocaleString()}`}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Current balance for {selectedHotel.name}
                    </p>
                  </CardContent>
                </Card>

                <Card className="shadow-elegant hover:shadow-lg transition-smooth">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Current Month Bookings
                    </CardTitle>
                    <Calendar className="h-5 w-5 text-warning" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {loading ? "..." : hotelStats.totalBookings}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Bookings in {new Date(currentYear, currentMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Next 6 Months Bookings - {selectedHotel.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading booking data...</div>
                  ) : (
                    <div className="space-y-4">
                      {monthlyHotelBookings.map((monthData, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <div className="w-24 text-sm font-medium text-muted-foreground">
                            {monthData.month}
                          </div>
                          <div className="flex-1">
                            <div className="bg-muted rounded-full h-3">
                              <div 
                                className="bg-primary h-3 rounded-full transition-all duration-300"
                                style={{ 
                                  width: `${Math.min((monthData.bookings / Math.max(...monthlyHotelBookings.map(m => m.bookings))) * 100, 100)}%` 
                                }}
                              />
                            </div>
                          </div>
                          <div className="w-16 text-right font-semibold text-foreground">
                            {monthData.bookings}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="shadow-elegant">
              <CardContent className="text-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No hotel selected</h3>
                <p className="text-muted-foreground">Please select a hotel from the dropdown above to view its statistics.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Airports Tab */}
        <TabsContent value="airports" className="space-y-6">
          {/* Airport Selector */}
          <div className="flex items-center gap-4">
            {airports.length > 0 ? (
              <Select value={selectedAirportId ? selectedAirportId.toString() : ""} onValueChange={(value) => setSelectedAirportId(Number(value))}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select an airport" />
                </SelectTrigger>
                <SelectContent>
                  {airports.map((airport) => (
                    <SelectItem key={airport.id} value={airport.id?.toString() || ""}>
                      {airport.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="text-muted-foreground">No airports available</div>
            )}
          </div>

          {selectedAirport ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="shadow-elegant hover:shadow-lg transition-smooth">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total Balance
                    </CardTitle>
                    <DollarSign className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {loading ? "..." : `$${airportStats.totalBalance.toLocaleString()}`}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Current balance for {selectedAirport.name}
                    </p>
                  </CardContent>
                </Card>

                <Card className="shadow-elegant hover:shadow-lg transition-smooth">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Current Month Bookings
                    </CardTitle>
                    <Calendar className="h-5 w-5 text-warning" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {loading ? "..." : airportStats.totalBookings}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Bookings in {new Date(currentYear, currentMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Next 6 Months Bookings - {selectedAirport.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading booking data...</div>
                  ) : (
                    <div className="space-y-4">
                      {monthlyAirportBookings.map((monthData, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <div className="w-24 text-sm font-medium text-muted-foreground">
                            {monthData.month}
                          </div>
                          <div className="flex-1">
                            <div className="bg-muted rounded-full h-3">
                              <div 
                                className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                                style={{ 
                                  width: `${Math.min((monthData.bookings / Math.max(...monthlyAirportBookings.map(m => m.bookings))) * 100, 100)}%` 
                                }}
                              />
                            </div>
                          </div>
                          <div className="w-16 text-right font-semibold text-foreground">
                            {monthData.bookings}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="shadow-elegant">
              <CardContent className="text-center py-12">
                <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No airport selected</h3>
                <p className="text-muted-foreground">Please select an airport from the dropdown above to view its statistics.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="w-full justify-start">
            <Building2 className="h-4 w-4 mr-2" />
            Add New Hotel
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Plane className="h-4 w-4 mr-2" />
            Add New Airport
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Bed className="h-4 w-4 mr-2" />
            Add New Room
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Users className="h-4 w-4 mr-2" />
            Manage Bookings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}