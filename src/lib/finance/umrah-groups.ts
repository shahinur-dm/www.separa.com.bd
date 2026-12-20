import {
  Agent,
  FinancialInvoice,
  HajjQuota,
  HajjRegistration,
  UmrahGroup,
  UmrahGroupMember,
  type IUmrahGroup,
  type IUmrahGroupMember,
  type MemberSeatStatus,
  type MemberVisaStatus,
  type PaymentMethod,
} from "@/models";
import {
  createFinancialInvoice,
  postInvoicePayment,
  runWithDbTransaction,
  upsertCustomerPassenger,
  type LedgerActor,
} from "./ledger";
import { maskPassport } from "./money";

export class SeatCapacityConflictError extends Error {
  statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = "SeatCapacityConflictError";
  }
}

export class InactiveGroupError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "InactiveGroupError";
  }
}

export async function addMemberToUmrahGroup(
  params: {
    groupId: string;
    fullName: string;
    passportNumber?: string;
    phone: string;
    email?: string;
    responsiblePartyType: "Direct Passenger" | "Agent";
    agentId?: string | null;
    packageClass?: string;
    roomSharing?: string;
    agreedPricePaisa: number;
    initialPaidPaisa?: number;
    paymentMethod?: PaymentMethod;
    dueDate?: Date | null;
    visaStatus?: MemberVisaStatus;
    seatStatus?: MemberSeatStatus;
    notes?: string;
    idempotencyKey?: string;
  },
  actor: LedgerActor
): Promise<{
  group: IUmrahGroup;
  member: IUmrahGroupMember;
  invoiceId: string;
}> {
  return runWithDbTransaction(async (session) => {
    const cleanPassport = (params.passportNumber || "").trim().toUpperCase();
    const cleanPhone = params.phone.trim();
    const targetSeatStatus: MemberSeatStatus = params.seatStatus || "Confirmed";

    // Pre-check group existence and active state
    const existingGroup = await UmrahGroup.findById(params.groupId).session(session);
    if (!existingGroup) {
      throw new Error("Umrah group not found.");
    }
    if (existingGroup.status === "Inactive" || existingGroup.status === "Archived") {
      throw new InactiveGroupError("Inactive or archived Umrah groups do not accept new members.");
    }

    // Prevent duplicate passenger allocation in the same group
    if (cleanPassport) {
      const dupPassport = await UmrahGroupMember.findOne({
        groupId: existingGroup._id,
        passportNumber: cleanPassport,
        seatStatus: { $in: ["Confirmed", "Waitlist"] },
      }).session(session);
      if (dupPassport) {
        throw new Error(`Passenger with passport ${maskPassport(cleanPassport)} is already allocated in this group.`);
      }
    } else {
      const dupPhone = await UmrahGroupMember.findOne({
        groupId: existingGroup._id,
        phone: cleanPhone,
        fullName: params.fullName.trim(),
        seatStatus: { $in: ["Confirmed", "Waitlist"] },
      }).session(session);
      if (dupPhone) {
        throw new Error(`Passenger ${params.fullName} (${cleanPhone}) is already allocated in this group.`);
      }
    }

    // Atomic conditional seat reservation when seatStatus === "Confirmed"
    let updatedGroup = existingGroup;
    if (targetSeatStatus === "Confirmed") {
      const reserved = await UmrahGroup.findOneAndUpdate(
        {
          _id: existingGroup._id,
          status: "Active",
          $expr: { $lt: ["$confirmedSeats", "$totalCapacity"] },
        },
        { $inc: { confirmedSeats: 1 } },
        { new: true, session: session || undefined }
      );

      if (!reserved) {
        throw new SeatCapacityConflictError(
          `Group ${existingGroup.groupCode} has reached full capacity (${existingGroup.totalCapacity} seats). Cannot overbook.`
        );
      }

      if (reserved.confirmedSeats >= reserved.totalCapacity && reserved.status !== "Sold Out") {
        await UmrahGroup.updateOne(
          { _id: reserved._id },
          { $set: { status: "Sold Out" } },
          { session: session || undefined }
        );
        reserved.status = "Sold Out";
      }
      updatedGroup = reserved;
    }

    let agentDoc = null;
    if (params.agentId) {
      agentDoc = await Agent.findById(params.agentId).session(session);
    }

    const passenger = await upsertCustomerPassenger(
      {
        fullName: params.fullName,
        phone: cleanPhone,
        email: params.email,
        passportNumber: cleanPassport,
        associatedAgentId: agentDoc ? String(agentDoc._id) : null,
      },
      session
    );
    if (!passenger) throw new Error("Failed to resolve customer passenger profile.");

    const agreedPricePaisa = Math.max(0, Math.round(params.agreedPricePaisa));
    const [member] = await UmrahGroupMember.create(
      [
        {
          groupId: updatedGroup._id,
          passengerId: passenger._id,
          fullName: params.fullName.trim(),
          passportNumber: cleanPassport,
          passportMasked: maskPassport(cleanPassport),
          phone: cleanPhone,
          email: (params.email || "").trim(),
          responsiblePartyType:
            params.responsiblePartyType === "Agent" && agentDoc ? "Agent" : "Direct Passenger",
          agentId: agentDoc ? agentDoc._id : null,
          agentName: agentDoc ? agentDoc.name : "Direct Walk-In",
          packageClass: params.packageClass || `${updatedGroup.roomSharing} Sharing`,
          roomSharing: params.roomSharing || updatedGroup.roomSharing || "Quad",
          agreedPricePaisa,
          paidPaisa: 0,
          outstandingPaisa: agreedPricePaisa,
          visaStatus: params.visaStatus || "Pending",
          seatStatus: targetSeatStatus,
          notes: params.notes || "",
          createdByEmail: actor.email,
        },
      ],
      { session: session || undefined }
    );
    if (!member) throw new Error("Failed to allocate Umrah group member.");

    const isAgentBilled = member.responsiblePartyType === "Agent" && Boolean(agentDoc);
    const invoice = await createFinancialInvoice(
      {
        idempotencyKey: params.idempotencyKey
          ? `umrah-inv:${params.idempotencyKey}`
          : `umrah-member:${String(member._id)}`,
        serviceCategory: "Umrah",
        responsiblePartyType: isAgentBilled ? "Agent" : "Direct Passenger",
        responsiblePartyName: isAgentBilled ? agentDoc!.name : member.fullName,
        responsiblePartyCode: isAgentBilled ? agentDoc!.agentCode : passenger.passengerCode,
        responsiblePartyPhone: isAgentBilled ? agentDoc!.phone : member.phone,
        agentId: isAgentBilled ? String(agentDoc!._id) : null,
        associatedAgentId: agentDoc ? String(agentDoc._id) : null,
        associatedAgentName: agentDoc ? agentDoc.name : "",
        passengerId: String(passenger._id),
        linkedPassengerName: member.fullName,
        linkedPassportNumber: cleanPassport,
        registrationReference: updatedGroup.groupCode,
        sourceModule: "umrah_member",
        sourceRecordId: String(member._id),
        umrahGroupId: String(updatedGroup._id),
        umrahGroupMemberId: String(member._id),
        originalAgreedPaisa: agreedPricePaisa,
        dueDate: params.dueDate || null,
        flightDate: updatedGroup.departureDate || null,
        travelStatus: updatedGroup.status === "Completed" ? "completed" : "scheduled",
        remarks: `Umrah Group ${updatedGroup.groupCode} (${updatedGroup.groupName})`,
      },
      actor,
      session
    );

    member.invoiceId = invoice._id;
    await member.save({ session: session || undefined });

    if (params.initialPaidPaisa && params.initialPaidPaisa > 0) {
      await postInvoicePayment(
        {
          invoiceId: String(invoice._id),
          amountPaisa: params.initialPaidPaisa,
          paymentMethod: params.paymentMethod || "Cash",
          installmentMilestone: "Booking Deposit",
          remarks: `Initial payment upon allocation to ${updatedGroup.groupCode}`,
          idempotencyKey: params.idempotencyKey ? `umrah-init-pay:${params.idempotencyKey}` : undefined,
        },
        actor,
        session
      );
    }

    const refreshedMember = await UmrahGroupMember.findById(member._id).session(session);
    return {
      group: updatedGroup,
      member: refreshedMember || member,
      invoiceId: String(invoice._id),
    };
  });
}

export async function cancelUmrahGroupMember(
  memberId: string,
  actor: LedgerActor
): Promise<{ group: IUmrahGroup; member: IUmrahGroupMember; releasedSeat: boolean }> {
  return runWithDbTransaction(async (session) => {
    const prev = await UmrahGroupMember.findById(memberId).session(session);
    if (!prev) {
      throw new Error("Group member not found.");
    }
    if (prev.seatStatus === "Cancelled") {
      const grp = await UmrahGroup.findById(prev.groupId).session(session);
      if (!grp) throw new Error("Group not found.");
      return { group: grp, member: prev, releasedSeat: false };
    }

    const wasConfirmed = prev.seatStatus === "Confirmed";
    const updatedMember = await UmrahGroupMember.findOneAndUpdate(
      { _id: memberId, seatStatus: { $ne: "Cancelled" } },
      { $set: { seatStatus: "Cancelled", visaStatus: "Cancelled" } },
      { new: true, session: session || undefined }
    );

    if (!updatedMember) {
      throw new Error("Member already cancelled concurrently.");
    }

    let group = await UmrahGroup.findById(prev.groupId).session(session);
    if (!group) throw new Error("Umrah group not found.");

    if (wasConfirmed) {
      const decGroup = await UmrahGroup.findOneAndUpdate(
        { _id: group._id, confirmedSeats: { $gt: 0 } },
        { $inc: { confirmedSeats: -1 } },
        { new: true, session: session || undefined }
      );
      if (decGroup) {
        if (decGroup.status === "Sold Out" && decGroup.confirmedSeats < decGroup.totalCapacity) {
          await UmrahGroup.updateOne(
            { _id: decGroup._id },
            { $set: { status: "Active" } },
            { session: session || undefined }
          );
          decGroup.status = "Active";
        }
        group = decGroup;
      }
    }

    // Mark unpaid portion of linked invoice cancelled if no payments received, otherwise keep netPaid
    if (updatedMember.invoiceId) {
      const inv = await FinancialInvoice.findById(updatedMember.invoiceId).session(session);
      if (inv && inv.netPaidPaisa === 0) {
        await FinancialInvoice.updateOne(
          { _id: inv._id },
          {
            $set: {
              paymentStatus: "Cancelled",
              outstandingPaisa: 0,
              travelStatus: "cancelled",
              remarks: `${inv.remarks} [Cancelled by ${actor.email}]`.trim(),
            },
          },
          { session: session || undefined }
        );
        updatedMember.outstandingPaisa = 0;
        await updatedMember.save({ session: session || undefined });
      }
    }

    return { group, member: updatedMember, releasedSeat: wasConfirmed };
  });
}

export async function transitionHajjLifecycleStatus(
  params: {
    registrationId: string;
    nextStatus: "Pre-Registered" | "Registered" | "Processing" | "Confirmed" | "Completed" | "Cancelled";
  },
  actor: LedgerActor
) {
  return runWithDbTransaction(async (session) => {
    const reg = await HajjRegistration.findById(params.registrationId).session(session);
    if (!reg) throw new Error("Hajj registration not found.");

    const prevStatus = reg.lifecycleStatus || "Pre-Registered";
    if (prevStatus === params.nextStatus) return reg;

    const year = reg.hajjYear || "2028";
    // Ensure quota doc exists for year
    await HajjQuota.updateOne(
      { hajjYear: year },
      { $setOnInsert: { hajjYear: year, totalQuota: 150, confirmedCount: 0 } },
      { upsert: true, session: session || undefined }
    );

    const enteringConfirmed =
      (params.nextStatus === "Confirmed" || params.nextStatus === "Completed") &&
      prevStatus !== "Confirmed" &&
      prevStatus !== "Completed";
    const leavingConfirmed =
      (prevStatus === "Confirmed" || prevStatus === "Completed") &&
      params.nextStatus !== "Confirmed" &&
      params.nextStatus !== "Completed";

    if (enteringConfirmed) {
      const reserved = await HajjQuota.findOneAndUpdate(
        { hajjYear: year, $expr: { $lt: ["$confirmedCount", "$totalQuota"] } },
        { $inc: { confirmedCount: 1 } },
        { new: true, session: session || undefined }
      );
      if (!reserved) {
        throw new SeatCapacityConflictError(
          `Hajj ${year} configured quota is full. Increase quota before confirming additional pilgrims.`
        );
      }
    } else if (leavingConfirmed) {
      await HajjQuota.updateOne(
        { hajjYear: year, confirmedCount: { $gt: 0 } },
        { $inc: { confirmedCount: -1 } },
        { session: session || undefined }
      );
    }

    const updated = await HajjRegistration.findByIdAndUpdate(
      reg._id,
      {
        $set: { lifecycleStatus: params.nextStatus },
        $push: {
          dossierTimeline: {
            event: `Status Changed: ${params.nextStatus}`,
            detail: `Transitioned from ${prevStatus} to ${params.nextStatus}`,
            actorEmail: actor.email,
            createdAt: new Date(),
          },
        },
      },
      { new: true, session: session || undefined }
    );

    return updated;
  });
}
