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

async function deleteCloudinaryImage(imageUrl: string | null) {
  if (!imageUrl || !imageUrl.includes("res.cloudinary.com")) return;

  try {
    const uploadPart = imageUrl.split("/upload/")[1];

    if (!uploadPart) return;

    const withoutVersion = uploadPart.replace(/^v\d+\//, "");
    const publicId = withoutVersion.replace(/\.[^/.]+$/, "");

    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete error:", error);
  }
}

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user?.role === "admin";
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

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

    const newImage1 = await saveImage(form.get("image1") as File | null);
    const newImage2 = await saveImage(form.get("image2") as File | null);
    const newImage3 = await saveImage(form.get("image3") as File | null);
    const newImage4 = await saveImage(form.get("image4") as File | null);

    const removeImage2 = form.get("removeImage2") === "true";
    const removeImage3 = form.get("removeImage3") === "true";
    const removeImage4 = form.get("removeImage4") === "true";

    const product = await prisma.product.update({
      where: { id: productId },

      data: {
        name,
        description,
        price,

        image1: newImage1 || existing.image1,

        image2: newImage2
          ? newImage2
          : removeImage2
            ? null
            : existing.image2,

        image3: newImage3
          ? newImage3
          : removeImage3
            ? null
            : existing.image3,

        image4: newImage4
          ? newImage4
          : removeImage4
            ? null
            : existing.image4,

        waxtype: String(form.get("waxtype") || "").trim() || null,
        width: String(form.get("width") || "").trim() || null,
        height: String(form.get("height") || "").trim() || null,
        weightgrams,
      },
    });

    if (newImage1) {
      await deleteCloudinaryImage(existing.image1);
    }

    if (newImage2 || removeImage2) {
      await deleteCloudinaryImage(existing.image2);
    }

    if (newImage3 || removeImage3) {
      await deleteCloudinaryImage(existing.image3);
    }

    if (newImage4 || removeImage4) {
      await deleteCloudinaryImage(existing.image4);
    }

    return NextResponse.json({
      id: product.id,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not update product.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    await prisma.product.update({
      where: { id: productId },
      data: {
        isactive: false,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Archive product error:", error);

    return NextResponse.json(
      { error: "Could not archive product." },
      { status: 500 }
    );
  }
}

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    await prisma.product.update({
      where: { id: productId },
      data: {
        isactive: true,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Restore product error:", error);

    return NextResponse.json(
      { error: "Could not restore product." },
      { status: 500 }
    );
  }
}