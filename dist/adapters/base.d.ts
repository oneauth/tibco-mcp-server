export type TIBCOProduct = 'ems' | 'ftl' | 'rv';
export interface ConnectOptions {
    product: TIBCOProduct;
    host: string;
    port: number;
    username?: string;
    password?: string;
    /** Additional params (e.g. ssl, client_id) */
    params?: Record<string, string>;
}
export interface Message {
    messageId?: string;
    destination: string;
    body: string;
    properties?: Record<string, string>;
    timestamp?: string;
    correlationId?: string;
    replyTo?: string;
    type?: string;
    priority?: number;
}
export interface QueueInfo {
    name: string;
    pendingMessages?: number;
    consumers?: number;
    producers?: number;
}
export interface TopicInfo {
    name: string;
    consumers?: number;
    producers?: number;
}
export interface BrokerStatus {
    connected: boolean;
    product: TIBCOProduct;
    host: string;
    port: number;
    uptime?: string;
    version?: string;
}
export interface RealmStatus {
    name: string;
    endpoints: number;
    connections: number;
}
/** Adapter interface — each TIBCO product implements this */
export interface TIBCOAdapter {
    readonly product: TIBCOProduct;
    connect(opts: ConnectOptions): Promise<void>;
    disconnect(): Promise<void>;
    sendMessage(msg: Message): Promise<string>;
    receiveMessage(queue: string, options?: {
        timeout?: number;
    }): Promise<Message | null>;
    browseQueue(queue: string, options?: {
        maxMessages?: number;
    }): Promise<Message[]>;
    listQueues(): Promise<QueueInfo[]>;
    listTopics(): Promise<TopicInfo[]>;
    getStatus(): Promise<BrokerStatus>;
    createQueue?(name: string): Promise<void>;
    createTopic?(name: string): Promise<void>;
    deleteQueue?(name: string): Promise<void>;
    purgeQueue?(name: string): Promise<void>;
    getRealmStatus?(): Promise<RealmStatus>;
    rvSend?(subject: string, body: string): Promise<void>;
    rvListen?(subject: string, callback: (msg: Message) => void): Promise<void>;
}
