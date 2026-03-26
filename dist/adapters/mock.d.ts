import { TIBCOAdapter, ConnectOptions, Message, QueueInfo, TopicInfo, BrokerStatus } from './base.js';
export declare class MockAdapter implements TIBCOAdapter {
    readonly product: 'ems' | 'ftl' | 'rv';
    private connected;
    private connOpts;
    private queues;
    private topics;
    private rvSubjects;
    constructor(product: 'ems' | 'ftl' | 'rv');
    connect(opts: ConnectOptions): Promise<void>;
    disconnect(): Promise<void>;
    sendMessage(msg: Message): Promise<string>;
    receiveMessage(queue: string, _options?: {
        timeout?: number;
    }): Promise<Message | null>;
    browseQueue(queue: string, options?: {
        maxMessages?: number;
    }): Promise<Message[]>;
    listQueues(): Promise<QueueInfo[]>;
    listTopics(): Promise<TopicInfo[]>;
    getStatus(): Promise<BrokerStatus>;
    createQueue(name: string): Promise<void>;
    createTopic(name: string): Promise<void>;
    deleteQueue(name: string): Promise<void>;
    purgeQueue(name: string): Promise<void>;
    getRealmStatus(): Promise<{
        name: string;
        endpoints: number;
        connections: number;
    }>;
    rvSend(subject: string, body: string): Promise<void>;
    rvListen(subject: string, callback: (msg: Message) => void): Promise<void>;
    private ensureConnected;
}
