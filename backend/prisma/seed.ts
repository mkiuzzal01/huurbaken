import {
  LeadActivityType,
  LeadStatus,
  OccupancyStatus,
  PrismaClient,
  PropertyType,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seedAdmin(): Promise<string> {
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@huurbaken-demo.de';
  const name = process.env.SEED_ADMIN_NAME ?? 'Huurbaken Administrator';
  const rawPassword = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMeStrong123!';

  const passwordHash = await bcrypt.hash(rawPassword, 12);

  const existingAdmin = await prisma.admin.findUnique({
    where: { email },
    select: { id: true },
  });

  const admin = existingAdmin
    ? await prisma.admin.update({
        where: { id: existingAdmin.id },
        data: { name },
      })
    : await prisma.admin.create({
        data: {
          name,
          email,
          password: passwordHash,
        },
      });

  console.log(`Seeded admin account: ${admin.email}`);
  return admin.id;
}

async function seedSampleLeads(adminId: string): Promise<void> {
  const existingCount = await prisma.lead.count();
  if (existingCount > 0) {
    console.log(`Skipping sample lead seed (${existingCount} leads already exist).`);
    return;
  }

  const now = new Date();
  const daysAgo = (days: number): Date =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const sampleLeads = [
    {
      fullName: 'Heinrich Becker (Demo)',
      email: 'h.becker@example-huurbaken.de',
      phone: '+49 30 5550101',
      propertyAddress: 'Kastanienallee 42',
      postalCode: '10435',
      city: 'Berlin',
      propertyType: PropertyType.MULTI_FAMILY_BUILDING,
      numberOfUnits: 8,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 2150000,
      message: 'Fictional demo inquiry: Well-maintained 1920s residential building with 8 rented apartments.',
      status: LeadStatus.QUALIFIED,
      privacyConsent: true,
      createdAt: daysAgo(28),
      note: 'Reviewed rental roll and energy certificate. Good fit for direct acquisition.',
    },
    {
      fullName: 'Sabine Hoffmann (Demo)',
      email: 's.hoffmann@example-huurbaken.de',
      phone: '+49 89 5550102',
      propertyAddress: 'Lindwurmstraße 88',
      postalCode: '80337',
      city: 'München',
      propertyType: PropertyType.APARTMENT,
      numberOfUnits: 1,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 540000,
      message: 'Fictional demo inquiry: Rented 3-room apartment in Ludwigsvorstadt, long-term tenant.',
      status: LeadStatus.OFFER_SENT,
      privacyConsent: true,
      createdAt: daysAgo(21),
      note: 'Indicative acquisition proposal sent via email. Follow-up scheduled.',
    },
    {
      fullName: 'Dr. Thomas Weber (Demo)',
      email: 't.weber@example-huurbaken.de',
      phone: '+49 40 5550103',
      propertyAddress: 'Eppendorfer Landstraße 19',
      postalCode: '20249',
      city: 'Hamburg',
      propertyType: PropertyType.RESIDENTIAL_INVESTMENT,
      numberOfUnits: 12,
      occupancyStatus: OccupancyStatus.PARTIALLY_RENTED,
      estimatedValue: 3400000,
      message: 'Fictional demo inquiry: Residential investment building, 11 of 12 units currently leased.',
      status: LeadStatus.CONTACTED,
      privacyConsent: true,
      createdAt: daysAgo(12),
      note: 'Initial phone call completed; awaiting recent utility cost breakdown.',
    },
    {
      fullName: 'Martina Schneider (Demo)',
      email: 'm.schneider@example-huurbaken.de',
      phone: '+49 221 5550104',
      propertyAddress: 'Venloer Straße 214',
      postalCode: '50823',
      city: 'Köln',
      propertyType: PropertyType.SINGLE_FAMILY_HOME,
      numberOfUnits: 1,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 495000,
      message: 'Fictional demo inquiry: Rented semi-detached house in Ehrenfeld, tenant since 2018.',
      status: LeadStatus.NEW,
      privacyConsent: true,
      createdAt: daysAgo(4),
      note: null,
    },
    {
      fullName: 'Klaus Richter (Demo)',
      email: 'k.richter@example-huurbaken.de',
      phone: '+49 69 5550105',
      propertyAddress: 'Berger Straße 135',
      postalCode: '60385',
      city: 'Frankfurt am Main',
      propertyType: PropertyType.MULTI_FAMILY_BUILDING,
      numberOfUnits: 6,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 1780000,
      message: 'Fictional demo inquiry: Six-unit residential property in Bornheim, family-owned.',
      status: LeadStatus.COMPLETED,
      privacyConsent: true,
      createdAt: daysAgo(45),
      note: 'Notarized purchase agreement completed. Existing leases preserved.',
    },
    {
      fullName: 'Petra Wagner (Demo)',
      email: 'p.wagner@example-huurbaken.de',
      phone: '+49 711 5550106',
      propertyAddress: 'Tübinger Straße 64',
      postalCode: '70178',
      city: 'Stuttgart',
      propertyType: PropertyType.APARTMENT,
      numberOfUnits: 2,
      occupancyStatus: OccupancyStatus.FULLY_RENTED,
      estimatedValue: 760000,
      message: 'Fictional demo inquiry: Two neighboring rented apartments sold together.',
      status: LeadStatus.NEW,
      privacyConsent: true,
      createdAt: daysAgo(1),
      note: null,
    },
  ];

  for (const item of sampleLeads) {
    const lead = await prisma.lead.create({
      data: {
        fullName: item.fullName,
        email: item.email,
        phone: item.phone,
        propertyAddress: item.propertyAddress,
        postalCode: item.postalCode,
        city: item.city,
        propertyType: item.propertyType,
        numberOfUnits: item.numberOfUnits,
        occupancyStatus: item.occupancyStatus,
        estimatedValue: item.estimatedValue,
        message: item.message,
        status: item.status,
        privacyConsent: item.privacyConsent,
        createdAt: item.createdAt,
        updatedAt: item.createdAt,
      },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: LeadActivityType.CREATED,
        summary: 'Property inquiry submitted',
        createdAt: item.createdAt,
      },
    });

    if (item.note) {
      await prisma.leadNote.create({
        data: {
          leadId: lead.id,
          adminId,
          content: item.note,
          createdAt: new Date(item.createdAt.getTime() + 3600 * 1000),
        },
      });
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          adminId,
          type: LeadActivityType.NOTE_ADDED,
          summary: 'Internal note added',
          createdAt: new Date(item.createdAt.getTime() + 3600 * 1000),
        },
      });
    }
  }

  console.log(`Seeded ${sampleLeads.length} sample demonstration leads.`);
}

async function main(): Promise<void> {
  const adminId = await seedAdmin();
  await seedSampleLeads(adminId);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
