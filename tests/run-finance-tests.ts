import assert from "node:assert/strict";
import { connectDB, disconnectDB } from "../src/lib/db";
import { seedInitialDatabase } from "../src/lib/seed-data";
import {
  Agent,
  FinancialAdjustment,
  FinancialInvoice,
  HajjPackage,
  HajjQuota,
  HajjRegistration,
  PaymentTransaction,
  UmrahGroup,
  UmrahGroupMember,
  UmrahPackage,
} from "../src/models";
import {
  createFinancialInvoice,
  postInvoicePayment,
  reversePaymentTransaction,
} from "../src/lib/finance/ledger";
import {
  addMemberToUmrahGroup,
  cancelUmrahGroupMember,
  SeatCapacityConflictError,
  InactiveGroupError,
  transitionHajjLifecycleStatus,
} from "../src/lib/finance/umrah-groups";
import {
  bdtToPaisa,
  computeDueAging,
  computeFlightRisk,
  deriveInvoicePaymentStatus,
} from "../src/lib/finance/money";
import { DEFAULT_ROLES, hasPermission } from "../src/lib/auth/permissions";
import { getHajjModuleData, getUmrahModuleData } from "../src/lib/public-data";

const ACTOR = { userId: "test-admin-id", name: "Test Super Admin", email: "superadmin@test.local" };

async function runFinanceAndOperationalTests() {
  process.env.USE_IN_MEMORY_DB = "true";
  await connectDB();
  await seedInitialDatabase();

  // Clean isolated financial collections in in-memory DB
  await Promise.all([
    FinancialInvoice.deleteMany({}),
    PaymentTransaction.deleteMany({}),
    FinancialAdjustment.deleteMany({}),
    UmrahGroup.deleteMany({}),
    UmrahGroupMember.deleteMany({}),
    HajjRegistration.deleteMany({}),
    HajjQuota.deleteMany({}),
    Agent.deleteMany({}),
  ]);

  let passed = 0;
  const test = async (name: string, fn: () => Promise<void> | void) => {
    await fn();
    passed++;
    console.log(`  PASS: ${name}`);
  };

  console.log("=== SECTION 17 REQUIRED FINANCIAL & OPERATIONAL TESTS ===");

  // TEST 01 — CATEGORY TOTAL
  await test("TEST 01 — Exact 7-category totals (20+10+50+20+10+10+5 = 125)", async () => {
    const sample: Array<["Visa Processing" | "Ticket" | "Hajj" | "Umrah" | "Medical" | "Visit Visa" | "Others", number]> = [
      ["Visa Processing", 20],
      ["Ticket", 10],
      ["Hajj", 50],
      ["Umrah", 20],
      ["Medical", 10],
      ["Visit Visa", 10],
      ["Others", 5],
    ];
    for (const [cat, amt] of sample) {
      await createFinancialInvoice(
        {
          serviceCategory: cat,
          responsiblePartyType: "Direct Passenger",
          responsiblePartyName: `Customer ${cat}`,
          responsiblePartyPhone: "+8801700000000",
          originalAgreedPaisa: bdtToPaisa(amt),
        },
        ACTOR
      );
    }

    const invoices = await FinancialInvoice.find({ paymentStatus: { $ne: "Cancelled" } }).lean();
    const sumMap = new Map<string, number>();
    let totalPaisa = 0;
    for (const inv of invoices) {
      sumMap.set(inv.serviceCategory, (sumMap.get(inv.serviceCategory) || 0) + inv.outstandingPaisa);
      totalPaisa += inv.outstandingPaisa;
    }

    assert.equal(sumMap.get("Visa Processing"), bdtToPaisa(20));
    assert.equal(sumMap.get("Ticket"), bdtToPaisa(10));
    assert.equal(sumMap.get("Hajj"), bdtToPaisa(50));
    assert.equal(sumMap.get("Umrah"), bdtToPaisa(20));
    assert.equal(sumMap.get("Medical"), bdtToPaisa(10));
    assert.equal(sumMap.get("Visit Visa"), bdtToPaisa(10));
    assert.equal(sumMap.get("Others"), bdtToPaisa(5));
    assert.equal(totalPaisa, bdtToPaisa(125));
  });

  // TEST 02 — PARTIAL PAYMENT & EXCESS VALIDATION
  let test02InvoiceId = "";
  let test02SecondPaymentId = "";
  await test("TEST 02 — Partial payments (150k -> 100k = 50k -> 20k = 30k) & excess rejection", async () => {
    const inv = await createFinancialInvoice(
      {
        serviceCategory: "Ticket",
        responsiblePartyType: "Direct Passenger",
        responsiblePartyName: "Tariqul Islam",
        responsiblePartyPhone: "+8801711111111",
        originalAgreedPaisa: bdtToPaisa(150000),
      },
      ACTOR
    );
    test02InvoiceId = String(inv._id);

    const p1 = await postInvoicePayment(
      { invoiceId: test02InvoiceId, amountPaisa: bdtToPaisa(100000), paymentMethod: "Bank" },
      ACTOR
    );
    assert.equal(p1.invoice.outstandingPaisa, bdtToPaisa(50000));
    assert.equal(p1.invoice.paymentStatus, "Partially Paid");

    const p2 = await postInvoicePayment(
      { invoiceId: test02InvoiceId, amountPaisa: bdtToPaisa(20000), paymentMethod: "Cash" },
      ACTOR
    );
    test02SecondPaymentId = String(p2.payment._id);
    assert.equal(p2.invoice.outstandingPaisa, bdtToPaisa(30000));
    assert.equal(p2.invoice.netPaidPaisa, bdtToPaisa(120000));

    await assert.rejects(
      () =>
        postInvoicePayment(
          { invoiceId: test02InvoiceId, amountPaisa: bdtToPaisa(40000), paymentMethod: "Cash" },
          ACTOR
        ),
      /exceeds remaining due/i
    );
  });

  // TEST 03 — HAJJ INSTALLMENTS & CONTRACT PRESERVATION
  await test("TEST 03 — Hajj installments (680k: 150k+200k+100k = 450k paid, 230k due, 66.18%)", async () => {
    const reg = await HajjRegistration.create({
      referenceNumber: "HAJJ-TEST-003",
      hajjYear: "2028",
      fullName: "Al-Haj Shamsuddin",
      phone: "+8801711889922",
      consentGiven: true,
      consentAt: new Date(),
      agreedPricePaisa: bdtToPaisa(680000),
      outstandingPaisa: bdtToPaisa(680000),
      lifecycleStatus: "Registered",
    });
    const inv = await createFinancialInvoice(
      {
        serviceCategory: "Hajj",
        responsiblePartyType: "Direct Passenger",
        responsiblePartyName: reg.fullName,
        responsiblePartyPhone: reg.phone,
        hajjRegistrationId: String(reg._id),
        registrationReference: reg.referenceNumber,
        originalAgreedPaisa: bdtToPaisa(680000),
      },
      ACTOR
    );
    reg.invoiceId = inv._id;
    await reg.save();

    await postInvoicePayment(
      { invoiceId: String(inv._id), amountPaisa: bdtToPaisa(150000), paymentMethod: "Cash", installmentMilestone: "1st" },
      ACTOR
    );
    await postInvoicePayment(
      { invoiceId: String(inv._id), amountPaisa: bdtToPaisa(200000), paymentMethod: "Bank", installmentMilestone: "2nd" },
      ACTOR
    );
    await postInvoicePayment(
      { invoiceId: String(inv._id), amountPaisa: bdtToPaisa(100000), paymentMethod: "Bkash", installmentMilestone: "3rd" },
      ACTOR
    );

    const updatedReg = await HajjRegistration.findById(reg._id).lean();
    assert.ok(updatedReg);
    assert.equal(updatedReg.totalPaidPaisa, bdtToPaisa(450000));
    assert.equal(updatedReg.outstandingPaisa, bdtToPaisa(230000));

    const evalPct = deriveInvoicePaymentStatus({
      netBilledPaisa: updatedReg.agreedPricePaisa,
      netPaidPaisa: updatedReg.totalPaidPaisa,
    }).paymentProgressPct;
    assert.equal(evalPct, 66.18);

    // Confirm updating public HajjPackage price does NOT mutate existing contracted invoice
    await HajjPackage.updateOne({}, { $set: { price: 750000 } });
    const invCheck = await FinancialInvoice.findById(inv._id).lean();
    assert.equal(invCheck?.netBilledPaisa, bdtToPaisa(680000));

    // Also test Hajj quota enforcement under concurrency
    await HajjQuota.create({ hajjYear: "2029", totalQuota: 1, confirmedCount: 0 });
    const rA = await HajjRegistration.create({
      referenceNumber: "HAJJ-Q1",
      hajjYear: "2029",
      fullName: "Pilgrim A",
      phone: "+8801700000001",
      consentGiven: true,
      consentAt: new Date(),
      lifecycleStatus: "Registered",
    });
    const rB = await HajjRegistration.create({
      referenceNumber: "HAJJ-Q2",
      hajjYear: "2029",
      fullName: "Pilgrim B",
      phone: "+8801700000002",
      consentGiven: true,
      consentAt: new Date(),
      lifecycleStatus: "Registered",
    });
    const qResults = await Promise.allSettled([
      transitionHajjLifecycleStatus({ registrationId: String(rA._id), nextStatus: "Confirmed" }, ACTOR),
      transitionHajjLifecycleStatus({ registrationId: String(rB._id), nextStatus: "Confirmed" }, ACTOR),
    ]);
    assert.equal(qResults.filter((r) => r.status === "fulfilled").length, 1);
    assert.equal(qResults.filter((r) => r.status === "rejected").length, 1);
  });

  // TEST 04 & 05 — UMRAH SEAT TRACKER + OVERBOOKING CONCURRENCY PREVENTION
  let testGroupId = "";
  await test("TEST 04 & 05 — Umrah Seat Tracker (40 total, 34->35 booked, 5 left) + Concurrent Final Seat Overbooking Lock", async () => {
    const firstUmrahPkg = await UmrahPackage.findOne({ isPublished: true }).lean();
    assert.ok(firstUmrahPkg);
    const grp = await UmrahGroup.create({
      groupCode: "UMR-TEST-40",
      groupName: "Test 40-Seat Umrah Batch",
      packageSlug: firstUmrahPkg.slug,
      pricePerPassengerPaisa: bdtToPaisa(175000),
      totalCapacity: 40,
      confirmedSeats: 0,
      status: "Active",
      showAvailabilityPublicly: true,
      internalNotes: "INTERNAL_SECRET_NOTE_DO_NOT_LEAK",
    });
    testGroupId = String(grp._id);

    // Fill 34 seats
    for (let i = 1; i <= 34; i++) {
      await addMemberToUmrahGroup(
        {
          groupId: testGroupId,
          fullName: `Pilgrim ${i}`,
          passportNumber: `P1000${String(i).padStart(3, "0")}`,
          phone: `+880180000${String(i).padStart(4, "0")}`,
          responsiblePartyType: "Direct Passenger",
          agreedPricePaisa: bdtToPaisa(175000),
        },
        ACTOR
      );
    }

    let gDoc = await UmrahGroup.findById(testGroupId).lean();
    assert.equal(gDoc?.confirmedSeats, 34);
    assert.equal((gDoc!.totalCapacity - gDoc!.confirmedSeats), 6);
    assert.equal(Math.round((gDoc!.confirmedSeats / gDoc!.totalCapacity) * 100), 85);

    // Add 35th confirmed member -> 5 remaining
    const m35 = await addMemberToUmrahGroup(
      {
        groupId: testGroupId,
        fullName: "Pilgrim 35",
        passportNumber: "P1000035",
        phone: "+8801800000035",
        responsiblePartyType: "Direct Passenger",
        agreedPricePaisa: bdtToPaisa(175000),
      },
      ACTOR
    );
    assert.equal(m35.group.confirmedSeats, 35);
    assert.equal(m35.group.totalCapacity - m35.group.confirmedSeats, 5);

    // Cancel member 35 once and retry cancel -> seat must release ONLY ONCE (back to 34)
    const c1 = await cancelUmrahGroupMember(String(m35.member._id), ACTOR);
    assert.equal(c1.releasedSeat, true);
    assert.equal(c1.group.confirmedSeats, 34);
    const c2 = await cancelUmrahGroupMember(String(m35.member._id), ACTOR);
    assert.equal(c2.releasedSeat, false);
    assert.equal(c2.group.confirmedSeats, 34);

    // Fill up to 39 confirmed seats
    for (let i = 36; i <= 40; i++) {
      await addMemberToUmrahGroup(
        {
          groupId: testGroupId,
          fullName: `Pilgrim ${i}`,
          passportNumber: `P10000${i}`,
          phone: `+88018000000${i}`,
          responsiblePartyType: "Direct Passenger",
          agreedPricePaisa: bdtToPaisa(175000),
        },
        ACTOR
      );
    }
    gDoc = await UmrahGroup.findById(testGroupId).lean();
    assert.equal(gDoc?.confirmedSeats, 39);

    // Concurrency test: 5 parallel admins race for the 40th final seat -> strictly 1 succeeds!
    const races = await Promise.allSettled(
      [1, 2, 3, 4, 5].map((idx) =>
        addMemberToUmrahGroup(
          {
            groupId: testGroupId,
            fullName: `Race Final ${idx}`,
            passportNumber: `RACE00${idx}`,
            phone: `+880199999000${idx}`,
            responsiblePartyType: "Direct Passenger",
            agreedPricePaisa: bdtToPaisa(175000),
          },
          ACTOR
        )
      )
    );
    const okCount = races.filter((r) => r.status === "fulfilled").length;
    const failCount = races.filter((r) => r.status === "rejected").length;
    assert.equal(okCount, 1, "Only one concurrent allocation may claim the final 40th seat");
    assert.equal(failCount, 4);

    const soldOutDoc = await UmrahGroup.findById(testGroupId).lean();
    assert.equal(soldOutDoc?.confirmedSeats, 40);
    assert.equal(soldOutDoc?.status, "Sold Out");

    // Attempting 41st allocation must reject
    await assert.rejects(
      () =>
        addMemberToUmrahGroup(
          {
            groupId: testGroupId,
            fullName: "Overbook Attempt",
            passportNumber: "OVER41",
            phone: "+8801900000041",
            responsiblePartyType: "Direct Passenger",
            agreedPricePaisa: bdtToPaisa(175000),
          },
          ACTOR
        ),
      SeatCapacityConflictError
    );

    // Inactive group rejects member additions
    const inactiveGrp = await UmrahGroup.create({
      groupCode: "UMR-INACTIVE",
      groupName: "Inactive Closed Batch",
      pricePerPassengerPaisa: bdtToPaisa(150000),
      totalCapacity: 20,
      confirmedSeats: 0,
      status: "Inactive",
    });
    await assert.rejects(
      () =>
        addMemberToUmrahGroup(
          {
            groupId: String(inactiveGrp._id),
            fullName: "Blocked Pax",
            phone: "+8801700009999",
            responsiblePartyType: "Direct Passenger",
            agreedPricePaisa: bdtToPaisa(150000),
          },
          ACTOR
        ),
      InactiveGroupError
    );
  });

  // TEST 06 — DUPLICATE PAYMENT PREVENTION
  await test("TEST 06 — Duplicate payment prevention via idempotencyKey", async () => {
    const inv = await createFinancialInvoice(
      {
        serviceCategory: "Medical",
        responsiblePartyType: "Direct Passenger",
        responsiblePartyName: "Medical Customer",
        responsiblePartyPhone: "+8801733333333",
        originalAgreedPaisa: bdtToPaisa(10000),
      },
      ACTOR
    );
    const key = `idem-${Date.now()}`;
    const first = await postInvoicePayment(
      { invoiceId: String(inv._id), amountPaisa: bdtToPaisa(4000), paymentMethod: "Bkash", idempotencyKey: key },
      ACTOR
    );
    const second = await postInvoicePayment(
      { invoiceId: String(inv._id), amountPaisa: bdtToPaisa(4000), paymentMethod: "Bkash", idempotencyKey: key },
      ACTOR
    );

    assert.equal(first.duplicate, false);
    assert.equal(second.duplicate, true);
    assert.equal(String(first.payment._id), String(second.payment._id));
    assert.equal(second.invoice.outstandingPaisa, bdtToPaisa(6000));
    const txCount = await PaymentTransaction.countDocuments({ invoiceId: inv._id });
    assert.equal(txCount, 1);
  });

  // TEST 07 — AGENT GROUPING (NO DOUBLE COUNTING)
  await test("TEST 07 — Agent grouping avoids double counting direct-billed vs agent-billed invoices", async () => {
    const agent = await Agent.create({
      agentCode: "AGT-TEST1",
      name: "Karim Overseas Agency",
      phone: "+8801755555555",
    });

    await createFinancialInvoice(
      {
        serviceCategory: "Visa Processing",
        responsiblePartyType: "Agent",
        responsiblePartyName: agent.name,
        responsiblePartyPhone: agent.phone,
        agentId: String(agent._id),
        associatedAgentId: String(agent._id),
        linkedPassengerName: "Agent-Billed Pax",
        originalAgreedPaisa: bdtToPaisa(50000),
      },
      ACTOR
    );

    // Direct passenger with associated agent reference only (NOT billed to agent)
    await createFinancialInvoice(
      {
        serviceCategory: "Visa Processing",
        responsiblePartyType: "Direct Passenger",
        responsiblePartyName: "Direct Referral Pax",
        responsiblePartyPhone: "+8801766666666",
        associatedAgentId: String(agent._id),
        associatedAgentName: agent.name,
        originalAgreedPaisa: bdtToPaisa(30000),
      },
      ACTOR
    );

    const agentInvoices = await FinancialInvoice.find({
      agentId: agent._id,
      responsiblePartyType: "Agent",
    }).lean();
    const directReferral = await FinancialInvoice.find({
      associatedAgentId: agent._id,
      responsiblePartyType: "Direct Passenger",
    }).lean();

    const agentSum = agentInvoices.reduce((s, r) => s + r.outstandingPaisa, 0);
    const directSum = directReferral.reduce((s, r) => s + r.outstandingPaisa, 0);
    assert.equal(agentSum, bdtToPaisa(50000));
    assert.equal(directSum, bdtToPaisa(30000));
    assert.equal(agentSum + directSum, bdtToPaisa(80000));
  });

  // TEST 08 — FLIGHT ALERT (7D & CRITICAL 72H) + DUE AGING
  await test("TEST 08 — Flight risk highlighting (72h critical vs 7d warning vs cancelled/past exclusion) & unspecified due date", () => {
    const now = new Date("2026-12-20T12:00:00Z");
    const in48h = new Date(now.getTime() + 48 * 3600 * 1000);
    const in5d = new Date(now.getTime() + 5 * 86400 * 1000);
    const past2d = new Date(now.getTime() - 2 * 86400 * 1000);

    assert.equal(computeFlightRisk(in48h, "scheduled", 100000, now).riskLevel, "critical_72h");
    assert.equal(computeFlightRisk(in5d, "scheduled", 100000, now).riskLevel, "warning_7d");
    assert.equal(computeFlightRisk(in48h, "cancelled", 100000, now).riskLevel, "none");
    assert.equal(computeFlightRisk(past2d, "scheduled", 100000, now).riskLevel, "none");
    assert.equal(computeFlightRisk(in48h, "scheduled", 0, now).riskLevel, "none");

    const unspec = computeDueAging(null, 50000, now);
    assert.equal(unspec.agingBucket, "Unspecified");
    assert.equal(unspec.dueDays, null);
  });

  // TEST 09 — PAYMENT REVERSAL RECONCILIATION
  await test("TEST 09 — Payment reversal reconciles ledger, due balance & prevents double reversal", async () => {
    const rev = await reversePaymentTransaction(
      { paymentId: test02SecondPaymentId, reason: "Cheque bounced at clearing house" },
      ACTOR
    );
    assert.equal(rev.reversedPayment.isReversed, true);
    assert.equal(rev.invoice.netPaidPaisa, bdtToPaisa(100000));
    assert.equal(rev.invoice.outstandingPaisa, bdtToPaisa(50000));

    await assert.rejects(
      () =>
        reversePaymentTransaction(
          { paymentId: test02SecondPaymentId, reason: "Second attempt" },
          ACTOR
        ),
      /already reversed/i
    );
  });

  // TEST 10 — PUBLIC PRIVACY & RBAC PERMISSIONS
  await test("TEST 10 — Public API privacy & Role Permission matrix", async () => {
    const umrahPub = await getUmrahModuleData();
    const serialized = JSON.stringify(umrahPub);
    assert.equal(serialized.includes("INTERNAL_SECRET_NOTE_DO_NOT_LEAK"), false);
    assert.equal(serialized.includes("P1000001"), false);
    assert.equal(serialized.includes("outstandingPaisa"), false);

    const hajjPub = await getHajjModuleData();
    const hajjJson = JSON.stringify(hajjPub);
    assert.equal(hajjJson.includes("Al-Haj Shamsuddin"), false);
    assert.equal(hajjJson.includes("agreedPricePaisa"), false);

    // Ensure published sold-out public departure flag works accurately
    const firstUmrahPkg = await UmrahPackage.findOne({ isPublished: true }).lean();
    const pkg14d = umrahPub.packages.find((p: { slug: string }) => p.slug === firstUmrahPkg?.slug);
    assert.ok(pkg14d?.publicDepartures?.length);
    assert.equal(pkg14d.publicDepartures[0]?.isSoldOut, true);
    assert.equal(pkg14d.publicDepartures[0]?.availableSeats, 0);

    // Verify UmrahGroupPackage count untouched
    assert.ok((await UmrahPackage.countDocuments()) >= 1);

    // Verify RBAC
    const support = DEFAULT_ROLES.find((r) => r.slug === "support-staff")!;
    const bookingMgr = DEFAULT_ROLES.find((r) => r.slug === "booking-manager")!;
    const superAdmin = DEFAULT_ROLES.find((r) => r.slug === "super-admin")!;
    assert.equal(hasPermission(support.permissions, "receive_payments"), false);
    assert.equal(hasPermission(support.permissions, "view_master_due_list"), false);
    assert.equal(hasPermission(bookingMgr.permissions, "reverse_payments"), false);
    assert.equal(hasPermission(bookingMgr.permissions, "manage_quota"), false);
    assert.equal(hasPermission(superAdmin.permissions, "reverse_payments"), true);
    assert.equal(hasPermission(superAdmin.permissions, "manage_quota"), true);
  });

  await disconnectDB();
  console.log(`\nALL ${passed} SECTION 17 FINANCIAL, CONCURRENCY & PRIVACY TESTS PASSED.`);
}

runFinanceAndOperationalTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
