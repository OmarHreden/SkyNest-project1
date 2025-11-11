"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import axios from "axios"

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

const formSchema = z.object({
  roomType: z.string().min(1, "Room type is required"),
  price: z.number().min(1, "Price is required"),
  numberOfPerson: z.number().min(1, "Capacity is required"),
  numberOfBed: z.number().min(1, "Beds required"),
  hasKitchen: z.boolean(),
  image: z.any().optional(),
})

type FormData = z.infer<typeof formSchema>

export function AddRoomDialog({ hotelId, onRoomAdded }: { hotelId: number, onRoomAdded?: (room: Room) => void }) {
  const [open, setOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hasKitchen: false,
    }
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      const token = localStorage.getItem("token")

      const response = await axios.post(
        `http://localhost:8080/admin/room/create/${hotelId}`,
        {
          roomType: data.roomType,
          price: data.price,
          numberOfPerson: data.numberOfPerson,
          numberOfBed: data.numberOfBed,
          hasKitchen: data.hasKitchen,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const createdRoom = response.data

      if (data.image && data.image[0]) {
        const formData = new FormData()
        formData.append("file", data.image[0])

        await axios.post(
          `http://localhost:8080/admin/room/uploadRoomImage/${createdRoom.id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        )
      }

      toast({
        title: "Room created successfully",
        description: `Room ${createdRoom.id} has been added.`,
      })

      onRoomAdded?.(createdRoom)
      setOpen(false)
      reset()
    } catch (error: unknown) {
      console.error("Create room error:", error)
      toast({
        title: "Error creating room",
        description: error && typeof error === 'object' && 'response' in error && error.response && typeof error.response === 'object' && 'data' in error.response && error.response.data && typeof error.response.data === 'object' && 'message' in error.response.data ? String(error.response.data.message) : "Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Room</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Room</DialogTitle>
          <DialogDescription>
            Fill in the details to add a new room to this hotel.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Room Type</Label>
            <Input type="text" {...register("roomType")} placeholder="DELUXE, STANDARD ..." />
            {errors.roomType && <p className="text-red-500">{errors.roomType.message}</p>}
          </div>

          <div>
            <Label>Price</Label>
            <Input type="number" {...register("price", { valueAsNumber: true })} />
          </div>

          <div>
            <Label>Capacity (persons)</Label>
            <Input type="number" {...register("numberOfPerson", { valueAsNumber: true })} />
          </div>

          <div>
            <Label>Beds</Label>
            <Input type="number" {...register("numberOfBed", { valueAsNumber: true })} />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" {...register("hasKitchen")} />
            <Label>Has Kitchen</Label>
          </div>

          <div>
            <Label>Room Image</Label>
            <Input type="file" accept="image/*" {...register("image")} />
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Add Room"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
