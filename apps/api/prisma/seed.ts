import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const categories = [
  {
    slug: 'history',
    nameEn: 'History',
    nameFr: 'Histoire',
    order: 1,
    topics: [
      {
        titleEn: 'The Kingdom of Bamoun',
        titleFr: 'Le Royaume Bamoun',
      },
      {
        titleEn: 'German and French Colonial Cameroon',
        titleFr: 'Le Cameroun colonial allemand et français',
      },
    ],
  },
  {
    slug: 'culture',
    nameEn: 'Culture & Traditions',
    nameFr: 'Culture et Traditions',
    order: 2,
    topics: [
      {
        titleEn: 'Ngondo Festival of the Sawa People',
        titleFr: 'Le Festival du Ngondo chez les Sawa',
      },
      {
        titleEn: 'Traditional Cameroonian Cuisine',
        titleFr: 'La Cuisine Traditionnelle Camerounaise',
      },
    ],
  },
  {
    slug: 'languages',
    nameEn: 'Languages',
    nameFr: 'Langues',
    order: 3,
    topics: [
      {
        titleEn: 'Introduction to Cameroonian Pidgin English',
        titleFr: 'Introduction au Pidgin English Camerounais',
      },
      {
        titleEn: 'The Bantu Languages of the South',
        titleFr: 'Les Langues Bantoues du Sud',
      },
    ],
  },
];

async function main() {
  for (const category of categories) {
    const createdCategory = await prisma.category.create({
      data: {
        slug: category.slug,
        nameEn: category.nameEn,
        nameFr: category.nameFr,
        order: category.order,
        published: true,
      },
    });

    for (const [index, topic] of category.topics.entries()) {
      const createdTopic = await prisma.topic.create({
        data: {
          categoryId: createdCategory.id,
          titleEn: topic.titleEn,
          titleFr: topic.titleFr,
          order: index + 1,
          published: true,
        },
      });

      await prisma.contentItem.create({
        data: {
          topicId: createdTopic.id,
          type: 'VIDEO',
          titleEn: topic.titleEn,
          titleFr: topic.titleFr,
          published: false,
        },
      });
    }
  }

  const passwordHash = await bcrypt.hash('Admin1234!', 10);

  await prisma.user.create({
    data: {
      email: 'admin@mboaflix.cm',
      name: 'mboaFlix Admin',
      role: 'ADMIN',
      passwordHash,
    },
  });

  console.log('Seed completed.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
