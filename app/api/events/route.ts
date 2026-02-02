import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/database/event.model";
import { error } from "console";

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

export async function POST(req: NextRequest) {
  try {
    console.log("Connecting to database...");
    await connectDB();
    console.log("Database connected.");

    const formData = await req.formData();

    let event;

    try {
      event = Object.fromEntries(formData.entries());
      console.log("eventData: ", event);
    } catch (e) {
      console.error("Error parsing form data:", e);
      return NextResponse.json(
        { message: "Invalid form data" },
        {
          status: 400,
        }
      );
    }

    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json(
        { message: "image file is required" },
        { status: 400 }
      );
    }

    console.log("Reading file from form data...");
    const arrayBuffer = await file.arrayBuffer();
    console.log("File read successfully.");

    console.log("Uploading image to Cloudinary...");
    const uploadFormData = new FormData();
    uploadFormData.append("file", new Blob([arrayBuffer]));
    uploadFormData.append("upload_preset", "ml_default"); // Or your own upload preset

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: uploadFormData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Cloudinary upload error:", errorData);
      throw new Error(
        `Cloudinary upload failed: ${errorData.error.message}`
      );
    }

    const uploadResult = await response.json();
    console.log("Cloudinary upload successful.");

    event.image = uploadResult.secure_url;

    console.log("Creating event in database...");
    const createdEvent = await Event.create(event);
    console.log("Event created successfully.");

    return NextResponse.json(
      {
        message: "Event Created Successfully",
        event: createdEvent,
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("An unexpected error occurred:", e);
    return NextResponse.json(
      {
        message: "Event Creation Failed",
        error: e instanceof Error ? e.message : "Unknown",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();

    const events = await Event.find().sort({ createdAt: -1 });
    return NextResponse.json(
      {
        message: "Events fetched successfully",
        events,
      },
      {
        status: 200,
      }
    );
  } catch (e) {
    return NextResponse.json(
      { message: "Event fetching failed", error: e },
      { status: 500 }
    );
  }
}
