import { auth } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

interface CloudinaryResult {
  public_id: string;
  secure_url: string;
  [key: string]: any;
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json({ error: "Cloudinary credentials not found" }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 4MB)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise<CloudinaryResult>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "mbiparlementaire", resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result as CloudinaryResult);
        },
      );
      uploadStream.end(buffer);
    });

    return NextResponse.json(
      { url: result.secure_url, publicId: result.public_id },
      { status: 200 },
    );
  } catch (error) {
    console.log("Error uploading image:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}