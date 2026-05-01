import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { EventsService } from './events.service';
import { ApiposEvents, EventStatus } from './entities/apipos-events.entity';
import { ApiposWebhookEndpoints } from './entities/apipos-webhook-endpoints.entity';
import { createHmac } from 'crypto';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const mockEndpoint = (overrides: Partial<ApiposWebhookEndpoints> = {}): ApiposWebhookEndpoints =>
  ({
    id: 'ep-1',
    url: 'http://localhost:9999/webhook',
    secret: 'test-secret-32-chars-long-enough',
    eventTypes: ['*'],
    description: 'Test endpoint',
    isActive: true,
    lastSuccessAt: null,
    lastFailureAt: null,
    consecutiveFailures: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as ApiposWebhookEndpoints);

const mockEvent = (overrides: Partial<ApiposEvents> = {}): ApiposEvents =>
  ({
    id: 'ev-1',
    type: 'order.created',
    payload: { id: 'order-1', ma_don: 'ORD-0001', tong_thanh_toan: 85000 },
    status: EventStatus.PENDING,
    retryCount: 0,
    errorMessage: null,
    licenseId: null,
    createdAt: new Date(),
    processedAt: null,
    ...overrides,
  } as ApiposEvents);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockRepo = <T extends object>(overrides: Partial<Repository<T>> = {}): jest.Mocked<Repository<T>> =>
  ({
    findOne: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    create: jest.fn((data: any) => data),
    update: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    }),
    ...overrides,
  } as unknown as jest.Mocked<Repository<T>>);

// ─── Capture calls đến fetch (global mock) ────────────────────────────────────

let fetchMock: jest.Mock;

describe('EventsService', () => {
  let service: EventsService;
  let eventsRepo: jest.Mocked<Repository<ApiposEvents>>;
  let endpointRepo: jest.Mocked<Repository<ApiposWebhookEndpoints>>;

  beforeEach(async () => {
    eventsRepo = mockRepo<ApiposEvents>();
    endpointRepo = mockRepo<ApiposWebhookEndpoints>();

    // Mock global fetch
    fetchMock = jest.fn();
    global.fetch = fetchMock;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: getRepositoryToken(ApiposEvents), useValue: eventsRepo },
        { provide: getRepositoryToken(ApiposWebhookEndpoints), useValue: endpointRepo },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ─── Test 1: order.created → webhook nhận đúng payload + signature ────────

  it('Test 1: emit order.created → payload đúng + HMAC signature verify pass', async () => {
    const ep = mockEndpoint();
    const event = mockEvent();

    eventsRepo.find
      .mockResolvedValueOnce([event]) // PENDING events
      .mockResolvedValueOnce([]);      // FAILED events (qb mock returns [])

    eventsRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    } as any);

    endpointRepo.find.mockResolvedValue([ep]);
    eventsRepo.update.mockResolvedValue({} as any);
    endpointRepo.update.mockResolvedValue({} as any);
    endpointRepo.findOne.mockResolvedValue(ep);
    endpointRepo.increment = jest.fn().mockResolvedValue({} as any);

    // Capture payload được gửi đi
    let capturedBody: string | null = null;
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      capturedBody = init.body as string;
      return { ok: true, status: 200 };
    });

    await service.processOutbox();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(capturedBody).not.toBeNull();

    const parsed = JSON.parse(capturedBody!);
    expect(parsed.event).toBe('order.created');
    expect(parsed.timestamp).toBeDefined();
    expect(parsed.data).toEqual(event.payload);

    // Verify HMAC signature
    // Reconstruct body without signature field
    const { signature, ...bodyWithoutSig } = parsed;
    const expectedSig = createHmac('sha256', ep.secret)
      .update(JSON.stringify(bodyWithoutSig))
      .digest('hex');

    expect(signature).toBe(expectedSig);
  });

  // ─── Test 2: Webhook URL down → retry count tăng ─────────────────────────

  it('Test 2: webhook URL down → event status=FAILED, retryCount tăng', async () => {
    const ep = mockEndpoint();
    const event = mockEvent({ status: EventStatus.PENDING });

    eventsRepo.find
      .mockResolvedValueOnce([event])
      .mockResolvedValueOnce([]);

    eventsRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    } as any);

    endpointRepo.find.mockResolvedValue([ep]);
    endpointRepo.findOne.mockResolvedValue(ep);
    endpointRepo.update.mockResolvedValue({} as any);
    endpointRepo.increment = jest.fn().mockResolvedValue({} as any);
    eventsRepo.update.mockResolvedValue({} as any);

    // URL down → fetch fails
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await service.processOutbox();

    // Verify update FAILED với retryCount tăng
    expect(eventsRepo.update).toHaveBeenCalledWith(
      { id: event.id },
      expect.objectContaining({
        status: EventStatus.FAILED,
        retryCount: 1,
      }),
    );
  });

  // ─── Test 3: Webhook disabled → events không emit ────────────────────────

  it('Test 3: endpoint isActive=false → events bị SKIPPED', async () => {
    const ep = mockEndpoint({ isActive: false });
    const event = mockEvent();

    eventsRepo.find
      .mockResolvedValueOnce([event])
      .mockResolvedValueOnce([]);

    eventsRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    } as any);

    // Chỉ trả về endpoint inactive
    endpointRepo.find.mockResolvedValue([]); // active endpoints = rỗng
    eventsRepo.update.mockResolvedValue({} as any);

    await service.processOutbox();

    // Không có active endpoint → events SKIPPED
    expect(eventsRepo.update).toHaveBeenCalledTimes(1);
    const updateCall = eventsRepo.update.mock.calls[0];
    // updateCall[1] phải có status=SKIPPED
    expect(updateCall[1]).toMatchObject({ status: EventStatus.SKIPPED });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // ─── Test 4: Test fire mock event ────────────────────────────────────────

  it('Test 4: testWebhook → receiver nhận đúng event type', async () => {
    const ep = mockEndpoint();
    endpointRepo.findOne.mockResolvedValue(ep);

    fetchMock.mockResolvedValue({ ok: true, status: 200 });

    const result = await service.testWebhook(ep.id, { event_type: 'tax.threshold_warning' });

    expect(result.ok).toBe(true);
    expect(result.status).toBe(200);
    expect(result.ms).toBeGreaterThanOrEqual(0);

    // Kiểm tra event type đúng
    const callArgs = fetchMock.mock.calls[0];
    const body = JSON.parse(callArgs[1].body as string);
    expect(body.event).toBe('tax.threshold_warning');
  });

  // ─── Test bổ sung: deleteWebhook not found ────────────────────────────────

  it('deleteWebhook → NotFoundException nếu không tồn tại', async () => {
    endpointRepo.findOne.mockResolvedValue(null);
    await expect(service.deleteWebhook('nonexistent-id')).rejects.toThrow(NotFoundException);
  });

  // ─── Test bổ sung: createWebhook → trả về plaintext_secret ──────────────

  it('createWebhook → trả về secret plaintext + url đúng', async () => {
    const ep = mockEndpoint();
    endpointRepo.save.mockResolvedValue(ep);

    const result = await service.createWebhook({
      url: 'http://localhost:9999/webhook',
      event_types: ['order.created'],
      description: 'Test',
    });

    expect(result.plaintext_secret).toBeDefined();
    expect(result.plaintext_secret).toHaveLength(64); // 32 bytes hex
  });
});
