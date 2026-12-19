import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean up existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.food.deleteMany();
  await prisma.category.deleteMany();

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Burgers',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Pizza',
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Asian',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Salads',
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Drinks',
        imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop',
      },
    }),
  ]);

  console.log('Categories created:', categories.length);

  // Create foods for each category
  const burgers = await prisma.food.createMany({
    data: [
      {
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with melted cheddar, lettuce, tomato, and special sauce on a toasted brioche bun.',
        price: 12.99,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
        categoryId: categories[0].id,
      },
      {
        name: 'Bacon BBQ Burger',
        description: 'Beef patty topped with crispy bacon, onion rings, BBQ sauce, and cheddar cheese.',
        price: 15.99,
        imageUrl: 'https://images.unsplash.com/photo-1553909489-cd47e5d65cb1?w=400&h=300&fit=crop',
        categoryId: categories[0].id,
      },
      {
        name: 'Mushroom Swiss Burger',
        description: 'Beef patty with sautéed mushrooms, Swiss cheese, and garlic aioli.',
        price: 14.99,
        imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop',
        categoryId: categories[0].id,
      },
      {
        name: 'Veggie Burger',
        description: 'Plant-based patty with avocado, sprouts, roasted red peppers, and herb mayo.',
        price: 13.99,
        imageUrl: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400&h=300&fit=crop',
        categoryId: categories[0].id,
      },
    ],
  });

  const pizzas = await prisma.food.createMany({
    data: [
      {
        name: 'Margherita Pizza',
        description: 'Classic pizza with San Marzano tomato sauce, fresh mozzarella, basil, and olive oil.',
        price: 14.99,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
        categoryId: categories[1].id,
      },
      {
        name: 'Pepperoni Pizza',
        description: 'Tomato sauce, mozzarella, and premium pepperoni slices.',
        price: 16.99,
        imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop',
        categoryId: categories[1].id,
      },
      {
        name: 'BBQ Chicken Pizza',
        description: 'BBQ sauce base, grilled chicken, red onions, cilantro, and mozzarella.',
        price: 17.99,
        imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop',
        categoryId: categories[1].id,
      },
      {
        name: 'Veggie Supreme Pizza',
        description: 'Bell peppers, mushrooms, red onions, olives, spinach, and mozzarella.',
        price: 15.99,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
        categoryId: categories[1].id,
      },
    ],
  });

  const asian = await prisma.food.createMany({
    data: [
      {
        name: 'Chicken Pad Thai',
        description: 'Rice noodles stir-fried with chicken, eggs, bean sprouts, peanuts, and tamarind sauce.',
        price: 13.99,
        imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=300&fit=crop',
        categoryId: categories[2].id,
      },
      {
        name: 'Beef Teriyaki Bowl',
        description: 'Grilled beef strips with teriyaki glaze, steamed rice, broccoli, and sesame seeds.',
        price: 15.99,
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
        categoryId: categories[2].id,
      },
      {
        name: 'Vegetable Spring Rolls',
        description: 'Crispy rolls filled with cabbage, carrots, glass noodles, served with sweet chili sauce.',
        price: 8.99,
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop',
        categoryId: categories[2].id,
      },
      {
        name: 'Kung Pao Chicken',
        description: 'Spicy stir-fried chicken with peanuts, vegetables, and chili peppers.',
        price: 14.99,
        imageUrl: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop',
        categoryId: categories[2].id,
      },
    ],
  });

  const salads = await prisma.food.createMany({
    data: [
      {
        name: 'Caesar Salad',
        description: 'Romaine lettuce, parmesan, croutons, and classic Caesar dressing.',
        price: 10.99,
        imageUrl: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&h=300&fit=crop',
        categoryId: categories[3].id,
      },
      {
        name: 'Greek Salad',
        description: 'Cucumber, tomatoes, red onion, olives, feta cheese, and oregano vinaigrette.',
        price: 11.99,
        imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop',
        categoryId: categories[3].id,
      },
      {
        name: 'Quinoa Power Bowl',
        description: 'Quinoa, kale, chickpeas, roasted sweet potato, avocado, and tahini dressing.',
        price: 13.99,
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
        categoryId: categories[3].id,
      },
    ],
  });

  const desserts = await prisma.food.createMany({
    data: [
      {
        name: 'Chocolate Lava Cake',
        description: 'Warm chocolate cake with molten center, vanilla ice cream, and berry compote.',
        price: 7.99,
        imageUrl: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400&h=300&fit=crop',
        categoryId: categories[4].id,
      },
      {
        name: 'New York Cheesecake',
        description: 'Creamy cheesecake with graham cracker crust and strawberry topping.',
        price: 6.99,
        imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=300&fit=crop',
        categoryId: categories[4].id,
      },
      {
        name: 'Tiramisu',
        description: 'Classic Italian dessert with espresso-soaked ladyfingers and mascarpone cream.',
        price: 7.99,
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop',
        categoryId: categories[4].id,
      },
    ],
  });

  const drinks = await prisma.food.createMany({
    data: [
      {
        name: 'Fresh Lemonade',
        description: 'Freshly squeezed lemons with a hint of mint.',
        price: 3.99,
        imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&h=300&fit=crop',
        categoryId: categories[5].id,
      },
      {
        name: 'Iced Coffee',
        description: 'Cold brew coffee with milk and vanilla syrup.',
        price: 4.99,
        imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&h=300&fit=crop',
        categoryId: categories[5].id,
      },
      {
        name: 'Mango Smoothie',
        description: 'Blended mango, banana, yogurt, and honey.',
        price: 5.99,
        imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400&h=300&fit=crop',
        categoryId: categories[5].id,
      },
      {
        name: 'Sparkling Water',
        description: 'Premium sparkling mineral water.',
        price: 2.99,
        imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop',
        categoryId: categories[5].id,
      },
    ],
  });

  console.log('Foods created:', {
    burgers: burgers.count,
    pizzas: pizzas.count,
    asian: asian.count,
    salads: salads.count,
    desserts: desserts.count,
    drinks: drinks.count,
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });