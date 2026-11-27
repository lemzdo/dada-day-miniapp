'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const previousNodeEnv = process.env.NODE_ENV;
process.env.NODE_ENV = 'test';
const generateOutfit = require('./index.js');
if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = previousNodeEnv;

const { getSavedSnapshotDefaultCopy } = require('../../src/utils/recommendationCopyContract.js');
const projectSavedOutfitListItem = generateOutfit.__test?.projectSavedOutfitListItem;

const MAX_CLOUD_RESPONSE_BYTES = 1024 * 1024;
const MAX_SAVED_OUTFIT_LIST_RESPONSE_BYTES = 768 * 1024;
const COPY_CONTRACT_VERSION = 'recommendation-copy-contract-v8';
const VOICE_BANK_VERSION = 'xiaoda-fixed-claim-catalog-v2';

function defaultCopyContract(overrides = {}) {
  return {
    copyContractVersion: COPY_CONTRACT_VERSION,
    voiceBankVersion: VOICE_BANK_VERSION,
    gateResult: 'PASS',
    copyDisplay: 'visible',
    todayReason: '这套搭配适合今天的天气与出行场景。',
    riskFlags: [],
    naturalnessGateVersion: 'copy-naturalness-gate-v3',
    naturalnessGateResult: 'PASS',
    naturalnessRiskFlags: [],
    structuralNaturalnessResult: 'PASS',
    structuralNaturalnessRiskFlags: [],
    xiaodaStyleInsight: {
      version: 'xiaoda-style-insight-v3',
      headline: '轻松利落',
      diagnosticPayload: 'x'.repeat(18_000),
    },
    todayCopyProvenance: { source: 'validated_fixture' },
    detailExplanation: '',
    verboseGateTrace: 'x'.repeat(18_000),
    ...overrides,
  };
}

function makeSavedRow(index, kind, copyContract = defaultCopyContract()) {
  const cardItems = Array.from({ length: 4 }, (_, itemIndex) => ({
    clothingId: `clothing-${index}-${itemIndex}`,
    category: itemIndex === 0 ? 'top' : itemIndex === 1 ? 'bottom' : 'accessory',
    subcategory: `单品${itemIndex + 1}`,
    imageUrl: `https://cdn.example.test/clothes/${index}-${itemIndex}/image.webp`,
    displayImageUrl: `https://cdn.example.test/clothes/${index}-${itemIndex}/display.webp`,
    thumbnailUrl: `https://cdn.example.test/clothes/${index}-${itemIndex}/thumb.webp`,
    colorPalette: [{ name: itemIndex === 0 ? '米白' : '蓝色', hex: '#D8D0C0' }],
    isDeleted: false,
  }));

  return {
    id: `${kind}-id-${index}`,
    _id: `${kind}-storage-id-${index}`,
    outfitId: `canonical-outfit-${index}`,
    outfitKey: `outfit-key-${index}`,
    outfitKind: kind,
    favoriteOutfitId: kind === 'favorite' ? `${kind}-id-${index}` : undefined,
    historyId: kind === 'history' ? `${kind}-id-${index}` : undefined,
    todayHistoryId: kind === 'history' ? `today-history-${index}` : undefined,
    sourceFavoriteOutfitId: kind === 'history' ? `source-favorite-${index}` : undefined,
    clothingIds: cardItems.map((item) => item.clothingId),
    status: kind === 'favorite' ? 'saved' : 'worn',
    isFavorite: kind === 'favorite',
    isWornToday: kind === 'history',
    title: `今日搭配 ${index}`,
    displayTitle: `今日搭配 ${index}`,
    targetDate: '2026-11-27',
    wornAt: kind === 'history' ? '2026-11-27T08:00:00.000Z' : undefined,
    weatherSnapshot: { weather: '晴', temp: 18, humidity: 45 },
    weatherMode: 'live',
    scores: { total: 87, comfort: 90, style: 84 },
    styleTags: ['通勤', '简约'],
    items: cardItems,
    copyContractVersion: COPY_CONTRACT_VERSION,
    voiceBankVersion: VOICE_BANK_VERSION,
    copyContract,
    presentationPlan: { serializedDetail: 'x'.repeat(22_000) },
    contentPlan: { fullReasoningAndLayout: 'x'.repeat(22_000) },
    xiaodaStyleInsight: { proseAndEvidence: 'x'.repeat(18_000) },
    eligibility: { diagnosticTrace: 'x'.repeat(18_000) },
    eligibilityReason: { completeEvidencePayload: 'x'.repeat(18_000) },
  };
}

function projectList(rows) {
  assert.equal(typeof projectSavedOutfitListItem, 'function',
    'generateOutfit should expose __test.projectSavedOutfitListItem');
  return rows.map((row) => projectSavedOutfitListItem(row));
}

function serializedResponseBytes(list, kind) {
  return Buffer.byteLength(JSON.stringify({
    code: 0,
    data: {
      list,
      page: 1,
      pageSize: 50,
      hasMore: false,
      pagination: { total: 50, page: 1, pageSize: 50, totalPages: 1 },
      kind,
    },
    message: '',
  }), 'utf8');
}

test('favorite and history list projections keep 50 normal cards within the 768 KiB response budget', () => {
  for (const kind of ['favorite', 'history']) {
    const sourceRows = Array.from({ length: 50 }, (_, index) => makeSavedRow(index, kind));
    const sourceBytes = Buffer.byteLength(JSON.stringify(sourceRows), 'utf8');
    const projected = projectList(sourceRows);
    const responseBytes = serializedResponseBytes(projected, kind);

    assert.ok(sourceBytes > MAX_CLOUD_RESPONSE_BYTES, `${kind} fixture must exercise oversized source rows`);
    assert.equal(projected.length, 50, `${kind} projection must retain all page rows`);
    assert.ok(responseBytes < MAX_SAVED_OUTFIT_LIST_RESPONSE_BYTES,
      `${kind} response should be below the 768 KiB list budget (was ${responseBytes} bytes)`);
    assert.ok(responseBytes < MAX_CLOUD_RESPONSE_BYTES,
      `${kind} response should also be below the 1 MiB CloudBase limit`);
  }
});

test('saved list projection preserves identity, visible card data, weather, scores, styles, and state', () => {
  for (const kind of ['favorite', 'history']) {
    const source = makeSavedRow(7, kind);
    const projected = projectSavedOutfitListItem(source);

    assert.equal(projected.id, source.id);
    assert.equal(projected.outfitId, source.outfitId);
    assert.equal(projected.outfitKey, source.outfitKey);
    assert.equal(projected.outfitKind, kind);
    assert.deepEqual(projected.clothingIds, source.clothingIds);
    assert.equal(projected.favoriteOutfitId, source.favoriteOutfitId);
    assert.equal(projected.historyId, source.historyId);
    assert.equal(projected.todayHistoryId, source.todayHistoryId);
    assert.equal(projected.sourceFavoriteOutfitId, source.sourceFavoriteOutfitId);
    assert.equal(projected.title, source.title);
    assert.equal(projected.displayTitle, source.displayTitle);
    assert.equal(projected.targetDate, source.targetDate);
    assert.equal(projected.weatherSnapshot.weather, source.weatherSnapshot.weather);
    assert.equal(projected.weatherSnapshot.temp, source.weatherSnapshot.temp);
    assert.equal(projected.weatherMode, source.weatherMode);
    assert.deepEqual(projected.scores, source.scores);
    assert.deepEqual(projected.styleTags, source.styleTags);
    assert.equal(projected.isFavorite, source.isFavorite);
    assert.equal(projected.isWornToday, source.isWornToday);
    for (const detailField of ['presentationPlan', 'contentPlan', 'xiaodaStyleInsight', 'eligibility', 'eligibilityReason']) {
      assert.equal(projected[detailField], undefined, `${detailField} should not leak into saved list cards`);
    }
    assert.equal(projected.items.length, 3, 'card items should be capped at the visible preview count');
    for (let index = 0; index < 3; index += 1) {
      assert.equal(projected.items[index].clothingId, source.items[index].clothingId);
      assert.equal(projected.items[index].category, source.items[index].category);
      assert.equal(projected.items[index].subcategory, source.items[index].subcategory);
      assert.equal(projected.items[index].imageUrl, source.items[index].thumbnailUrl);
      assert.deepEqual(projected.items[index].colorPalette, source.items[index].colorPalette);
    }
  }
});

test('oversized legacy thumbnail falls back to the bounded original image URL', () => {
  const source = makeSavedRow(8, 'favorite');
  const boundedOriginalUrl = 'https://cdn.example.test/clothes/8-0/original.webp';
  source.items[0].thumbnailUrl = `data:image/jpeg;base64,${'a'.repeat(5 * 1024)}`;
  source.items[0].imageUrl = boundedOriginalUrl;

  const projected = projectSavedOutfitListItem(source);

  assert.equal(projected.items[0].imageUrl, boundedOriginalUrl);
  assert.ok(Buffer.byteLength(projected.items[0].imageUrl, 'utf8') <= 4 * 1024);
});

test('compact copy contract keeps the real miniapp default-copy gate behavior', () => {
  const visible = projectSavedOutfitListItem(makeSavedRow(2, 'favorite'));
  assert.equal(getSavedSnapshotDefaultCopy(visible), '这套搭配适合今天的天气与出行场景。');
  assert.ok(Buffer.byteLength(JSON.stringify(visible.copyContract), 'utf8') < 4_000,
    'copyContract should retain only compact gate inputs and visible copy');
  assert.deepEqual(visible.copyContract.xiaodaStyleInsight, { version: 'xiaoda-style-insight-v3' });
  assert.equal(visible.copyContract.verboseGateTrace, undefined);

  const rejected = projectSavedOutfitListItem(makeSavedRow(3, 'favorite', defaultCopyContract({
    gateResult: 'REJECT',
    copyDisplay: 'hidden',
    riskFlags: ['COPY_EVIDENCE_INSUFFICIENT'],
  })));
  assert.equal(getSavedSnapshotDefaultCopy(rejected), '');

  const staleLegacy = projectSavedOutfitListItem(makeSavedRow(4, 'favorite', {
    todayReason: '旧版未经验证的默认文案',
    detailExplanation: '旧版详情文案',
    verboseGateTrace: 'x'.repeat(20_000),
  }));
  assert.equal(getSavedSnapshotDefaultCopy(staleLegacy), '');
  assert.equal(staleLegacy.todayReason, undefined);
  assert.equal(staleLegacy.detailExplanation, undefined);
});
