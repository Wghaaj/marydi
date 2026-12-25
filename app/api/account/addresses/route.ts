import { auth } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const addresses = await prisma.customerAddress.findMany({
    where: { customerId: Number(session.user.id) },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return Response.json(addresses);
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const customerId = Number(session.user.id);
    const body = await request.json();

    const label = String(body.label || "").trim();
    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const addressLine1 = String(body.addressLine1 || "").trim();
    const addressLine2 = String(body.addressLine2 || "").trim();
    const city = String(body.city || "").trim();
    const postcode = String(body.postcode || "").trim();
    const country = String(body.country || "GB").trim().toUpperCase();
    const isDefault = Boolean(body.isDefault);

    if (!firstName || !lastName || !addressLine1 || !city || !postcode) {
      return Response.json({ error: "Please complete all required fields." }, { status: 400 });
    }

    if (country.length !== 2) {
      return Response.json({ error: "Invalid country code." }, { status: 400 });
    }

    const addressCount = await prisma.customerAddress.count({ where: { customerId } });
    const makeDefault = addressCount === 0 || isDefault;

    const address = await prisma.$transaction(async tx => {
      if (makeDefault) {
        await tx.customerAddress.updateMany({
          where: { customerId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.customerAddress.create({
        data: {
          customerId,
          label: label || null,
          firstName,
          lastName,
          addressLine1,
          addressLine2: addressLine2 || null,
          city,
          postcode,
          country,
          isDefault: makeDefault,
        },
      });
    });

    return Response.json(address);
  } catch (error) {
    console.error("Address operation failed.");
    return Response.json({ error: "Unable to save address." }, { status: 500 });
  }
}