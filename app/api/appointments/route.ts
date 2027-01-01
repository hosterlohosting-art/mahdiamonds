import { NextResponse } from "next/server";
import { serverStore, type SalonLocation, type ServiceCategory } from "@/lib/server-store";
import { tursoRepo } from "@/lib/turso-repo";

const SALON_DETAILS: Record<SalonLocation, { name: string; address: string; isOnline: boolean }> = {
  mayfair: {
    name: "MAH Flagship Salon, Mayfair",
    address: "14 New Bond Street, Mayfair, London W1S",
    isOnline: false,
  },
  "hatton-garden": {
    name: "MAH Hatton Garden Atelier",
    address: "32 Hatton Garden, London EC1N 8DH",
    isOnline: false,
  },
  virtual: {
    name: "MAH Virtual Consultation Suite",
    address: "Secure High-Definition Video Consultation",
    isOnline: true,
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const date = searchParams.get("date");
  const salon = searchParams.get("salon") || undefined;

  if (id) {
    const all = tursoRepo.enabled() ? await tursoRepo.getAppointments() : serverStore.getAppointments();
    const appointment = all.find((a) => a.id === id);
    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }
    return NextResponse.json(appointment);
  }

  if (date) {
    const bookedAppointments = tursoRepo.enabled()
      ? await tursoRepo.getAppointments(date)
      : serverStore.getAppointments(date);
    const bookedSlots = bookedAppointments
      .filter((a) => !salon || !a.salon || a.salon === salon)
      .map((a) => a.timeSlot);
    const baseSlots = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
    const availableSlots = baseSlots.filter((slot) => !bookedSlots.includes(slot));

    return NextResponse.json({
      date,
      salon: salon || "mayfair",
      availableSlots,
      bookedSlots,
      timezone: "Europe/London (GMT/BST)",
    });
  }

  const appointments = tursoRepo.enabled()
    ? await tursoRepo.getAppointments()
    : serverStore.getAppointments();
  return NextResponse.json(appointments);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const salon = (body.salon || (String(body.consultationType || "").toLowerCase().includes("online") ? "virtual" : "mayfair")) as SalonLocation;
    const salonInfo = SALON_DETAILS[salon] || SALON_DETAILS.mayfair;
    const serviceCategory = (body.serviceCategory || "Consultation") as ServiceCategory;
    const serviceName = String(body.serviceName || body.consultationSubject || body.subject || "Engagement Ring Consultation");
    const durationMinutes = Number(body.durationMinutes || (serviceCategory === "Consultation" ? 60 : 30));
    const consultationType = salonInfo.isOnline ? "Online Consultation" : "In Person";
    const consultationSubject = String(body.consultationSubject || body.subject || serviceName);
    const date = String(body.date || "");
    const timeSlot = String(body.timeSlot || body.time || "");
    const clientName = String(body.clientName || body.name || "");
    const clientEmail = String(body.clientEmail || body.email || "");
    const clientPhone = String(body.clientPhone || body.phone || "");
    const ringSize = body.ringSize ? String(body.ringSize) : undefined;
    const notes = String(body.notes || "");

    if (!clientName.trim() || !clientEmail.trim() || !date || !timeSlot) {
      return NextResponse.json(
        { error: "Full Name, Email Address, Date, and Time Slot are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clientEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address format." },
        { status: 400 }
      );
    }

    const isAvailable = serverStore.isSlotAvailable(date, timeSlot, salon);
    if (!isAvailable) {
      const alternatives = serverStore.getAvailableSlots(date, undefined, salon);
      return NextResponse.json(
        {
          error: "The selected appointment slot has just been reserved. Please select an alternative time.",
          isUnavailable: true,
          availableAlternatives: alternatives,
        },
        { status: 409 }
      );
    }

    const appointment = serverStore.addAppointment({
      salon,
      serviceCategory,
      serviceName,
      durationMinutes,
      consultationType,
      consultationSubject,
      salonName: salonInfo.name,
      salonAddress: salonInfo.address,
      date,
      timeSlot,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim().toLowerCase(),
      clientPhone: clientPhone.trim(),
      ringSize,
      notes: notes.trim(),
    });
    if (tursoRepo.enabled()) {
      await tursoRepo.saveAppointment(appointment);
    }

    return NextResponse.json(
      {
        success: true,
        appointment,
        message: `Your ${durationMinutes}-minute ${serviceName} at ${salonInfo.name} is confirmed for ${date} at ${timeSlot}.`,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: "Failed to schedule appointment. Please try again.", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      action?: string;
      status?: "confirmed" | "completed" | "rescheduled" | "cancelled";
      newDate?: string;
      newTime?: string;
    };
    const { id, action, newDate, newTime } = body;

    if (!id) {
      return NextResponse.json({ error: "Appointment reference ID is required." }, { status: 400 });
    }

    const status =
      body.status ||
      (action === "cancel" ? "cancelled" : action === "reschedule" ? "rescheduled" : action === "complete" ? "completed" : "confirmed");

    if (status === "rescheduled" && newDate && newTime) {
      if (!serverStore.isSlotAvailable(newDate, newTime)) {
        return NextResponse.json(
          { error: "The new slot is unavailable.", availableAlternatives: serverStore.getAvailableSlots(newDate) },
          { status: 409 }
        );
      }
    }

    const updated = serverStore.updateAppointmentStatus(id, status, newDate, newTime);
    if (!updated) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, appointment: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update appointment." }, { status: 500 });
  }
}
