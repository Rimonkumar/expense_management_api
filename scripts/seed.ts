import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

async function seed() {
  try {
    console.log('--- Seeding Data ---');
    
    // 1. Register User
    const user = { name: 'Seed User', email: `seed-${Date.now()}@example.com`, password: 'password123' };
    await axios.post(`${BASE_URL}/auth/register`, user);
    const login = await axios.post(`${BASE_URL}/auth/login`, { email: user.email, password: user.password });
    const token = login.data.result.access_token;
    
    const config = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Create Categories
    const categories = ['Food', 'Rent', 'Transport', 'Entertainment'];
    const catIds: string[] = [];
    for (const cat of categories) {
      const res = await axios.post(`${BASE_URL}/categories`, { name: cat }, config);
      catIds.push(res.data.result._id);
    }

    // 3. Create Budget
    await axios.post(`${BASE_URL}/budgets`, { month: '2024-04', limit: 10000 }, config);

    // 4. Create Expenses
    const expenses = [
      { title: 'Lunch', amount: 500, categoryId: catIds[0], date: '2024-04-01' },
      { title: 'Office Rent', amount: 8000, categoryId: catIds[1], date: '2024-04-05' },
      { title: 'Bus Fare', amount: 200, categoryId: catIds[2], date: '2024-04-10' },
    ];
    for (const exp of expenses) {
      await axios.post(`${BASE_URL}/expenses`, exp, config);
    }

    console.log('Seeding completed successfully!');
    console.log(`Email: ${user.email} | Password: ${user.password}`);
  } catch (error) {
    console.error('Seeding failed:', error.response?.data || error.message);
  }
}

seed();
