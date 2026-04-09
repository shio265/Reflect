import cluster from 'node:cluster'
import os from 'node:os'
import process from 'node:process'

const availableCores = os.availableParallelism()
const configuredCores = Number(process.env.CPU_CORE)
const maxCore = Number.isInteger(configuredCores) && configuredCores > 0
	? Math.min(configuredCores, availableCores)
	: availableCores

if (cluster.isPrimary) {
	let onlineWorkers = 0
	let serverAddress: { hostname: string; port: number } | null = null

	const logReady = () => {
		if (onlineWorkers === maxCore && serverAddress) {
			console.log(`🦊 Elysia is running at ${serverAddress.hostname}:${serverAddress.port} with ${maxCore} workers`)
		}
	}

	cluster.on('online', (worker) => {
		console.log(`Worker ${worker.process.pid} started`)
		onlineWorkers += 1
		logReady()
	})

	cluster.on('message', (_worker, message: unknown) => {
		if (
			typeof message === 'object' &&
			message !== null &&
			'type' in message &&
			message.type === 'server:listening' &&
			'hostname' in message &&
			'port' in message
		) {
			serverAddress = {
				hostname: String(message.hostname),
				port: Number(message.port)
			}
			logReady()
		}
	})

	for (let i = 0; i < maxCore; i++)
    	cluster.fork()
} else {
	await import('./server')
}