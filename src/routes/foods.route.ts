/// <reference path="../@types/fastify.d.ts" />

import { type FastifyInstance, type FastifyRequest } from 'fastify'
import { z } from 'zod'
import { checkSessionIdExists } from '../middleware/check-session-id.js'
import { randomUUID } from 'node:crypto'
import { knex } from '../database.js'

interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: string
    session_id: string
    name: string
    email: string
    created_at: string
    updated_at: string
  }
}

export async function foodsRoutes(app: FastifyInstance) {
  app.post(
    '/',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const authRequest = request as AuthenticatedRequest

      const createFoodBodySchema = z.object({
        name: z.string(),
        description: z.string(),
        isOnDiet: z.boolean(),
        date: z.coerce.date(),
      })

      const { name, description, isOnDiet, date } = createFoodBodySchema.parse(
        request.body,
      )

      await knex('foods').insert({
        id: randomUUID(),
        name,
        description,
        is_on_diet: isOnDiet,
        date: date.getTime(),
        user_id: authRequest.user.id, // Sem o ?
      })

      return reply.status(201).send()
    },
  )

  app.get(
    '/',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const foods = await knex('foods')
        .where({ user_id: request.user?.id })
        .orderBy('date', 'desc')

      return reply.send({ foods })
    },
  )

  app.get(
    '/:foodId',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const paramsSchema = z.object({ foodId: z.string().uuid() })

      const { foodId } = paramsSchema.parse(request.params)

      const food = await knex('foods').where({ id: foodId }).first()

      if (!food) {
        return reply.status(404).send({ error: 'Food not found' })
      }

      return reply.send({ food })
    },
  )

  app.put(
    '/:foodId',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const paramsSchema = z.object({ foodId: z.string().uuid() })

      const { foodId } = paramsSchema.parse(request.params)

      const updateFoodBodySchema = z.object({
        name: z.string(),
        description: z.string(),
        isOnDiet: z.boolean(),
        date: z.coerce.date(),
      })

      const { name, description, isOnDiet, date } = updateFoodBodySchema.parse(
        request.body,
      )

      const food = await knex('foods').where({ id: foodId }).first()

      if (!food) {
        return reply.status(404).send({ error: 'Food not found' })
      }

      await knex('foods').where({ id: foodId }).update({
        name,
        description,
        is_on_diet: isOnDiet,
        date: date.getTime(),
      })

      return reply.status(204).send()
    },
  )

  app.delete(
    '/:foodId',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const paramsSchema = z.object({ foodId: z.string().uuid() })

      const { foodId } = paramsSchema.parse(request.params)

      const food = await knex('foods').where({ id: foodId }).first()

      if (!food) {
        return reply.status(404).send({ error: 'Food not found' })
      }

      await knex('foods').where({ id: foodId }).delete()

      return reply.status(204).send()
    },
  )

  app.get(
    '/metrics',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const totalFoodsOnDiet = await knex('foods')
        .where({ user_id: request.user?.id, is_on_diet: true })
        .count('id', { as: 'total' })
        .first()

      const totalFoodsOffDiet = await knex('foods')
        .where({ user_id: request.user?.id, is_on_diet: false })
        .count('id', { as: 'total' })
        .first()

      const totalFoods = await knex('foods')
        .where({ user_id: request.user?.id })
        .orderBy('date', 'desc')

      const { bestOnDietSequence } = totalFoods.reduce(
        (acc, food) => {
          if (food.is_on_diet) {
            acc.currentSequence += 1
          } else {
            acc.currentSequence = 0
          }

          if (acc.currentSequence > acc.bestOnDietSequence) {
            acc.bestOnDietSequence = acc.currentSequence
          }

          return acc
        },
        { bestOnDietSequence: 0, currentSequence: 0 },
      )

      return reply.send({
        totalFoods: totalFoods.length,
        totalFoodsOnDiet: totalFoodsOnDiet?.total,
        totalFoodsOffDiet: totalFoodsOffDiet?.total,
        bestOnDietSequence,
      })
    },
  )
}