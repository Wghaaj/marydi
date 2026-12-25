import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const addressId = Number(id);
    const customerId = Number(session.user.id);
    const body = await request.json();

    const existing = await prisma.customerAddress.findFirst({
      where: { id: addressId, customerId },
    });

    if (!existing) return Response.json({ error: "Address not found." }, { status: 404 });

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const addressLine1 = String(body.addressLine1 || "").trim();
    const city = String(body.city || "").trim();
    const postcode = String(body.postcode || "").trim();

    if (!firstName || !lastName || !addressLine1 || !city || !postcode) {
      return Response.json({ error: "Please complete all required fields." }, { status: 400 });
    }

    const makeDefault = Boolean(body.isDefault);

    const address = await prisma.$transaction(async tx => {
      if (makeDefault) {
        await tx.customerAddress.updateMany({
          where: { customerId, id: { not: addressId } },
          data: { isDefault: false },
        });
      }

      return tx.customerAddress.update({
        where: { id: addressId, customerId },
        data: {
          label: String(body.label || "").trim() || null,
          firstName,
          lastName,
          addressLine1,
          addressLine2: String(body.addressLine2 || "").trim() || null,
          city,
          postcode,
          country: String(body.country || "GB").trim().toUpperCase(),
          isDefault: makeDefault ? true : existing.isDefault,
        },
      });
    });

    return Response.json(address);
  } catch (error) {
    console.error("Address operation failed.");
    return Response.json({ error: "Unable to update address." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const addressId = Number(id);
    const customerId = Number(session.user.id);

    const address = await prisma.customerAddress.findFirst({
      where: { id: addressId, customerId },
    });

    if (!address) return Response.json({ error: "Address not found." }, { status: 404 });

    await prisma.customerAddress.delete({ where: { id: addressId, customerId } });

    if (address.isDefault) {
      const nextAddress = await prisma.customerAddress.findFirst({
        where: { customerId },
        orderBy: { createdAt: "desc" },
      });

      if (nextAddress) {
        await prisma.customerAddress.update({
          where: { id: nextAddress.id, customerId },
          data: { isDefault: true },
        });
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Address operation failed.");
    return Response.json({ error: "Unable to delete address." }, { status: 500 });
  }
}