import fastify from 'fastify'
import cookie from '@fastify/cookie'
import { usersRoutes } from './routes/users.route.js'
import { foodsRoutes } from './routes/foods.route.js'

export const app = fastify()

app.register(cookie)

app.register(usersRoutes, { prefix: 'users' })
app.register(foodsRoutes, { prefix: 'foods' })