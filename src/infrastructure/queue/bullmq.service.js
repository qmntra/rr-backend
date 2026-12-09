import { Queue, Worker } from "bullmq";

import { getBullMqConnectionOptions } from "../../config/bullmq.config.js";
import { BULLMQ_PREFIX } from "../../config/env.config.js";

//* Shared Redis readiness and failed-start cleanup
const waitForRedisConnection = async resource => {
    let timeout;
    try {
        await Promise.race([
            resource.waitUntilReady(),
            new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("BullMQ could not connect to Redis.")), 10000); })
        ]);
        return resource;
    } catch (error) {
        if (resource instanceof Worker) await resource.close(true);
        else {
            await resource.disconnect();
            await resource.close();
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
};

//* Queue setup
const createQueue = async (name, options = {}) => {
    if (!BULLMQ_PREFIX) throw new Error("BULLMQ_PREFIX is required.");
    const queue = new Queue(name, { ...options, prefix: BULLMQ_PREFIX, connection: getBullMqConnectionOptions() });
    queue.on("error", error => console.error(`[BullMQ queue ${name}]`, error.code || error.name));
    return waitForRedisConnection(queue);
};

//* Worker setup
const createWorker = async (name, processor, options = {}) => {
    if (!BULLMQ_PREFIX) throw new Error("BULLMQ_PREFIX is required.");
    const worker = new Worker(name, processor, {
        ...options, autorun: false, prefix: BULLMQ_PREFIX,
        connection: getBullMqConnectionOptions({ worker: true })
    });
    worker.on("error", error => console.error(`[BullMQ worker ${name}]`, error.code || error.name));
    return waitForRedisConnection(worker);
};

const BullmqService = { createQueue, createWorker };

export default BullmqService;
