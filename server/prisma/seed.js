const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create default categories (directly for user, not in separate table)
  const defaultCategories = [
    {
      name: 'Food & Dining',
      description: 'Restaurants, groceries, and food delivery',
      color: '#EF4444',
      icon: '🍽️'
    },
    {
      name: 'Transportation',
      description: 'Gas, public transit, rideshares, and parking',
      color: '#3B82F6',
      icon: '🚗'
    },
    {
      name: 'Shopping',
      description: 'Clothing, electronics, and general retail',
      color: '#8B5CF6',
      icon: '🛍️'
    },
    {
      name: 'Entertainment',
      description: 'Movies, games, concerts, and hobbies',
      color: '#10B981',
      icon: '🎬'
    },
    {
      name: 'Healthcare',
      description: 'Medical expenses, prescriptions, and insurance',
      color: '#F59E0B',
      icon: '🏥'
    },
    {
      name: 'Utilities',
      description: 'Electricity, water, internet, and phone bills',
      color: '#6B7280',
      icon: '💡'
    },
    {
      name: 'Housing',
      description: 'Rent, mortgage, and home maintenance',
      color: '#84CC16',
      icon: '🏠'
    },
    {
      name: 'Education',
      description: 'Tuition, books, and learning materials',
      color: '#06B6D4',
      icon: '📚'
    },
    {
      name: 'Travel',
      description: 'Flights, hotels, vacation expenses',
      color: '#EC4899',
      icon: '✈️'
    },
    {
      name: 'Insurance',
      description: 'Life, auto, home, and other insurance',
      color: '#8B5A2B',
      icon: '🛡️'
    },
    {
      name: 'Investment',
      description: 'Stocks, bonds, retirement contributions',
      color: '#059669',
      icon: '📈'
    },
    {
      name: 'Gifts & Donations',
      description: 'Charitable giving and personal gifts',
      color: '#DC2626',
      icon: '🎁'
    },
    {
      name: 'Personal Care',
      description: 'Haircuts, beauty products, gym memberships',
      color: '#7C3AED',
      icon: '💄'
    },
    {
      name: 'Pets',
      description: 'Pet food, vet bills, grooming',
      color: '#D97706',
      icon: '🐕'
    },
    {
      name: 'Subscriptions',
      description: 'Streaming services, software, memberships',
      color: '#0891B2',
      icon: '📱'
    },
    {
      name: 'Business',
      description: 'Work-related expenses and supplies',
      color: '#1F2937',
      icon: '💼'
    }
  ];

  // Create a sample user
  console.log('👤 Creating sample user...');
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const sampleUser = await prisma.user.upsert({
    where: { email: 'demo@expensetracker.com' },
    update: {},
    create: {
      email: 'demo@expensetracker.com',
      username: 'demo_user',
      password: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      isActive: true
    }
  });

  // Create user-specific categories based on defaults
  console.log('🏷️ Creating user categories...');
  for (const defaultCat of defaultCategories) {
    await prisma.category.create({
      data: {
        name: defaultCat.name,
        description: defaultCat.description,
        color: defaultCat.color,
        icon: defaultCat.icon,
        userId: sampleUser.id,
        isDefault: true
      }
    });
  }

  // Create some sample expenses
  console.log('💰 Creating sample expenses...');
  const categories = await prisma.category.findMany({
    where: { userId: sampleUser.id }
  });

  const sampleExpenses = [
    {
      amount: 45.67,
      description: 'Lunch at Chipotle',
      date: new Date('2024-01-15'),
      location: 'Chipotle Mexican Grill',
      categoryId: categories.find(c => c.name === 'Food & Dining').id,
      notes: 'Burrito bowl with guacamole'
    },
    {
      amount: 32.50,
      description: 'Gas station fill-up',
      date: new Date('2024-01-14'),
      location: 'Shell Gas Station',
      categoryId: categories.find(c => c.name === 'Transportation').id,
      notes: 'Regular unleaded gas'
    },
    {
      amount: 89.99,
      description: 'New headphones',
      date: new Date('2024-01-13'),
      categoryId: categories.find(c => c.name === 'Shopping').id,
      notes: 'Wireless Bluetooth headphones'
    },
    {
      amount: 15.00,
      description: 'Movie ticket',
      date: new Date('2024-01-12'),
      location: 'AMC Theater',
      categoryId: categories.find(c => c.name === 'Entertainment').id,
      notes: 'Weekend matinee'
    }
  ];

  for (const expense of sampleExpenses) {
    await prisma.expense.create({
      data: {
        ...expense,
        userId: sampleUser.id
      }
    });
  }

  // Create some sample tags
  console.log('🏷️ Creating sample tags...');
  const sampleTags = [
    { name: 'Work', color: '#10B981' },
    { name: 'Personal', color: '#8B5CF6' },
    { name: 'Emergency', color: '#EF4444' },
    { name: 'Subscription', color: '#F59E0B' },
    { name: 'Recurring', color: '#059669' },
    { name: 'One-time', color: '#7C3AED' },
    { name: 'Tax Deductible', color: '#DC2626' },
    { name: 'Luxury', color: '#F59E0B' },
    { name: 'Essential', color: '#10B981' },
    { name: 'Holiday', color: '#EC4899' }
  ];

  for (const tag of sampleTags) {
    await prisma.tag.create({
      data: {
        ...tag,
        userId: sampleUser.id
      }
    });
  }

  console.log('✅ Database seeding completed successfully!');
  console.log(`📊 Created ${defaultCategories.length} default categories`);
  console.log(`👤 Created sample user: ${sampleUser.email}`);
  console.log(`💰 Created ${sampleExpenses.length} sample expenses`);
  console.log(`🏷️ Created ${sampleTags.length} sample tags`);
  console.log('\n🔑 Sample user credentials:');
  console.log(`   Email: ${sampleUser.email}`);
  console.log(`   Password: password123`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

