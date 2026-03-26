export class MockAdapter {
    product;
    connected = false;
    connOpts = null;
    queues = new Map();
    topics = new Map();
    rvSubjects = new Map();
    constructor(product) {
        this.product = product;
    }
    async connect(opts) {
        this.connOpts = opts;
        this.connected = true;
    }
    async disconnect() {
        this.connected = false;
        this.connOpts = null;
    }
    async sendMessage(msg) {
        this.ensureConnected();
        const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const stored = { ...msg, messageId: id, timestamp: new Date().toISOString() };
        if (this.queues.has(msg.destination)) {
            this.queues.get(msg.destination).push(stored);
        }
        else if (msg.destination.startsWith('topic:')) {
            const topic = msg.destination.slice(6);
            if (!this.topics.has(topic))
                this.topics.set(topic, []);
            this.topics.get(topic).push(stored);
        }
        else {
            if (!this.queues.has(msg.destination))
                this.queues.set(msg.destination, []);
            this.queues.get(msg.destination).push(stored);
        }
        return id;
    }
    async receiveMessage(queue, _options) {
        this.ensureConnected();
        const msgs = this.queues.get(queue);
        if (!msgs || msgs.length === 0)
            return null;
        return msgs.shift();
    }
    async browseQueue(queue, options) {
        this.ensureConnected();
        const msgs = this.queues.get(queue);
        if (!msgs)
            return [];
        return msgs.slice(0, options?.maxMessages ?? 100);
    }
    async listQueues() {
        this.ensureConnected();
        const result = [];
        for (const [name, msgs] of this.queues) {
            result.push({ name, pendingMessages: msgs.length, consumers: 0, producers: 0 });
        }
        return result;
    }
    async listTopics() {
        this.ensureConnected();
        const result = [];
        for (const [name] of this.topics) {
            result.push({ name, consumers: 0, producers: 0 });
        }
        return result;
    }
    async getStatus() {
        return {
            connected: this.connected,
            product: this.product,
            host: this.connOpts?.host ?? 'unknown',
            port: this.connOpts?.port ?? 0,
            uptime: '0d 0h 0m',
            version: 'mock-1.0.0',
        };
    }
    // EMS-specific
    async createQueue(name) {
        this.ensureConnected();
        if (!this.queues.has(name))
            this.queues.set(name, []);
    }
    async createTopic(name) {
        this.ensureConnected();
        if (!this.topics.has(name))
            this.topics.set(name, []);
    }
    async deleteQueue(name) {
        this.ensureConnected();
        this.queues.delete(name);
    }
    async purgeQueue(name) {
        this.ensureConnected();
        const q = this.queues.get(name);
        if (q)
            q.length = 0;
    }
    // FTL-specific
    async getRealmStatus() {
        this.ensureConnected();
        return { name: 'mock-realm', endpoints: 1, connections: 1 };
    }
    // RV-specific
    async rvSend(subject, body) {
        this.ensureConnected();
        if (!this.rvSubjects.has(subject))
            this.rvSubjects.set(subject, []);
        this.rvSubjects.get(subject).push({
            destination: subject, body,
            messageId: `rv-${Date.now()}`,
            timestamp: new Date().toISOString(),
        });
    }
    async rvListen(subject, callback) {
        this.ensureConnected();
        // In mock mode, deliver any existing messages immediately
        const msgs = this.rvSubjects.get(subject) ?? [];
        for (const msg of msgs)
            callback(msg);
    }
    ensureConnected() {
        if (!this.connected)
            throw new Error(`Not connected to ${this.product.toUpperCase()}`);
    }
}
