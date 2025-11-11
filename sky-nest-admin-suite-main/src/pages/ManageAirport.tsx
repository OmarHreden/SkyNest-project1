import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { Plane, UploadCloud } from "lucide-react";
import { uploadAirportImage, getAllFlightsForAirport, type FlightResponse, createFlight, updateFlightPrice, updateFlightTime, type FlightRequest, deleteFlight, uploadFlightImage } from "../services/airportApi";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";

type Airport = {
    airportId: number;
    name: string;
    location: string;
    description: string;
    imageDTOList: { id: number; imageUrl: string }[];
};

// Safe error extractor to avoid any-casts
function extractErrorMessage(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null) {
        const maybeResponse = (error as { response?: { data?: unknown } }).response;
        const data = maybeResponse?.data;
        if (data && typeof data === "object" && Object.prototype.hasOwnProperty.call(data, "message")) {
            const msg = (data as { message?: unknown }).message;
            if (typeof msg === "string") return msg;
        }
        try {
            if (data !== undefined) return JSON.stringify(data);
        } catch {
            // ignore
        }
    }
    if (error instanceof Error) return error.message;
    return fallback;
}

export default function ManageAirport() {
    const location = useLocation();
    const airport: Airport | undefined = location.state?.airport;

     
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [flights, setFlights] = useState<FlightResponse[]>([]);
    const [loadingFlights, setLoadingFlights] = useState(false);

    const [openCreate, setOpenCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [newFlight, setNewFlight] = useState<Partial<FlightRequest>>({
        startingPoint: "",
        destination: "",
        startingPointDate: "",
        destinationDate: "",
        numberOfChairs: 0,
        tripType: "ONE_WAY",
        airportId: airport?.airportId ?? 0,
        basePrice: 0,
        currentPrice:0,

    });

   
    const [updatingPriceId, setUpdatingPriceId] = useState<number | null>(null);
    const [updatePriceValue, setUpdatePriceValue] = useState<number>(0);

   
    const [updatingTimeId, setUpdatingTimeId] = useState<number | null>(null);
    const [updateStart, setUpdateStart] = useState<string>("");
    const [updateEnd, setUpdateEnd] = useState<string>("");

   
    const digitsOnly = (value: string) => value.replace(/[^0-9]/g, "");
    const numberOrZero = (value: string) => {
        const cleaned = digitsOnly(value);
        if (cleaned === "") return 0;
        return Number(cleaned);
    };
    const decimalNumberOrZero = (value: string) => {
        const cleaned = value.replace(/[^0-9.]/g, "");
        if (cleaned === "" || cleaned === ".") return 0;
        return Number(cleaned);
    };
    const ensureSeconds = (v: string) => (v && v.length === 16 ? `${v}:00` : v);
    const formatForDateTimeLocal = (isoString: string) => {
        if (!isoString) return "";
        try {
            const d = new Date(isoString);
            if (isNaN(d.getTime())) return "";
            const pad = (n: number) => String(n).padStart(2, "0");
            const yyyy = d.getFullYear();
            const mm = pad(d.getMonth() + 1);
            const dd = pad(d.getDate());
            const hh = pad(d.getHours());
            const mi = pad(d.getMinutes());
            return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
        } catch {
            return "";
        }
    };
    const normalizeTripType = (v: string | undefined) => (v || "ONE_WAY").trim().toUpperCase().replace(/\s+/g, "_");

    useEffect(() => {
        const fetchFlights = async () => {
            // if (!airport?.id) return;
            setLoadingFlights(true);
            try {
                const list = await getAllFlightsForAirport(airport.airportId);
                setFlights(list);
            } catch (e) {
                console.error(e);
                toast({ title: "Failed to load flights", variant: "destructive" });
            } finally {
                setLoadingFlights(false);
            }
        };
        fetchFlights();
    }, [airport?.airportId]);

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

        try {
            setUploading(true);
            const result = await uploadAirportImage(airport.airportId, selectedFile);

            if (result && result.message === "Successfully Uploaded") {
                setMessage("Airport image uploaded successfully!");
                setSelectedFile(null);
               
                window.location.reload();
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

    if (!airport) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500 font-medium">No airport data provided.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Plane className="h-10 w-10 text-primary" />
                <div>
                    <h1 className="text-2xl font-bold text-foreground">{airport.name}</h1>
                    <p className="text-muted-foreground">{airport.location}</p>
                </div>
            </div>

            <Card className="shadow-elegant">
                <CardHeader>
                    <CardTitle>Airport Description</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>{airport.description}</p>
                </CardContent>
            </Card>

            

            {airport.imageDTOList && airport.imageDTOList.length > 0 && (
                <Card className="shadow-elegant">
                    <CardHeader>
                        <CardTitle>Existing Airport Images</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {airport.imageDTOList.map((img) => (
                            <img
                                key={img.id}
                                src={`http://localhost:8080/admin/airport/${img.imageUrl}`}
                                alt={`Airport ${airport.name}`}
                                className="w-full h-32 object-cover rounded-lg"
                            />
                        ))}
                    </CardContent>
                </Card>
            )}

            <Card className="shadow-elegant">
                <CardHeader>
                    <CardTitle>Airport Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-gradient-card rounded-lg">
                            <div className="text-2xl font-bold text-primary">Active</div>
                            <p className="text-sm text-muted-foreground">Status</p>
                        </div>
                        <div className="text-center p-4 bg-gradient-card rounded-lg">
                            <div className="text-2xl font-bold text-success">24/7</div>
                            <p className="text-sm text-muted-foreground">Operation</p>
                        </div>
                        <div className="text-center p-4 bg-gradient-card rounded-lg">
                            <div className="text-2xl font-bold text-warning">International</div>
                            <p className="text-sm text-muted-foreground">Type</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-elegant">
                <CardHeader className="flex items-center justify-between">
                    <CardTitle>Flights</CardTitle>
                    <Dialog open={openCreate} onOpenChange={(open) => {
                        setOpenCreate(open);
                        if (open && airport?.airportId) {
                            setNewFlight(v => ({ ...v, airportId: airport.airportId }));
                        }
                    }}>
                        <DialogTrigger asChild>
                            <Button variant="default">Add New Flight</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create Flight</DialogTitle>
                                <DialogDescription>
                                    أدخل تفاصيل الرحلة. كل الحقول مطلوبة. صيغة الوقت من المدخل ستكون مثل 2025-03-01T14:30.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-3">
                                <Input placeholder=" startingPointDate ( Cairo)" value={newFlight.startingPoint || ""} onChange={(e) => setNewFlight(v => ({ ...v, startingPoint: e.target.value }))} />
                                <Input placeholder="destinationDate ( Dubai)" value={newFlight.destination || ""} onChange={(e) => setNewFlight(v => ({ ...v, destination: e.target.value }))} />
                                <Input type="datetime-local" placeholder="startingPointDate   (YYYY-MM-DDTHH:mm)" value={newFlight.startingPointDate || ""} onChange={(e) => setNewFlight(v => ({ ...v, startingPointDate: e.target.value }))} />
                                <Input type="datetime-local" placeholder="  destinationDate (YYYY-MM-DDTHH:mm)" value={newFlight.destinationDate || ""} onChange={(e) => setNewFlight(v => ({ ...v, destinationDate: e.target.value }))} />
                                <Input inputMode="numeric" pattern="[0-9]*" min={1} placeholder=" numberOfChairs ( 180)" value={(newFlight.numberOfChairs ?? 0).toString()} onChange={(e) => setNewFlight(v => ({ ...v, numberOfChairs: numberOrZero(e.target.value) }))} />
                                <Input
                                    placeholder="tripType"
                                    value="Deluxe"
                                    disabled
                                />

                                <Input inputMode="decimal" step="0.01" min={0} placeholder="السعر الأساسي (مثال: 250)" value={(newFlight.basePrice ?? 0).toString()} onChange={(e) => setNewFlight(v => ({ ...v, basePrice: decimalNumberOrZero(e.target.value) }))} />
                                <Button disabled={creating} onClick={async () => {
                                    // if (!airport?.id){
                                    //     console.log("airport is undefined");
                                    //     return};
                                    if (!newFlight.airportId || newFlight.airportId === 0) {
                                        setNewFlight(v => ({ ...v, airportId: airport.airportId }));
                                        console.log("newFlight", newFlight);
                                    }
                                    try {
                                        setCreating(true);
                                        
                                        if (!newFlight.startingPoint || !newFlight.destination || !newFlight.startingPointDate || !newFlight.destinationDate) {
                                            toast({ title: "please enter form  ", variant: "destructive" });
                                            setCreating(false);
                                            return;
                                        }
                                        if (!newFlight.airportId) {
                                            toast({ title: "the airport is not known for this flight", variant: "destructive" });
                                            setCreating(false);
                                            return;
                                        }
                                        if ((newFlight.numberOfChairs || 0) <= 0 || (newFlight.basePrice || 0) < 0) {
                                            toast({ title: " enter valid number of chairs and price", variant: "destructive" });
                                            setCreating(false);
                                            return;
                                        }

                                      
                                        const start = new Date(ensureSeconds(newFlight.startingPointDate || ""));
                                        const end = new Date(ensureSeconds(newFlight.destinationDate || ""));
                                        if (!(start instanceof Date && !isNaN(start as unknown as number)) || !(end instanceof Date && !isNaN(end as unknown as number))) {
                                            toast({ title: " error in date form", variant: "destructive" });
                                            setCreating(false);
                                            return;
                                        }
                                        if (end <= start) {
                                            toast({ title: "  the end time must be after the start time", variant: "destructive" });
                                            setCreating(false);
                                            return;
                                        }

                                        const payload: FlightRequest = {
                                            startingPoint: newFlight.startingPoint || "",
                                            destination: newFlight.destination || "",
                                            startingPointDate: ensureSeconds(newFlight.startingPointDate || ""),
                                            destinationDate: ensureSeconds(newFlight.destinationDate || ""),
                                            numberOfChairs: newFlight.numberOfChairs || 0,
                                            tripType: "Deluxe", 
                                            airportId: airport.airportId,
                                            basePrice: newFlight.basePrice || 0,
                                        };
                                        console.log(" createFlight payload:", payload);
                                        const token = localStorage.getItem("token");
                                        console.log(" token exists:", Boolean(token));
                                        const res = await createFlight(payload);
                                        console.log("createFlight response:", res);
                                        toast({ title: "flight created successfully" });
                                        setOpenCreate(false);
                                        setNewFlight({
                                            startingPoint: "",
                                            destination: "",
                                            startingPointDate: "",
                                            destinationDate: "",
                                            numberOfChairs: 0,
                                            tripType: "Deluxe",
                                            airportId: airport.airportId,
                                            basePrice: 0,
                                        });
                                        const list = await getAllFlightsForAirport(airport.airportId);
                                        console.log("Flights fetched:", list);
                                        toast({ title: ` done ${list.length} flights fetched` });
                                        setFlights(list);
                                    } catch (err) {
                                        console.error("createFlight error:", err);
                                        const message = extractErrorMessage(err, "  failed to create flight");
                                        toast({ title: message, variant: "destructive" });
                                    }
                                    finally {
                                        setCreating(false);
                                    }
                                }}>Create</Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent className="space-y-3">
                    {loadingFlights ? (
                        <div className="text-muted-foreground">Loading flights...</div>
                    ) : flights.length === 0 ? (
                        <div className="text-muted-foreground">No flights found for this airport.</div>
                    ) : (
                        flights.map((f) => (
                            <div key={f.id} className="border rounded-lg p-4 flex items-start justify-between">
                                <div className="space-y-1">
                                    <div className="font-semibold text-foreground">{f.startingPoint} → {f.destination}</div>
                                    <div className="text-sm text-muted-foreground">Start: {new Date(f.startingPointDate).toLocaleString()}</div>
                                    <div className="text-sm text-muted-foreground">End: {new Date(f.destinationDate).toLocaleString()}</div>
                                    <div className="text-sm text-muted-foreground">Chairs: {f.numberOfChairs} • Type: {f.tripType}</div>
                                    <div className="text-sm text-foreground">Base Price: ${f.basePrice}</div>
                                    <div className="text-sm text-foreground">current Price: ${f.currentPrice}</div>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <Button variant="outline" onClick={() => { setUpdatingPriceId(f.id); setUpdatePriceValue(f.basePrice); }}>Update Price</Button>
                                    <Button variant="outline" onClick={() => { setUpdatingTimeId(f.id); setUpdateStart(formatForDateTimeLocal(f.startingPointDate)); setUpdateEnd(formatForDateTimeLocal(f.destinationDate)); }}>Update Time</Button>
                                    <Button variant="destructive" onClick={async () => {
                                        try {
                                            await deleteFlight(f.id);
                                            toast({ title: "Flight deleted" });
                                            setFlights(prev => prev.filter(x => x.id !== f.id));
                                        } catch (err) {
                                            console.error(err);
                                            toast({ title: "Failed to delete", variant: "destructive" });
                                        }
                                    }}>Delete</Button>
                                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                                        <UploadCloud className="h-4 w-4" />
                                        <span>Upload Image</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const inputEl = e.currentTarget;
                                                const file = inputEl.files?.[0];
                                                if (!file) return;
                                                try {
                                                    await uploadFlightImage(f.id, file);
                                                    toast({ title: "Image uploaded" });
                                                } catch (err) {
                                                    console.error(err);
                                                    toast({ title: "Failed to upload image", variant: "destructive" });
                                                } finally {
                                                    inputEl.value = "";
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

           
            {updatingPriceId !== null && (
                <Dialog open={true} onOpenChange={() => setUpdatingPriceId(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Update Price</DialogTitle>
                            <DialogDescription>Set the new base price for this flight.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                            <Input type="number" value={updatePriceValue} onChange={(e) => setUpdatePriceValue(Number(e.target.value))} />
                            <Button onClick={async () => {
                                try {
                                    await updateFlightPrice(updatingPriceId!, updatePriceValue);
                                    toast({ title: "Price updated" });
                                    setUpdatingPriceId(null);
                                    if (airport?.airportId) setFlights(await getAllFlightsForAirport(airport.airportId));
                                } catch (err) {
                                    console.error(err);
                                    toast({ title: "Failed to update price", variant: "destructive" });
                                }
                            }}>Save</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {updatingTimeId !== null && (
                <Dialog open={true} onOpenChange={() => setUpdatingTimeId(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Update Time</DialogTitle>
                            <DialogDescription>Choose start and end times in your local timezone.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                            <Input type="datetime-local" value={updateStart} onChange={(e) => setUpdateStart(e.target.value)} />
                            <Input type="datetime-local" value={updateEnd} onChange={(e) => setUpdateEnd(e.target.value)} />
                            <Button onClick={async () => {
                                try {
                                    // basic validation
                                    const start = new Date(ensureSeconds(updateStart));
                                    const end = new Date(ensureSeconds(updateEnd));
                                    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                                        toast({ title: "Invalid date format", variant: "destructive" });
                                        return;
                                    }
                                    if (end <= start) {
                                        toast({ title: "End time must be after start time", variant: "destructive" });
                                        return;
                                    }

                                    await updateFlightTime({ flightId: updatingTimeId!, startingPointDate: ensureSeconds(updateStart), destinationDate: ensureSeconds(updateEnd) });
                                    toast({ title: "Time updated" });
                                    setUpdatingTimeId(null);
                                    if (airport?.airportId) setFlights(await getAllFlightsForAirport(airport.airportId));
                                } catch (err) {
                                    console.error(err);
                                    toast({ title: "Failed to update time", variant: "destructive" });
                                }
                            }}>Save</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
