import crypto from "crypto";
import mongoose from "mongoose";
import {
  Agent,
  CustomerPassenger,
  FinancialAdjustment,
  FinancialInvoice,
  PaymentTransaction,
  UmrahGroupMember,
  HajjRegistration,
  type FinancialServiceCategory,
  type IFinancialInvoice,
  type IPaymentTransaction,
  type PartyType,
  type PaymentMethod,
} from "@/models";
import { generateReferenceNumber } from "@/lib/utils";
import {
  deriveInvoicePaymentStatus,
  maskPassport,
} from "./money";

export interface LedgerActor {
  userId?: string;
  name?: string;
  email: string;
}

export function isPersistentMongoDatabase(): boolean {
  return process.env.USE_IN_MEMORY_DB !== "true";
}

export async function runWithDbTransaction<T>(
  work: (session: mongoose.ClientSession | null) => Promise<T>
): Promise<T> {
  // Check whether current topology supports multi-doc ACID transactions (Replica Set / Mongos)
  let supportsTx = false;
  try {
    const db = mongoose.connection.db;
    if (db) {
      const hello = await db.admin().command({ hello: 1 });
      supportsTx = Boolean(hello?.setName || hello?.msg === "isdbgrid");
    }
  } catch {
    supportsTx = false;
  }

  if (!supportsTx) {
    return work(null);
  }

  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function upsertCustomerPassenger(
  params: {
    fullName: string;
    phone: string;
    email?: string;
    passportNumber?: string;
    passportExpiryDate?: Date | null;
    nidNumber?: string;
    photoUrl?: string;
    district?: string;
    associatedAgentId?: string | null;
  },
  session: mongoose.ClientSession | null = null
) {
  const cleanPassport = (params.passportNumber || "").trim().toUpperCase();
  const cleanPhone = params.phone.trim();

  let existing = cleanPassport
    ? await CustomerPassenger.findOne({ passportNumber: cleanPassport }).session(session)
    : await CustomerPassenger.findOne({ phone: cleanPhone, fullName: params.fullName.trim() }).session(
        session
      );

  if (existing) {
    const updates: Record<string, unknown> = {};
    if (params.fullName && existing.fullName !== params.fullName.trim()) {
      updates.fullName = params.fullName.trim();
    }
    if (cleanPassport && !existing.passportNumber) {
      updates.passportNumber = cleanPassport;
      updates.passportMasked = maskPassport(cleanPassport);
    }
    if (params.passportExpiryDate) updates.passportExpiryDate = params.passportExpiryDate;
    if (params.email) updates.email = params.email.trim();
    if (params.district) updates.district = params.district.trim();
    if (params.photoUrl) updates.photoUrl = params.photoUrl;
    if (params.nidNumber) {
      updates.nidNumber = params.nidNumber.trim();
      updates.nidLast4 = params.nidNumber.trim().slice(-4);
    }
    if (Object.keys(updates).length > 0) {
      existing = await CustomerPassenger.findByIdAndUpdate(
        existing._id,
        { $set: updates },
        { new: true, session: session || undefined }
      );
    }
    return existing!;
  }

  const [created] = await CustomerPassenger.create(
    [
      {
        passengerCode: `PAX-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        fullName: params.fullName.trim(),
        phone: cleanPhone,
        email: (params.email || "").trim(),
        passportNumber: cleanPassport,
        passportMasked: maskPassport(cleanPassport),
        passportExpiryDate: params.passportExpiryDate || null,
        nidNumber: (params.nidNumber || "").trim(),
        nidLast4: (params.nidNumber || "").trim().slice(-4),
        photoUrl: params.photoUrl || "",
        district: (params.district || "").trim(),
        associatedAgentId: params.associatedAgentId || null,
      },
    ],
    { session: session || undefined }
  );
  return created;
}

export async function createFinancialInvoice(
  params: {
    idempotencyKey?: string;
    serviceCategory: FinancialServiceCategory;
    responsiblePartyType: PartyType;
    responsiblePartyName: string;
    responsiblePartyCode?: string;
    responsiblePartyPhone?: string;
    agentId?: string | null;
    associatedAgentId?: string | null;
    associatedAgentName?: string;
    passengerId?: string | null;
    linkedPassengerName?: string;
    linkedPassportNumber?: string;
    registrationReference?: string;
    pnrReference?: string;
    sourceModule?: IFinancialInvoice["sourceModule"];
    sourceRecordId?: string;
    hajjRegistrationId?: string | null;
    umrahGroupId?: string | null;
    umrahGroupMemberId?: string | null;
    originalAgreedPaisa: number;
    debitAdjustmentsPaisa?: number;
    creditDiscountsPaisa?: number;
    invoiceDate?: Date;
    dueDate?: Date | null;
    flightDate?: Date | null;
    travelStatus?: "scheduled" | "completed" | "cancelled";
    remarks?: string;
  },
  actor: LedgerActor,
  existingSession: mongoose.ClientSession | null = null
): Promise<IFinancialInvoice> {
  if (params.idempotencyKey) {
    const dup = await FinancialInvoice.findOne({ idempotencyKey: params.idempotencyKey }).session(
      existingSession
    );
    if (dup) return dup;
  }

  const orig = Math.max(0, Math.round(params.originalAgreedPaisa));
  const deb = Math.max(0, Math.round(params.debitAdjustmentsPaisa || 0));
  const cred = Math.max(0, Math.round(params.creditDiscountsPaisa || 0));
  const netBilledPaisa = Math.max(0, orig + deb - cred);
  const cleanPassport = (params.linkedPassportNumber || "").trim().toUpperCase();

  // Only populate agentId when Agent is financially responsible (prevents double counting!)
  const responsibleAgentId =
    params.responsiblePartyType === "Agent" ? params.agentId || params.associatedAgentId || null : null;

  const statusEval = deriveInvoicePaymentStatus({
    netBilledPaisa,
    netPaidPaisa: 0,
    dueDate: params.dueDate || null,
  });

  const [created] = await FinancialInvoice.create(
    [
      {
        invoiceNumber: generateReferenceNumber("INV"),
        idempotencyKey: params.idempotencyKey || undefined,
        serviceCategory: params.serviceCategory,
        responsiblePartyType: params.responsiblePartyType,
        responsiblePartyName: params.responsiblePartyName.trim(),
        responsiblePartyCode: params.responsiblePartyCode || "",
        responsiblePartyPhone: (params.responsiblePartyPhone || "").trim(),
        agentId: responsibleAgentId,
        associatedAgentId: params.associatedAgentId || responsibleAgentId || null,
        associatedAgentName: params.associatedAgentName || "",
        passengerId: params.passengerId || null,
        linkedPassengerName: params.linkedPassengerName || "",
        linkedPassportNumber: cleanPassport,
        linkedPassportMasked: maskPassport(cleanPassport),
        registrationReference: params.registrationReference || "",
        pnrReference: params.pnrReference || "",
        sourceModule: params.sourceModule || "manual_invoice",
        sourceRecordId: params.sourceRecordId || "",
        hajjRegistrationId: params.hajjRegistrationId || null,
        umrahGroupId: params.umrahGroupId || null,
        umrahGroupMemberId: params.umrahGroupMemberId || null,
        originalAgreedPaisa: orig,
        debitAdjustmentsPaisa: deb,
        creditDiscountsPaisa: cred,
        netBilledPaisa,
        netPaidPaisa: 0,
        outstandingPaisa: statusEval.outstandingPaisa,
        invoiceDate: params.invoiceDate || new Date(),
        dueDate: params.dueDate || null,
        flightDate: params.flightDate || null,
        travelStatus: params.travelStatus || "scheduled",
        paymentStatus: statusEval.paymentStatus,
        remarks: params.remarks || "",
        createdById: actor.userId || "",
        createdByEmail: actor.email,
      },
    ],
    { session: existingSession || undefined }
  );
  if (!created) throw new Error("Failed to create invoice record.");
  return created;
}

export async function syncLinkedRecordsFromInvoice(
  invoice: IFinancialInvoice,
  nextInstallmentDate: Date | null | undefined,
  eventNote: string | null,
  actorEmail: string,
  session: mongoose.ClientSession | null
) {
  if (invoice.hajjRegistrationId) {
    const update: Record<string, unknown> = {
      $set: {
        agreedPricePaisa: invoice.netBilledPaisa,
        totalPaidPaisa: invoice.netPaidPaisa,
        outstandingPaisa: invoice.outstandingPaisa,
        invoiceId: invoice._id,
        ...(nextInstallmentDate !== undefined ? { nextInstallmentDate } : {}),
      },
    };
    if (eventNote) {
      update.$push = {
        dossierTimeline: {
          event: "Financial Ledger Update",
          detail: eventNote,
          actorEmail,
          createdAt: new Date(),
        },
      };
    }
    await HajjRegistration.updateOne({ _id: invoice.hajjRegistrationId }, update, {
      session: session || undefined,
    });
  }

  if (invoice.umrahGroupMemberId) {
    await UmrahGroupMember.updateOne(
      { _id: invoice.umrahGroupMemberId },
      {
        $set: {
          agreedPricePaisa: invoice.netBilledPaisa,
          paidPaisa: invoice.netPaidPaisa,
          outstandingPaisa: invoice.outstandingPaisa,
          invoiceId: invoice._id,
        },
      },
      { session: session || undefined }
    );
  }
}

export async function postInvoicePayment(
  params: {
    invoiceId: string;
    amountPaisa: number;
    paymentDate?: Date;
    paymentMethod: PaymentMethod;
    accountDestination?: string;
    transactionReference?: string;
    installmentMilestone?: string;
    nextInstallmentDate?: Date | null;
    remarks?: string;
    idempotencyKey?: string;
    allowExcessCredit?: boolean;
  },
  actor: LedgerActor,
  existingSession: mongoose.ClientSession | null = null
): Promise<{
  duplicate: boolean;
  payment: IPaymentTransaction;
  invoice: IFinancialInvoice;
  creditAddedPaisa: number;
}> {
  const exec = async (session: mongoose.ClientSession | null) => {
    const amountPaisa = Math.round(params.amountPaisa);
    if (!Number.isFinite(amountPaisa) || amountPaisa <= 0) {
      throw new Error("Payment amount must be greater than BDT 0.");
    }

    if (params.idempotencyKey) {
      const existingPay = await PaymentTransaction.findOne({
        idempotencyKey: params.idempotencyKey,
      }).session(session);
      if (existingPay) {
        const inv = await FinancialInvoice.findById(existingPay.invoiceId).session(session);
        if (!inv) throw new Error("Linked invoice missing for idempotent payment.");
        return { duplicate: true, payment: existingPay, invoice: inv, creditAddedPaisa: 0 };
      }
    }

    const invoice = await FinancialInvoice.findById(params.invoiceId).session(session);
    if (!invoice) {
      throw new Error("Invoice record not found.");
    }
    if (invoice.paymentStatus === "Cancelled") {
      throw new Error("Cannot record payment on a cancelled invoice.");
    }

    let allocatablePaisa = amountPaisa;
    let creditAddedPaisa = 0;

    if (amountPaisa > invoice.outstandingPaisa) {
      if (!params.allowExcessCredit) {
        throw new Error(
          `Payment of ${amountPaisa / 100} BDT exceeds remaining due of ${invoice.outstandingPaisa / 100} BDT.`
        );
      }
      allocatablePaisa = invoice.outstandingPaisa;
      creditAddedPaisa = amountPaisa - allocatablePaisa;
      if (allocatablePaisa <= 0) {
        throw new Error("Invoice is already fully settled; cannot allocate further payment.");
      }
    }

    const previousBalancePaisa = invoice.outstandingPaisa;
    const payDate = params.paymentDate || new Date();
    const newNetPaid = invoice.netPaidPaisa + allocatablePaisa;
    const statusEval = deriveInvoicePaymentStatus({
      netBilledPaisa: invoice.netBilledPaisa,
      netPaidPaisa: newNetPaid,
      dueDate: invoice.dueDate,
    });

    // Atomic conditional update ensures concurrent payments cannot over-allocate netPaidPaisa past netBilledPaisa
    const updatedInvoice = await FinancialInvoice.findOneAndUpdate(
      {
        _id: invoice._id,
        paymentStatus: { $ne: "Cancelled" },
        $expr: { $lte: [{ $add: ["$netPaidPaisa", allocatablePaisa] }, "$netBilledPaisa"] },
      },
      {
        $set: {
          netPaidPaisa: newNetPaid,
          outstandingPaisa: statusEval.outstandingPaisa,
          paymentStatus: statusEval.paymentStatus,
          lastPaymentDate: payDate,
        },
      },
      { new: true, session: session || undefined }
    );

    if (!updatedInvoice) {
      throw new Error("Concurrent payment conflict or amount exceeds invoice balance. Please reload and retry.");
    }

    const receiptNumber = generateReferenceNumber("MR");
    const paymentReference = generateReferenceNumber("PAY");

    const [createdPayment] = await PaymentTransaction.create(
      [
        {
          paymentReference,
          receiptNumber,
          idempotencyKey: params.idempotencyKey || undefined,
          invoiceId: updatedInvoice._id,
          serviceCategory: updatedInvoice.serviceCategory,
          responsiblePartyType: updatedInvoice.responsiblePartyType,
          responsiblePartyName: updatedInvoice.responsiblePartyName,
          agentId: updatedInvoice.agentId || null,
          passengerId: updatedInvoice.passengerId || null,
          hajjRegistrationId: updatedInvoice.hajjRegistrationId || null,
          umrahGroupId: updatedInvoice.umrahGroupId || null,
          umrahGroupMemberId: updatedInvoice.umrahGroupMemberId || null,
          paymentDate: payDate,
          amountPaisa: allocatablePaisa,
          paymentMethod: params.paymentMethod || "Cash",
          accountDestination: params.accountDestination || "Main Cash Counter",
          transactionReference: params.transactionReference || "",
          installmentMilestone: params.installmentMilestone || "",
          nextInstallmentDate: params.nextInstallmentDate || null,
          previousBalancePaisa,
          remainingBalancePaisa: updatedInvoice.outstandingPaisa,
          remarks: params.remarks || "",
          receivedById: actor.userId || "",
          receivedByName: actor.name || actor.email,
          receivedByEmail: actor.email,
        },
      ],
      { session: session || undefined }
    );
    if (!createdPayment) throw new Error("Failed to record payment transaction.");

    if (creditAddedPaisa > 0) {
      if (updatedInvoice.agentId) {
        await Agent.updateOne(
          { _id: updatedInvoice.agentId },
          { $inc: { creditBalancePaisa: creditAddedPaisa } },
          { session: session || undefined }
        );
      } else if (updatedInvoice.passengerId) {
        await CustomerPassenger.updateOne(
          { _id: updatedInvoice.passengerId },
          { $inc: { creditBalancePaisa: creditAddedPaisa } },
          { session: session || undefined }
        );
      }
    }

    await syncLinkedRecordsFromInvoice(
      updatedInvoice,
      params.nextInstallmentDate,
      `Payment ${receiptNumber}: Received BDT ${(allocatablePaisa / 100).toLocaleString("en-IN")} via ${params.paymentMethod}`,
      actor.email,
      session
    );

    return {
      duplicate: false,
      payment: createdPayment,
      invoice: updatedInvoice,
      creditAddedPaisa,
    };
  };

  return existingSession ? exec(existingSession) : runWithDbTransaction(exec);
}

export async function reversePaymentTransaction(
  params: {
    paymentId: string;
    reason: string;
  },
  actor: LedgerActor
) {
  if (!params.reason || params.reason.trim().length < 4) {
    throw new Error("A clear reversal reason (min 4 characters) is required.");
  }

  return runWithDbTransaction(async (session) => {
    const reversalRef = generateReferenceNumber("REV");
    const reversedPayment = await PaymentTransaction.findOneAndUpdate(
      { _id: params.paymentId, isReversed: false },
      {
        $set: {
          isReversed: true,
          reversedAt: new Date(),
          reversalReason: params.reason.trim(),
          reversedById: actor.userId || "",
          reversedByEmail: actor.email,
          reversalReference: reversalRef,
        },
      },
      { new: true, session: session || undefined }
    );

    if (!reversedPayment) {
      throw new Error("Payment transaction not found or already reversed.");
    }

    const invoice = await FinancialInvoice.findById(reversedPayment.invoiceId).session(session);
    if (!invoice) {
      throw new Error("Associated invoice not found.");
    }

    const previousPaid = invoice.netPaidPaisa;
    const newPaid = Math.max(0, previousPaid - reversedPayment.amountPaisa);

    const lastActivePayment = await PaymentTransaction.findOne({
      invoiceId: invoice._id,
      isReversed: false,
    })
      .sort({ paymentDate: -1, createdAt: -1 })
      .session(session);

    const statusEval = deriveInvoicePaymentStatus({
      netBilledPaisa: invoice.netBilledPaisa,
      netPaidPaisa: newPaid,
      dueDate: invoice.dueDate,
      isCancelled: invoice.paymentStatus === "Cancelled",
    });

    const updatedInvoice = await FinancialInvoice.findByIdAndUpdate(
      invoice._id,
      {
        $set: {
          netPaidPaisa: newPaid,
          outstandingPaisa: statusEval.outstandingPaisa,
          paymentStatus: statusEval.paymentStatus,
          lastPaymentDate: lastActivePayment?.paymentDate || null,
        },
      },
      { new: true, session: session || undefined }
    );

    if (!updatedInvoice) {
      throw new Error("Failed to reconcile invoice after reversal.");
    }

    const [adjustment] = await FinancialAdjustment.create(
      [
        {
          adjustmentNumber: generateReferenceNumber("ADJ"),
          invoiceId: updatedInvoice._id,
          paymentId: reversedPayment._id,
          adjustmentType: "payment_reversal",
          amountPaisa: reversedPayment.amountPaisa,
          previousValuePaisa: previousPaid,
          correctedValuePaisa: newPaid,
          reason: params.reason.trim(),
          actorId: actor.userId || "",
          actorEmail: actor.email,
        },
      ],
      { session: session || undefined }
    );

    await syncLinkedRecordsFromInvoice(
      updatedInvoice,
      undefined,
      `Payment Reversal ${reversalRef} on ${reversedPayment.receiptNumber}: BDT ${(reversedPayment.amountPaisa / 100).toLocaleString("en-IN")} (${params.reason.trim()})`,
      actor.email,
      session
    );

    return { reversedPayment, invoice: updatedInvoice, adjustment };
  });
}

export async function applyInvoiceAdjustment(
  params: {
    invoiceId: string;
    adjustmentType: "debit" | "credit_discount";
    amountPaisa: number;
    reason: string;
  },
  actor: LedgerActor
) {
  const amountPaisa = Math.round(params.amountPaisa);
  if (!Number.isFinite(amountPaisa) || amountPaisa <= 0) {
    throw new Error("Adjustment amount must be greater than BDT 0.");
  }
  if (!params.reason || params.reason.trim().length < 4) {
    throw new Error("Adjustment reason is required.");
  }

  return runWithDbTransaction(async (session) => {
    const invoice = await FinancialInvoice.findById(params.invoiceId).session(session);
    if (!invoice) throw new Error("Invoice not found.");

    const prevNetBilled = invoice.netBilledPaisa;
    const newDebit =
      params.adjustmentType === "debit"
        ? invoice.debitAdjustmentsPaisa + amountPaisa
        : invoice.debitAdjustmentsPaisa;
    const newCredit =
      params.adjustmentType === "credit_discount"
        ? invoice.creditDiscountsPaisa + amountPaisa
        : invoice.creditDiscountsPaisa;

    const newNetBilled = invoice.originalAgreedPaisa + newDebit - newCredit;
    if (newNetBilled < invoice.netPaidPaisa) {
      throw new Error("Credit discount would make net billed less than already received payments.");
    }

    const statusEval = deriveInvoicePaymentStatus({
      netBilledPaisa: newNetBilled,
      netPaidPaisa: invoice.netPaidPaisa,
      dueDate: invoice.dueDate,
      isCancelled: invoice.paymentStatus === "Cancelled",
    });

    const updatedInvoice = await FinancialInvoice.findByIdAndUpdate(
      invoice._id,
      {
        $set: {
          debitAdjustmentsPaisa: newDebit,
          creditDiscountsPaisa: newCredit,
          netBilledPaisa: newNetBilled,
          outstandingPaisa: statusEval.outstandingPaisa,
          paymentStatus: statusEval.paymentStatus,
        },
      },
      { new: true, session: session || undefined }
    );

    if (!updatedInvoice) throw new Error("Failed to apply adjustment.");

    const [adjustment] = await FinancialAdjustment.create(
      [
        {
          adjustmentNumber: generateReferenceNumber("ADJ"),
          invoiceId: updatedInvoice._id,
          adjustmentType: params.adjustmentType,
          amountPaisa,
          previousValuePaisa: prevNetBilled,
          correctedValuePaisa: newNetBilled,
          reason: params.reason.trim(),
          actorId: actor.userId || "",
          actorEmail: actor.email,
        },
      ],
      { session: session || undefined }
    );
    if (!adjustment) throw new Error("Failed to record adjustment entry.");

    await syncLinkedRecordsFromInvoice(
      updatedInvoice,
      undefined,
      `Invoice ${params.adjustmentType === "debit" ? "Debit" : "Discount"} Adjustment (${adjustment.adjustmentNumber}): BDT ${(amountPaisa / 100).toLocaleString("en-IN")}`,
      actor.email,
      session
    );

    return { invoice: updatedInvoice, adjustment };
  });
}
