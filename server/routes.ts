import { Router } from 'express';
import { 
  isMongoConnected, 
  MongoProduct, 
  MongoInvoice, 
  fallbackData, 
  saveFallbackData 
} from './db';

const router = Router();

// 1. Get database connectivity state
router.get('/sys/status', (req, res) => {
  res.json({
    connected: isMongoConnected,
    mode: isMongoConnected ? 'Mongoose Atlas' : 'Local JSON File DB Mode',
    timestamp: new Date().toISOString()
  });
});

// 2. Fetch all products
router.get('/products', async (req, res) => {
  try {
    if (isMongoConnected) {
      const products = await (MongoProduct as any).find({});
      return res.json(products);
    } else {
      return res.json(fallbackData.products);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Create active product
router.post('/products', async (req, res) => {
  try {
    const rawProd = req.body;
    // Generate simple ID if missing
    if (!rawProd.id) {
      rawProd.id = 'prod-' + Date.now();
    }
    // Set default visual rating elements
    rawProd.rating = rawProd.rating || 4.7;
    rawProd.reviewsCount = rawProd.reviewsCount || Math.floor(10 + Math.random() * 90);

    if (isMongoConnected) {
      const dbProd = new MongoProduct(rawProd);
      await dbProd.save();
      return res.status(201).json(dbProd);
    } else {
      fallbackData.products.push(rawProd);
      saveFallbackData();
      return res.status(201).json(rawProd);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Update product details (e.g., editing, toggling stock)
router.put('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const updateFields = req.body;

    if (isMongoConnected) {
      const updated = await (MongoProduct as any).findOneAndUpdate({ id } as any, updateFields, { new: true });
      if (!updated) {
        return res.status(404).json({ error: 'Product not found' });
      }
      return res.json(updated);
    } else {
      const index = fallbackData.products.findIndex((p) => p.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Product not found' });
      }
      fallbackData.products[index] = { ...fallbackData.products[index], ...updateFields };
      saveFallbackData();
      return res.json(fallbackData.products[index]);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Delete specific product
router.delete('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;

    if (isMongoConnected) {
      const deleted = await (MongoProduct as any).findOneAndDelete({ id } as any);
      if (!deleted) {
        return res.status(404).json({ error: 'Product not found' });
      }
      return res.json({ success: true, message: 'Deleted from MongoDB' });
    } else {
      const index = fallbackData.products.findIndex((p) => p.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Product not found' });
      }
      fallbackData.products.splice(index, 1);
      saveFallbackData();
      return res.json({ success: true, message: 'Deleted from Fallback JSON DB' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Fetch all invoices / orders
router.get('/orders', async (req, res) => {
  try {
    if (isMongoConnected) {
      const orders = await (MongoInvoice as any).find({}).sort({ date: -1 });
      return res.json(orders);
    } else {
      // sort latest first
      const sorted = [...fallbackData.invoices].reverse();
      return res.json(sorted);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Post new single order invoice
router.post('/orders', async (req, res) => {
  try {
    const orderData = req.body;
    if (!orderData.orderId) {
      orderData.orderId = 'ORD' + Math.floor(10000000 + Math.random() * 90000000);
    }

    if (isMongoConnected) {
      const dbInvoice = new MongoInvoice(orderData);
      await dbInvoice.save();
      return res.status(201).json(dbInvoice);
    } else {
      fallbackData.invoices.push(orderData);
      saveFallbackData();
      return res.status(201).json(orderData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Update order delivery / payment status
router.put('/orders/:orderId', async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { paymentStatus, estimatedDeliveryDate } = req.body;

    if (isMongoConnected) {
      const updated = await (MongoInvoice as any).findOneAndUpdate(
        { orderId } as any,
        { paymentStatus, estimatedDeliveryDate },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ error: 'Order not found' });
      }
      return res.json(updated);
    } else {
      const index = fallbackData.invoices.findIndex((o) => o.orderId === orderId);
      if (index === -1) {
        return res.status(404).json({ error: 'Order not found' });
      }
      fallbackData.invoices[index] = {
        ...fallbackData.invoices[index],
        paymentStatus,
        estimatedDeliveryDate
      };
      saveFallbackData();
      return res.json(fallbackData.invoices[index]);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
