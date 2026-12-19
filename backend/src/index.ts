import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import net from 'net';
import { writeFileSync } from 'fs';

require('dotenv').config();

const app = express();
const prisma = new PrismaClient();

app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json());

// Validation schemas
const createOrderSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  phone: z.string().min(1, 'Phone is required'),
  address: z.string().min(1, 'Address is required'),
  items: z.array(z.object({
    foodId: z.string(),
    quantity: z.number().int().positive(),
  })).min(1, 'At least one item is required'),
});

const createFoodSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  imageUrl: z.string().url(),
  categoryId: z.string(),
});

const updateFoodSchema = createFoodSchema.partial();

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PREPARING', 'DELIVERED', 'CANCELLED']),
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: 'Validation error', details: err.errors });
  }
  res.status(500).json({ error: 'Internal server error' });
});

// PUBLIC API ROUTES

// GET /api/foods - Get all foods with category info
app.get('/api/foods', async (req: Request, res: Response) => {
  try {
    const foods = await prisma.food.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch foods' });
  }
});

// GET /api/categories - Get all categories
app.get('/api/categories', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST /api/orders - Create new order
app.post('/api/orders', async (req: Request, res: Response) => {
  try {
    const data = createOrderSchema.parse(req.body);

    // Fetch food items from database to calculate total
    const foodIds = data.items.map(item => item.foodId);
    const foods = await prisma.food.findMany({
      where: { id: { in: foodIds } },
    });

    if (foods.length !== foodIds.length) {
      return res.status(400).json({ error: 'One or more food items not found' });
    }

    // Calculate total using database prices
    let total = 0;
    const orderItems = data.items.map(item => {
      const food = foods.find(f => f.id === item.foodId)!;
      const itemTotal = food.price * item.quantity;
      total += itemTotal;
      return {
        foodId: item.foodId,
        quantity: item.quantity,
        price: food.price,
      };
    });

    // Create order with items
    const order = await prisma.order.create({
      data: {
        customerName: data.customerName,
        phone: data.phone,
        address: data.address,
        total,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: { food: true },
        },
      },
    });

    res.status(201).json(order);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// GET /api/orders - Get all orders (for customer order history)
app.get('/api/orders', async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: { food: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// ADMIN API ROUTES

// GET /api/admin/foods - Get all foods for admin
app.get('/api/admin/foods', async (req: Request, res: Response) => {
  try {
    const foods = await prisma.food.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch foods' });
  }
});

// POST /api/admin/foods - Create food item
app.post('/api/admin/foods', async (req: Request, res: Response) => {
  try {
    const data = createFoodSchema.parse(req.body);

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return res.status(400).json({ error: 'Category not found' });
    }

    const food = await prisma.food.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl,
        categoryId: data.categoryId,
      },
      include: { category: true },
    });

    res.status(201).json(food);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to create food' });
  }
});

// PUT /api/admin/foods/:id - Update food item
app.put('/api/admin/foods/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateFoodSchema.parse(req.body);

    if (data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: data.categoryId },
      });
      if (!category) {
        return res.status(400).json({ error: 'Category not found' });
      }
    }

    const food = await prisma.food.update({
      where: { id },
      data,
      include: { category: true },
    });

    res.json(food);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to update food' });
  }
});

// DELETE /api/admin/foods/:id - Delete food item
app.delete('/api/admin/foods/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.food.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete food' });
  }
});

// GET /api/admin/orders - Get all orders for admin
app.get('/api/admin/orders', async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: { food: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// PUT /api/admin/orders/:id/status - Update order status
app.put('/api/admin/orders/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateOrderStatusSchema.parse(req.body);

    const order = await prisma.order.update({
      where: { id },
      data: { status: data.status },
      include: {
        items: {
          include: { food: true },
        },
      },
    });

    res.json(order);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const preferredPort = Number(process.env.PORT) || 8000;

/**
 * Probes ports starting at `preferredPort` until a free one is found.
 * Binds a temporary server to each candidate; on EADDRINUSE it tries the next.
 * Never silently falls back to a random port.
 */
function findAvailablePort(preferred: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = (port: number) => {
      const server = net.createServer();
      server.unref();
      server.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          probe(port + 1);
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => {
        const actual = (server.address() as net.AddressInfo).port;
        server.close(() => resolve(actual));
      });
    };
    probe(preferred);
  });
}

findAvailablePort(preferredPort)
  .then((port) => {
    // Persist the actual port so the frontend can reach the backend
    // even when the preferred port was occupied and a fallback was used.
    try {
      writeFileSync('./.port', String(port));
    } catch {
      // Non-fatal: the port is still logged and usable.
    }

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to find an available port:', err);
    process.exit(1);
  });

export { app, prisma };