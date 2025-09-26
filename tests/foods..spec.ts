import { it, beforeAll, afterAll, describe, expect, beforeEach } from 'vitest';
import { execSync } from 'child_process'
import request from 'supertest'
import { app } from '../src/app'

describe('Foods routes', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    execSync('npm run knex migrate:rollback --all')
    execSync('npm run knex migrate:latest')
  })

  it('should be able to create a new food', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(201)
  })

  it('should be able to list all foods from a user', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []
    
    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(201)

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Lunch',
        description: "It's a lunch",
        isOnDiet: true,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day after
      })
      .expect(201)

    const foodsResponse = await request(app.server)
      .get('/foods')
      .set('Cookie', cookies)
      .expect(200)

    expect(foodsResponse.body.foods).toHaveLength(2)

    // This validate if the order is correct
    expect(foodsResponse.body.foods[0].name).toBe('Lunch')
    expect(foodsResponse.body.foods[1].name).toBe('Breakfast')
  })

  it('should be able to show a single food', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(201)

    const foodsResponse = await request(app.server)
      .get('/foods')
      .set('Cookie', cookies)
      .expect(200)

    const foodId = foodsResponse.body.foods[0].id

    const foodResponse = await request(app.server)
      .get(`/foods/${foodId}`)
      .set('Cookie', cookies)
      .expect(200)

    expect(foodResponse.body).toEqual({
      food: expect.objectContaining({
        name: 'Breakfast',
        description: "It's a breakfast",
        is_on_diet: 1,
        date: expect.any(Number),
      }),
    })
  })

  it('should be able to update a food from a user', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(201)

    const foodsResponse = await request(app.server)
      .get('/foods')
      .set('Cookie', cookies)
      .expect(200)

    const foodId = foodsResponse.body.foods[0].id

    await request(app.server)
      .put(`/foods/${foodId}`)
      .set('Cookie', cookies)
      .send({
        name: 'Dinner',
        description: "It's a dinner",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(204)
  })

  it('should be able to delete a food from a user', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date(),
      })
      .expect(201)

    const foodsResponse = await request(app.server)
      .get('/foods')
      .set('Cookie', cookies)
      .expect(200)

    const foodId = foodsResponse.body.foods[0].id

    await request(app.server)
      .delete(`/foods/${foodId}`)
      .set('Cookie', cookies)
      .expect(204)
  })

  it('should be able to get metrics from a user', async () => {
    const userResponse = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'johndoe@gmail.com' })
      .expect(201)

    const cookies = userResponse.get('Set-Cookie') || []
    
    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date('2021-01-01T08:00:00'),
      })
      .expect(201)

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Lunch',
        description: "It's a lunch",
        isOnDiet: false,
        date: new Date('2021-01-01T12:00:00'),
      })
      .expect(201)

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Snack',
        description: "It's a snack",
        isOnDiet: true,
        date: new Date('2021-01-01T15:00:00'),
      })
      .expect(201)

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Dinner',
        description: "It's a dinner",
        isOnDiet: true,
        date: new Date('2021-01-01T20:00:00'),
      })

    await request(app.server)
      .post('/foods')
      .set('Cookie', cookies)
      .send({
        name: 'Breakfast',
        description: "It's a breakfast",
        isOnDiet: true,
        date: new Date('2021-01-02T08:00:00'),
      })

    const metricsResponse = await request(app.server)
      .get('/foods/metrics')
      .set('Cookie', cookies)
      .expect(200)

    expect(metricsResponse.body).toEqual({
      totalFoods: 5,
      totalFoodsOnDiet: 4,
      totalFoodsOffDiet: 1,
      bestOnDietSequence: 3,
    })
  })
})