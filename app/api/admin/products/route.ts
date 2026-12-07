import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";
import cloudinary from "@/app/lib/cloudinary";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 5 * 1024 * 1024;

async function saveImage(file: File | null) {
  if (!file || file.size === 0) return null;

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Images must be JPG, PNG or WEBP.");
  }

  if (file.size > maxImageSize) {
    throw new Error("Each image must be under 5MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "marydi/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Image upload failed."));
          return;
        }

        resolve({
          secure_url: result.secure_url,
        });
      }
    );

    uploadStream.end(buffer);
  });

  return result.secure_url;
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  try {
    const form = await request.formData();

    const name = String(form.get("name") || "").trim();
    const description = String(form.get("description") || "").trim();
    const price = Number(form.get("price"));

    const weightValue = String(form.get("weightgrams") || "").trim();
    const weightgrams = weightValue ? Number(weightValue) : null;

    if (!name || !description || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (
      weightgrams !== null &&
      (!Number.isInteger(weightgrams) || weightgrams <= 0)
    ) {
      return NextResponse.json(
        { error: "Weight must be a positive whole number." },
        { status: 400 }
      );
    }

    const image1 = await saveImage(form.get("image1") as File | null);

    if (!image1) {
      return NextResponse.json(
        { error: "Cover image is required." },
        { status: 400 }
      );
    }

    const image2 = await saveImage(form.get("image2") as File | null);
    const image3 = await saveImage(form.get("image3") as File | null);
    const image4 = await saveImage(form.get("image4") as File | null);

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        image1,
        image2,
        image3,
        image4,
        waxtype: String(form.get("waxtype") || "").trim() || null,
        width: String(form.get("width") || "").trim() || null,
        height: String(form.get("height") || "").trim() || null,
        weightgrams,
      },
    });

    return NextResponse.json(
      { id: product.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create product error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not create product.",
      },
      { status: 500 }
    );
  }
}