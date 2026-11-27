const MODULE_INIT_MONOTONIC_AT = process.hrtime.bigint();
const cloud = require('wx-server-sdk');
const crypto = require('crypto');
const { isDeepStrictEqual } = require('node:util');
const MODULE_LOADED_AT = Date.now();
const MODULE_INSTANCE_ID = crypto.randomBytes(4).toString('hex');
const SERVER_LEDGER_VERSION = 'generateOutfit-phase-ledger-v2';
const MAX_AI_COMMENT_PROVIDER_ATTEMPTS = 3;

const { attachAestheticEvaluation } = require('./services/aestheticCompatibility');
const {
  isRecommendationStylingShadowEnabled,
  runRecommendationStylingShadowV2Safely,
  RECOMMENDATION_STYLING_SHADOW_VERSION,
  buildShadowDiagnostics,
  buildShadowDistribution,
} = require('./services/recommendationStylingShadowV2');
const { buildRecommendationNarrativePlanV2 } = require('./services/recommendationNarrativePlanV2');
const {
  PRODUCTION_MODEL,
  PRODUCTION_PROMPT_VERSION,
  PRODUCTION_RENDERER_VERSION,
  buildProductionRendererEntry,
  consumeProductionRendererStream,
} = require('./services/recommendationVoiceRendererProductionV2');
const {
  acquireRecommendationCopyJob,
  ensureRecommendationCopyCollections,
  finishRecommendationCopyJob,
  markRecommendationCopyJobProgress,
  persistValidatedCanonicalCopy,
  prepareRecommendationCopyJob,
  readRecommendationCopyOverlay,
  resolveRecommendationCopyJobMisses,
  settleInteractiveRecommendationCopyJob,
} = require('./services/recommendationCopyProductionJobV2');
const { renderFirstCardCanonical } = require('./services/recommendationFirstCardRenderer');
const {
  buildRecommendationVoiceRendererExecution,
  runRecommendationVoiceRendererShadowV2Safely,
} = require('./services/recommendationVoiceRendererShadowV2');
const {
  applyCanonicalCopyToOutfit,
  assertRecommendationCanonicalCopiesV2,
  attachRecommendationCanonicalCopiesV2,
  buildFailedCanonicalCopy,
  buildMaterializedCanonicalCopy,
  buildRecommendationCanonicalCopyBatchV2,
  isRecommendationCanonicalCopyRuntimeV2Enabled,
  resolveCanonicalCopyForStorage,
} = require('./services/recommendationCanonicalCopyRuntimeV2');
const { applySnapshotAsset } = require('./services/garmentAssetAdapter');
const {
  createAiReviewServiceError,
  getAiReviewInternalErrorCode,
  getSafeAiReviewMessage,
  isAiReviewServiceError,
  mapAiReviewErrorCode,
} = require('./services/aiReviewErrorPolicy');
const {
  createAiRawSummary,
  createAiReviewDebug,
  logAiReviewDebug,
  toSafeAiReviewDebug,
  updateAiReviewDebug,
} = require('./services/aiReviewDebug');
const {
  buildAiReviewCacheDecision,
  isFallbackAiReview,
  isReusableAiReview,
} = require('./services/aiReviewCachePolicy');
const { buildStylistEvidenceV1 } = require('./services/stylistEvidence');
const {
  COPY_POLICY_VERSION,
  STYLIST_PROMPT_VERSION,
  STYLIST_REVIEW_VERSION,
  VOICE_POLICY_VERSION,
  buildStylistPromptV2,
  buildStylistReviewDocument,
  parseStylistExplanationJson,
  traceStylistExplanationValidationV2,
  toLegacyAiComment,
  validateStylistExplanationV2,
} = require('./services/stylistExplanationV2');
const { compileRecommendationLanguageV3 } = require('./services/recommendationLanguageV3');
const {
  FINALIZATION_MODES,
  finalizeAcceptedRecommendations,
  hasCurrentCopyContract,
} = require('./services/recommendationCopyFinalization');
const {
  getMissingRequiredFacts,
  getMissingRequiredRoles,
  getPartialRecommendationNotice,
  resolveRecommendationAvailability,
} = require('./services/recommendationAvailability');
const {
  normalizeDefaultCopyAtResponseBoundary,
} = require('./services/recommendationCopyRehydration');
const { COPY_CONTRACT_VERSION } = require('./services/recommendationCopyContract');
const {
  classifyLimitedReason,
} = require('./services/xiaodaVoiceBankV2');
const {
  mapAiReviewAtBoundary,
  resolveRealAiReviewSource,
} = require('./services/recommendationReviewProvenance');
const {
  createCompositionItemFacts,
} = require('./services/outfitCompositionV1');
const {
  hierarchicalOutfitSearch,
  selectDiversityReservoir,
} = require('./services/hierarchicalOutfitSearch');
const { buildOutfitCardViewModel } = require('./services/outfitCardViewModel');
const { compileRecommendationReasonsV2 } = require('./services/recommendationReasonV2');
const {
  projectHomeLightV2,
  projectBatchCoreV2,
  RUNTIME_VERSION: RECOMMENDATION_V2_RUNTIME_VERSION,
  SCHEMA_VERSION: RECOMMENDATION_V2_SCHEMA_VERSION,
} = require('./services/recommendationV2Projection');
const {
  persistRecommendationBatchV2,
  resolveV2BatchEnvelopeCard,
  stableReferenceId,
} = require('./services/recommendationV2BatchRepository');
const {
  applyWearabilityAndSceneEligibility,
  normalizeScene,
} = require('./services/sceneEligibilityV3');
const { buildItemFactsContext } = require('./services/itemFactsContext');
const {
  createCanonicalCandidateBatchSelector,
  createCandidateCore,
  hydrateCanonicalScore,
  materializeCanonicalCandidate,
  selectCanonicalCandidateBatch,
} = require('./services/canonicalCandidate');
const {
  cloneEligibilityReason,
  collectEligibilityReasonCandidates,
  ELIGIBILITY_REASON_CATALOG,
} = require('./services/recommendationEligibilityReason');
const { selectBatchEligibilityReasons } = require('./services/batchEligibilityReasonSelection');
const {
  buildQaAuditSummaries,
  fitEligibilityRejectionAuditToBudget,
  fitQaBatchAuditToBudget,
  QA_BATCH_AUDIT_VERSION,
  serializedBytes,
} = require('./services/qaBatchAudit');
const {
  buildCanonicalTitle,
  assertFinalPresentation,
  canonicalizeRecommendationBatch,
} = require('./services/recommendationPresentation');
const { PRESENTATION_FACT_MODEL_BUILD } = require('./services/presentationFactModel');
const {
  buildPresentationEvidence,
  isPresentationEvidenceMode,
  PRESENTATION_EVIDENCE_MAX_BYTES,
  PRESENTATION_EVIDENCE_VERSION,
  serializedBytes: serializedPresentationEvidenceBytes,
} = require('./services/presentationEvidence');
const {
  isRecommendationQaAuditEnabled,
} = require('./services/qaAuditControl');
const {
  AI_REVIEW_VERSION,
  CLOUD_BUILD_VERSION,
  REASON_CATALOG_VERSION,
  SCENE_EVIDENCE_FINGERPRINT,
  SCENE_EVIDENCE_VERSION,
} = require('./services/buildVersions');
const {
  getReasonSelectionDescriptor,
  hydrateCandidateCore,
  loadCandidatePool,
  tryPersistCandidatePool,
} = require('./services/candidatePool');
const {
  createCandidatePoolCacheFillPlan,
  decideCandidatePoolCacheFill,
} = require('./services/candidatePoolCachePolicy');
const {
  hasRealRecommendationWeather,
  normalizeRecommendationWeather,
  toWeatherSnapshot,
} = require('./services/recommendationWeatherMode');
const {
  assertRecommendationCountContract,
  assertReturnedCardCount,
  buildRecommendationCountContract,
  normalizeRequestedBatchSize,
} = require('./shared/countContract');
const {
  canPersistAiReviewAsReady,
  resolveAiReviewFailureSettlement,
} = require('./services/aiReviewSettlement');
const {
  SERVER_RESPONSE_DEADLINE_MS,
  runRecommendationOrchestrator,
} = require('./runtime/recommendationOrchestrator');
const { loadRecommendationInputSnapshot } = require('./runtime/inputSnapshotService');
const { resolveRecommendationCache } = require('./runtime/recommendationCacheCoordinator');
const { createRecommendationResult } = require('./runtime/recommendationResult');

const FIRST_CARD_VISIBLE_TARGET_MS = 3000;
const CLIENT_VISIBLE_RESERVE_MS = FIRST_CARD_VISIBLE_TARGET_MS - SERVER_RESPONSE_DEADLINE_MS;

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const MODULE_READY_MONOTONIC_AT = process.hrtime.bigint();
const DELETED_STATUS = 'deleted';

const RECOMMENDATION_OWNED_REFERENCE_FIELDS = [
  'title', 'clothingIds', 'outfitKey', 'snapshotItems', 'incomplete', 'deletedItemCount',
  'scene', 'targetDate', 'timeOfDay', 'weather', 'weatherSnapshot', 'weatherMode',
  'eligibility', 'eligibilityReason', 'scores', 'aestheticEvaluation', 'scoreExplanations',
  'generationType', 'source', 'recommendationBatchId', 'generatedAt', 'styleTags', 'reason',
  'reasoning', 'reasonVersion', 'presentationPlan', 'copyContract', 'copyContractVersion',
  'voiceBankVersion', 'selectedDifferentiator', 'contentPlan', 'canonicalRecommendationCopyV2',
  'recommendationVoiceMaterializationV2', 'recommendationContentHash', 'updatedAt',
];
const RECOMMENDATION_REFERENCE_VOLATILE_FIELDS = new Set([
  'recommendationBatchId', 'generatedAt', 'recommendationContentHash', 'updatedAt',
]);
const AI_REVIEW_COLLECTION = 'outfit_ai_reviews';
const AI_COMMENT_PROMPT_VERSION = STYLIST_PROMPT_VERSION;
const BAILIAN_BASE_URL = process.env.BAILIAN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const AI_COMMENT_PROVIDER = process.env.AI_COMMENT_PROVIDER || 'aliyun-bailian';
const AI_COMMENT_MODEL = process.env.XIAODA_AI_COMMENT_MODEL || 'qwen3.7-max';
const AI_COMMENT_TIMEOUT_MS = Number(
  process.env.XIAODA_AI_COMMENT_TIMEOUT_MS || process.env.AI_COMMENT_TIMEOUT_MS || 15000,
);
const AI_COMMENT_LEASE_TIMEOUT_MS = Math.max(AI_COMMENT_TIMEOUT_MS + 5000, 10000);
const AI_COMMENT_FORCE_COOLDOWN_MS = 5 * 1000;
const RECOMMENDATION_SCENE_LABELS = Object.freeze({
  home: '居家',
  work: '上班',
  date: '约会',
  sport: '运动',
});

const KNOWN_ACTIONS = new Set([
  'transport_probe', 'transport_probe_small', 'transport_probe_payload',
  'bootstrapRecommendationCopyStorageV2', 'materializeRecommendationCopyJobV2',
  'canonicalCopyOverlayV2', 'detailV2', 'favoriteV2', 'wearV2', 'detail',
  'renameOutfit', 'favorite', 'wear', 'list', 'saveFavoriteOutfit',
  'removeFavoriteOutfit', 'listFavoriteOutfits', 'addOutfitHistory',
  'listOutfitHistory', 'getAiComment', 'aiComment', 'materializeRecommendationCopyV2',
  'generate',
]);

function normalizeGenerateOutfitEvent(rawEvent) {
  if (!rawEvent || typeof rawEvent !== 'object') return { action: '__invalid_event_payload__' };
  const source = parseEventObject(rawEvent);
  if (!source) return { action: '__invalid_event_payload__' };
  if (source && typeof source.action === 'string') return source;
  // Some runtimes expose the SCF envelope instead of passing ClientContext
  // directly as the event. Accept these wrappers for compatibility.
  for (const candidate of [source?.ClientContext, source?.clientContext, source?.Payload, source?.payload, source?.body]) {
    if (candidate !== undefined && candidate !== null && !parseEventObject(candidate)) {
      return { action: '__invalid_event_payload__' };
    }
    const parsed = parseEventObject(candidate);
    if (parsed) return Object.hasOwn(parsed, 'action') ? parsed : { action: '__invalid_event_payload__' };
  }
  return source || {};
}

function parseEventObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

exports.main = async (event = {}, context = {}) => {
  event = normalizeGenerateOutfitEvent(event);
  const requestMonotonicOriginAt = process.hrtime.bigint();
  const hasExplicitAction = Object.hasOwn(event, 'action');
  const action = hasExplicitAction ? event.action : 'generate';
  if (hasExplicitAction && (typeof action !== 'string' || !action.trim() || !KNOWN_ACTIONS.has(action))) {
    return fail(createBusinessError('GENERATE_OUTFIT_ACTION_UNKNOWN', `unknown action: ${event.action}`));
  }
  const handlerStartedAt = Date.now();
  if (action === 'transport_probe' || action === 'transport_probe_small' || action === 'transport_probe_payload') {
    if (event.diagnostic !== true) return fail(createBusinessError('TRANSPORT_PROBE_DIAGNOSTIC_ONLY', 'transport_probe requires diagnostic=true'));
    if (action === 'transport_probe_payload') {
      return ok(buildTransportPayloadProbeResult(handlerStartedAt, event.payloadBytes));
    }
    return ok(buildTransportProbeResult(handlerStartedAt));
  }
  const recommendationDiagnostics = action === 'generate'
    ? createRecommendationDiagnostics(event, handlerStartedAt, requestMonotonicOriginAt)
    : null;
  try {
    if (action === 'bootstrapRecommendationCopyStorageV2') {
      if (event.confirmRendererVersion !== PRODUCTION_RENDERER_VERSION) {
        throw createBusinessError('COPY_STORAGE_BOOTSTRAP_CONFIRMATION_REQUIRED', 'renderer version confirmation is required');
      }
      return ok(await ensureRecommendationCopyCollections(db));
    }
    if (action === 'materializeRecommendationCopyJobV2') {
      return ok(await runRecommendationCopyJobV2(event));
    }
    if (action === 'canonicalCopyOverlayV2') {
      return ok(await getRecommendationCopyOverlayV2(event));
    }
    if (action === 'detailV2') {
      return ok(await getOutfitDetailV2(event));
    }
    if (action === 'favoriteV2') {
      return ok(await updateFavoriteV2(event));
    }
    if (action === 'wearV2') {
      return ok(await confirmWearV2(event));
    }
    if (action === 'detail') return ok(await getOutfitDetail(event));
    if (action === 'renameOutfit') return ok(await renameOutfit(event));
    if (action === 'favorite') return ok(await updateFavorite(event.id, Boolean(event.isFavorite), event.outfit));
    if (action === 'wear') return ok(await confirmWear(event.id, event.date, event.outfit));
    if (action === 'list') return ok(await listOutfits(event));
    if (action === 'saveFavoriteOutfit') return ok(await saveFavoriteOutfit(event.id, event.outfit, event.aiComment));
    if (action === 'removeFavoriteOutfit') return ok(await removeFavoriteOutfit(event.favoriteOutfitId || event.id, event.outfitKey));
    if (action === 'listFavoriteOutfits') return ok(await listFavoriteOutfits(event));
    if (action === 'addOutfitHistory') return ok(await addOutfitHistory(event));
    if (action === 'listOutfitHistory') return ok(await listOutfitHistory(event));
    if (action === 'getAiComment') return ok(await getAiComment(event));
    if (action === 'aiComment') return ok(await generateAiComment(event));
    if (action === 'materializeRecommendationCopyV2') {
      return ok(await materializeRecommendationCanonicalCopyV2(event));
    }

    const runtimeResult = await runProductionRecommendationRuntime(event, {
      ...context,
      lifecycleHooks: context.lifecycleHooks,
      diagnostics: recommendationDiagnostics,
    });
    const data = runtimeResult.response;
    const response = ok(data);
    emitRecommendationServerDone({
      diagnostics: recommendationDiagnostics,
      executionMode: recommendationDiagnostics.executionMode,
      response,
    });
    return response;
  } catch (error) {
    const isAiReviewAction = action === 'getAiComment' || action === 'aiComment';
    if (error?.businessCode === 'OUTFIT_REFERENCE_WRITE_FAILED') {
      // Keep this log deliberately narrow: the complete transaction error can contain payloads or cycles.
      console.error('[OutfitReferenceWriteFailure]', {
        auditId: recommendationDiagnostics?.auditId || null,
        cause: getSafeOutfitReferenceCause(error.cause),
      });
    }
    if (recommendationDiagnostics) {
      console.error('[RecommendationServerError]', {
        auditId: recommendationDiagnostics.auditId,
        stage: recommendationDiagnostics.stage,
        errorCode: getRecommendationErrorCode(error),
        message: getSafeRecommendationErrorMessage(error),
        totalMs: Date.now() - recommendationDiagnostics.startedAt,
      });
    } else {
      console.error(
        isAiReviewAction ? '[generateOutfit] aiReview failed' : '[generateOutfit] failed',
        isAiReviewAction ? { code: getAiReviewInternalErrorCode(error) } : error,
      );
    }
    if (isAiReviewAction) {
      return fail(createSafeAiReviewClientError(mapAiReviewErrorCode(error)));
    }
    return fail(error);
  }
};

function buildRecommendationV2TodayReason(recommendation, safeReason) {
  const reason = typeof safeReason === 'string' ? safeReason.trim() : '';
  if (!reason) throw createBusinessError('V2_SAFE_REASON_INCOMPLETE', 'V2 safe reasons must cover all cards');
  return reason.slice(0, 160);
}

async function generateRecommendationV2({
  event,
  recommendations,
  batchId,
  copyJob,
  openid,
  sceneContract,
  scene,
  targetDate,
  timeOfDay,
  weatherMode,
  weatherSnapshot,
  candidatePoolIdentity,
  now,
  diagnostics,
}) {
  if (!Array.isArray(recommendations) || recommendations.length > 8) {
    throw createBusinessError('V2_RECOMMENDATION_COUNT_INVALID', 'V2 supports at most eight selected recommendations');
  }
  const order = recommendations.map((recommendation) => readString(recommendation.outfitKey)
    || signature((recommendation.items || []).map((item) => item?._id).filter(Boolean)));
  if (new Set(order).size !== recommendations.length || order.some((key) => !key)) {
    throw createBusinessError('V2_RECOMMENDATION_IDENTITY_INVALID', 'V2 requires unique outfit identities');
  }
  const reasonPreparationStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'SAFE_REASON_COMPILATION_START', { batchId });
  const safeReasons = compileRecommendationReasonsV2({
    outfits: recommendations,
    scene,
    weather: weatherSnapshot,
  });
  diagnostics.timings.reasonPreparationMs = Date.now() - reasonPreparationStartedAt;
  recordRecommendationStage(diagnostics, 'SAFE_REASON_COMPILATION_DONE', { batchId });
  if (!Array.isArray(safeReasons) || safeReasons.length !== recommendations.length
    || safeReasons.some((entry) => typeof entry.reason !== 'string' || !entry.reason.trim())) {
    throw createBusinessError('V2_SAFE_REASON_INCOMPLETE', 'V2 safe reasons must cover all cards');
  }
  // Status is deliberately projected from the selected candidates in parallel. It does not
  // invoke the Legacy enrichment/state/snapshot path and therefore cannot block its head.
  recordRecommendationStage(diagnostics, 'RESPONSE_STATUS_QUERIES_START', { batchId });
  recordRecommendationStage(diagnostics, 'FAVORITE_WORN_START', { batchId });
  const [favoriteMap, wornMap] = await Promise.all([
    findV2FavoriteKeys(openid, order, diagnostics),
    findV2WornKeys(openid, order, targetDate, diagnostics),
  ]);
  recordRecommendationStage(diagnostics, 'FAVORITE_WORN_DONE', { batchId });
  recordRecommendationStage(diagnostics, 'RESPONSE_STATUS_QUERIES_DONE', { batchId });
  const status = order.map((outfitKey, index) => ({
    isFavorite: Boolean(favoriteMap.get(outfitKey)) || recommendations[index].isFavorite === true,
    isWornToday: Boolean(wornMap.get(outfitKey)) || recommendations[index].isWornToday === true,
  }));
  const cardCompilationStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'RESPONSE_PROJECTION_START', { batchId });
  const initialCopiesByOutfitKey = new Map((Array.isArray(copyJob?.initialCopies) ? copyJob.initialCopies : [])
    .map((copy) => [copy.outfitKey, copy]));
  const copyMaterializing = copyJob?.dispatch?.accepted === true
    || ['pending', 'interactive', 'queued', 'dispatching', 'dispatched'].includes(copyJob?.status);
  recordRecommendationStage(diagnostics, 'HOME_LIGHT_PROJECTION_START', { batchId });
  const light = projectHomeLightV2(recommendations.map((recommendation, index) => ({
    ...(() => {
      const canonical = initialCopiesByOutfitKey.get(order[index]);
      return {
        todayReason: canonical?.text || buildRecommendationV2TodayReason(recommendation, safeReasons[index].reason),
        copySource: canonical ? 'ai_cache' : 'safe',
        aiState: canonical ? 'ready' : copyMaterializing ? 'materializing' : 'failed',
        ...(canonical?.availableAt ? { canonicalAvailableAt: canonical.availableAt } : {}),
      };
    })(),
    referenceId: stableReferenceId(openid, order[index]),
    outfitKey: order[index],
    displayTitle: recommendation.displayTitle || recommendation.title || '今日搭配',
    styleTags: recommendation.styleTags,
    clothingIds: (recommendation.items || []).map((item) => item?._id).filter(Boolean),
    items: (recommendation.items || []).map((item) => {
      if (item?.isDeleted === true) {
        throw createBusinessError('V2_HOME_LIGHT_DELETED_ITEM', 'V2 home light cannot include deleted clothing');
      }
      const displayImageUrl = resolveHomeLightDisplayImage(item);
      if (!displayImageUrl) {
        throw createBusinessError('V2_HOME_LIGHT_IMAGE_REQUIRED', 'V2 home light requires a display image');
      }
      return { clothingId: item?._id, displayImageUrl, isDeleted: false };
    }),
    ...status[index],
  })), batchId);
  recordRecommendationStage(diagnostics, 'HOME_LIGHT_PROJECTION_DONE', { batchId });
  diagnostics.timings.cardCompilationMs = Date.now() - cardCompilationStartedAt;
  recordRecommendationStage(diagnostics, 'RESPONSE_PROJECTION_DONE', { batchId });
  const coreInput = {
    batchId,
    sceneKey: sceneContract.sceneKey,
    scene,
    targetDate,
    timeOfDay,
    weatherMode,
    weatherSnapshot,
    weatherFingerprint: crypto.createHash('sha256').update(JSON.stringify(weatherSnapshot || {})).digest('hex'),
    inputIdentityHash: candidatePoolIdentity.identityHash,
    generatedAt: now,
    countContract: {
      requestedCardCount: 8,
      returnedCardCount: recommendations.length,
      limited: recommendations.limited === true || recommendations.length < 8,
      exhausted: recommendations.exhausted === true || recommendations.length < 8,
    },
    order,
  };
  recordRecommendationStage(diagnostics, 'RESPONSE_HASH_START', { batchId });
  const unsignedCore = projectBatchCoreV2(coreInput);
  const hashInput = JSON.stringify({
    core: { ...unsignedCore, contentHash: '' },
    light,
  });
  const contentHash = crypto.createHash('sha256').update(hashInput).digest('hex');
  const commitToken = crypto.createHash('sha256')
    .update(`${batchId}|${contentHash}`)
    .digest('hex');
  const batch = projectBatchCoreV2({ ...coreInput, contentHash, commitToken });
  recordRecommendationStage(diagnostics, 'RESPONSE_HASH_DONE', { batchId });
  const batchPersistenceStartedAt = Date.now();
  const batchPersistenceTiming = {};
  diagnostics.workCounts.batchPersistence += 1;
  recordRecommendationStage(diagnostics, 'runtime:batchPersistenceStart', { batchId });
  const persisted = await persistRecommendationBatchV2({
    database: db,
    openid,
    batch,
    envelope: {
      runtimeVersion: RECOMMENDATION_V2_RUNTIME_VERSION,
      schemaVersion: RECOMMENDATION_V2_SCHEMA_VERSION,
      core: batch,
      light,
    },
    now,
    timing: batchPersistenceTiming,
    onDatabaseOperation: (operation) => recordDatabaseOperation(diagnostics, operation),
  });
  diagnostics.timings.batchPersistenceMs = Date.now() - batchPersistenceStartedAt;
  diagnostics.timings.batchPersistence = persisted.timing;
  recordRecommendationStage(diagnostics, 'runtime:batchPersistenceDone', { batchId });
  const finalizationStartedAt = Date.now();
  const response = {
    runtimeVersion: RECOMMENDATION_V2_RUNTIME_VERSION,
    schemaVersion: RECOMMENDATION_V2_SCHEMA_VERSION,
    batch: projectBatchCoreV2(persisted.batch),
    light,
  };
  diagnostics.timings.finalizationMs = Date.now() - finalizationStartedAt;
  if (diagnostics?.diagnosticsRequested === true) {
    console.log('[RecommendationRuntimeObservation]', {
      auditId: diagnostics.auditId,
      acceptanceRunIdPresent: typeof event.acceptanceRunId === 'string',
      captureIdPresent: typeof event.captureId === 'string',
      cardCount: light.cards.length,
      responseShape: 'home-light',
    });
  }
  return response;
}

function validateCandidatePoolAvailability(recommendations, requestedCount) {
  if (!Array.isArray(recommendations)) {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', 'recommendations must be array');
  }
  if (typeof recommendations.limited !== 'boolean') {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', 'limited must be boolean');
  }
  if (typeof recommendations.exhausted !== 'boolean') {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', 'exhausted must be boolean');
  }
  if (!recommendations.debug || typeof recommendations.debug !== 'object') {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', 'debug must exist and be object');
  }

  const contract = recommendations.countContract;
  try {
    assertRecommendationCountContract(contract);
    assertReturnedCardCount(contract, recommendations.length);
  } catch (error) {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', error.message);
  }
  if (contract.requestedBatchSize !== normalizeRequestedBatchSize(requestedCount)) {
    throw createBusinessError('CANDIDATE_POOL_AVAILABILITY_CONTRACT_INVALID', 'requestedBatchSize conflicts with count contract');
  }
  const limited = contract.expectedCardCount < contract.requestedBatchSize;
  return {
    limited,
    limitedReason: limited ? 'DIVERSITY_EXHAUSTED' : null,
    exhausted: contract.poolExhaustedAfterConsume,
    countContract: contract,
  };
}

function buildTransportProbeResult(handlerStartedAt) {
  const handlerEndedAt = Date.now();
  const moduleAgeMs = Math.max(0, handlerStartedAt - MODULE_LOADED_AT);
  return {
    transportProbe: true,
    ledgerVersion: SERVER_LEDGER_VERSION,
    cloudBuildVersion: CLOUD_BUILD_VERSION,
    sceneEvidenceVersion: SCENE_EVIDENCE_VERSION,
    sceneEvidenceFingerprint: SCENE_EVIDENCE_FINGERPRINT,
    moduleLoadedAt: MODULE_LOADED_AT,
    moduleAgeMs,
    moduleInstanceId: MODULE_INSTANCE_ID,
    coldModule: moduleAgeMs < 2000,
    phaseLedger: [
      { phase: 'moduleInit', startAt: MODULE_LOADED_AT, endAt: handlerStartedAt, duration: moduleAgeMs },
      { phase: 'handlerStart', startAt: handlerStartedAt, endAt: handlerStartedAt, duration: 0 },
      { phase: 'handlerEnd', startAt: handlerStartedAt, endAt: handlerEndedAt, duration: handlerEndedAt - handlerStartedAt },
    ],
    serverHandlerStart: handlerStartedAt,
    serverHandlerEnd: handlerEndedAt,
    serverHandlerDurationMs: handlerEndedAt - handlerStartedAt,
  };
}

function buildTransportPayloadProbeResult(handlerStartedAt, requestedBytes) {
  const targetBytes = Math.max(8 * 1024, Math.min(Number(requestedBytes) || 96 * 1024, 768 * 1024));
  const filler = 'x'.repeat(Math.max(0, Math.floor((targetBytes - 1024) / 8)));
  const data = {
    transportProbe: true,
    probeKind: 'payload',
    synthetic: true,
    outfits: Array.from({ length: 8 }, (_, index) => ({
      id: `synthetic-${index}`,
      outfitId: `synthetic-${index}`,
      itemCount: 3,
      title: 'synthetic transport payload',
      reason: 'synthetic transport payload',
      filler,
    })),
  };
  const handlerEndedAt = Date.now();
  return {
    ...data,
    responseBytes: serializedBytes(data),
    serverHandlerStart: handlerStartedAt,
    serverHandlerEnd: handlerEndedAt,
    serverHandlerDurationMs: handlerEndedAt - handlerStartedAt,
  };
}

function createRecommendationDiagnostics(event = {}, handlerStartAt = Date.now(), monotonicOriginAt = process.hrtime.bigint()) {
  return {
    auditId: readAuditId(event.auditId),
    stage: 'received', startedAt: handlerStartAt, monotonicOriginAt,
    narrativePlansReadyAt: null, narrativePlansReadyMs: null, responseReadyMs: null, c4MinusC2Ms: null,
    diagnosticsRequested: event.diagnostics === true || event.performanceDiagnostics === true,
    performanceOnly: event.performanceDiagnostics === true, handlerStartAt,
    phases: [], snapshotPayloadBytes: 0, candidatePoolPayloadBytes: 0,
    timings: { dataLoadMs: 0, identityMs: 0, candidatePoolLoadMs: 0, candidatePoolSaveMs: 0,
      candidatePoolPlanMs: 0, candidatePoolSerializationMs: 0, candidatePoolChunkWriteMs: 0,
      candidatePoolValidationMs: 0, candidatePoolManifestWriteMs: 0, poolDbReadCount: 0,
      cardPreparation: {}, cardCompilationMs: 0, reasonPreparationMs: 0,
      batchPersistenceMs: 0, finalizationMs: 0, serializationMs: 0,
      qaAuditMs: 0, totalMs: 0 }, databaseOps: { reads: 0, writes: 0 },
    workCounts: {
      inputRead: 0,
      wardrobeRead: 0,
      preferenceRead: 0,
      weatherRead: 0,
      candidateLoad: 0,
      batchAdmission: 0,
      batchPersistence: 0,
      candidatePoolPersistence: 0,
      coreExecution: 0,
      candidateGeneration: 0,
      fullEligibilityPass: 0,
      scoringPass: 0,
      fullOutfitMaterialization: 0,
      narrativePlanBuild: 0,
      card0RendererEntryBuild: 0,
      candidatePoolHydrate: 0,
      cacheCoordinator: 0,
    },
    databaseQueries: [],
  };
}

function recordRecommendationStage(diagnostics, stage, {
  elapsedMs,
  batchId,
  executionState,
  fields,
} = {}) {
  if (!diagnostics || typeof stage !== 'string' || !stage) return null;
  const measuredElapsedMs = Number.isFinite(elapsedMs) ? Number(elapsedMs) : monotonicElapsedMs(diagnostics);
  const entry = {
    ...(fields && typeof fields === 'object' ? fields : {}),
    stage,
    elapsedMs: measuredElapsedMs === null ? null : Math.max(0, Math.round(measuredElapsedMs * 1000) / 1000),
    monotonicMs: Math.round(Number(process.hrtime.bigint()) / 1e3) / 1000,
    clockOrigin: 'process.hrtime',
    auditId: diagnostics.auditId,
    batchId: readString(batchId) || readString(diagnostics.batchId) || null,
    executionState: readString(executionState) || readString(diagnostics.executionMode) || 'pending',
  };
  diagnostics.stageDiagnostics = Array.isArray(diagnostics.stageDiagnostics)
    ? [...diagnostics.stageDiagnostics, entry]
    : [entry];
  const logger = typeof diagnostics.stageLogger === 'function' ? diagnostics.stageLogger : console.log;
  try { logger('[RecommendationStage]', entry); } catch { /* Diagnostics must never change Runtime behavior. */ }
  return entry;
}

function recordNarrativePlansReady(diagnostics, recommendations, shadow) {
  if (!diagnostics || diagnostics.diagnosticsRequested !== true || diagnostics.narrativePlansReadyMs !== null) return false;
  const plans = Array.isArray(shadow?.plans) ? shadow.plans : [];
  if (shadow?.diagnostics?.status !== 'completed' || plans.length !== 8 || !Array.isArray(recommendations) || recommendations.length !== 8) return false;
  const complete = plans.every((plan, index) => {
    const recommendation = recommendations[index];
    const planItemIds = plan?.identity?.outfitComposition?.itemIds;
    const recommendationItemIds = recommendation?.itemIds;
    return typeof plan?.planId === 'string' && plan.planId
      && plan?.identity?.outfitComposition?.key === recommendation?.outfitKey
      && Array.isArray(planItemIds) && Array.isArray(recommendationItemIds)
      && planItemIds.length > 0 && planItemIds.length === recommendationItemIds.length
      && planItemIds.every((id, itemIndex) => id === recommendationItemIds[itemIndex]);
  });
  if (!complete) return false;
  diagnostics.narrativePlansReadyMs = monotonicElapsedMs(diagnostics);
  diagnostics.narrativePlansReadyAt = diagnostics.narrativePlansReadyMs;
  diagnostics.narrativePlanCount = plans.length;
  return true;
}

function monotonicElapsedMs(diagnostics) {
  const origin = diagnostics?.handlerOriginAt || diagnostics?.monotonicOriginAt;
  if (!origin) return null;
  return Number(process.hrtime.bigint() - origin) / 1e6;
}

function recordDatabaseOperation(diagnostics, operation = {}) {
  if (!diagnostics) return;
  const durationMs = Math.max(0, Number(operation.durationMs) || 0);
  diagnostics.databaseQueries.push({
    collection: readString(operation.collection) || 'unknown',
    action: readString(operation.action) || 'unknown',
    durationMs: Math.round(durationMs * 1000) / 1000,
    rowCount: Math.max(0, Number(operation.rowCount) || 0),
    onCriticalPath: operation.onCriticalPath !== false,
  });
}

function buildDatabaseSummary(diagnostics) {
  const queries = Array.isArray(diagnostics?.databaseQueries) ? diagnostics.databaseQueries : [];
  const byCollectionAction = {};
  for (const query of queries) {
    const key = `${query.collection}:${query.action}`;
    const current = byCollectionAction[key] || { count: 0, totalMs: 0, maxMs: 0, rows: 0 };
    current.count += 1;
    current.totalMs += query.durationMs;
    current.maxMs = Math.max(current.maxMs, query.durationMs);
    current.rows += query.rowCount;
    byCollectionAction[key] = current;
  }
  for (const value of Object.values(byCollectionAction)) {
    value.totalMs = Math.round(value.totalMs * 1000) / 1000;
    value.maxMs = Math.round(value.maxMs * 1000) / 1000;
  }
  const totalMs = queries.reduce((sum, query) => sum + query.durationMs, 0);
  return {
    DB_QUERY_COUNT: queries.length,
    DB_QUERY_TOTAL_MS: Math.round(totalMs * 1000) / 1000,
    DB_QUERY_MAX_MS: Math.round(Math.max(0, ...queries.map((query) => query.durationMs)) * 1000) / 1000,
    byCollectionAction,
  };
}

function emitRecommendationServerDone({ diagnostics, executionMode, response } = {}) {
  if (!diagnostics || !response) return null;
  if (diagnostics.serverDoneEmitted === true) return diagnostics.serverDoneResult || null;
  diagnostics.serverDoneEmitted = true;
  const responseReadyMs = monotonicElapsedMs(diagnostics);
  diagnostics.responseReadyMs = responseReadyMs;
  diagnostics.c4MinusC2Ms = diagnostics.narrativePlansReadyMs === null || responseReadyMs === null
    ? null
    : Math.max(0, responseReadyMs - diagnostics.narrativePlansReadyMs);
  const totalMs = responseReadyMs === null ? Math.max(0, Date.now() - diagnostics.startedAt) : responseReadyMs;
  const serializationStartedAt = Date.now();
  const responseBytes = serializedBytes(response);
  diagnostics.executionMode = executionMode || 'unknown';
  diagnostics.timings.totalMs = totalMs;
  diagnostics.timings.serializationMs = Date.now() - serializationStartedAt;
  const databaseSummary = buildDatabaseSummary(diagnostics);
  console.log('[RecommendationServerDone]', {
    executionMode: diagnostics.executionMode,
    timings: diagnostics.timings,
    C2_MS: diagnostics.narrativePlansReadyMs,
    C4_MS: diagnostics.responseReadyMs,
    C4_MINUS_C2_MS: diagnostics.c4MinusC2Ms,
    TOTAL_SERVER_MS: totalMs,
    totalMs,
    responseBytes,
    requestStart: diagnostics.requestStart,
    coreResultReady: diagnostics.coreResultReady,
    firstCardAiStart: diagnostics.firstCardAiStart,
    firstCardAiValidated: diagnostics.firstCardAiValidated,
    firstCardCanonicalPersisted: diagnostics.firstCardCanonicalPersisted,
    recommendationReady: diagnostics.recommendationReady,
    deadlineReached: diagnostics.deadlineReached,
    responseReady: diagnostics.responseReady,
    FIRST_CARD_AI_RESULT: diagnostics.FIRST_CARD_AI_RESULT,
    FIRST_CARD_AI_MS: diagnostics.FIRST_CARD_AI_MS,
    COPY_SOURCE: diagnostics.COPY_SOURCE || null,
    FALLBACK_REASON: diagnostics.FALLBACK_REASON || null,
    REQUEST_TO_RESPONSE_READY_MS: diagnostics.REQUEST_TO_RESPONSE_READY_MS,
    AI_LATE_DISCARDED: diagnostics.AI_LATE_DISCARDED === true,
    databaseSummary,
    workCounts: diagnostics.workCounts,
  });
  if (diagnostics.diagnosticsRequested === true) {
    recordRecommendationStage(diagnostics, 'DB_SUMMARY', { elapsedMs: responseReadyMs, fields: databaseSummary });
    recordRecommendationStage(diagnostics, 'WORK_COUNTS', {
      elapsedMs: responseReadyMs,
      fields: {
        CORE_EXECUTION_COUNT: diagnostics.workCounts.coreExecution,
        CANDIDATE_GENERATION_COUNT: diagnostics.workCounts.candidateGeneration,
        FULL_ELIGIBILITY_PASS_COUNT: diagnostics.workCounts.fullEligibilityPass,
        SCORING_PASS_COUNT: diagnostics.workCounts.scoringPass,
        FULL_OUTFIT_MATERIALIZATION_COUNT: diagnostics.workCounts.fullOutfitMaterialization,
        NARRATIVE_PLAN_BUILD_COUNT: diagnostics.workCounts.narrativePlanBuild,
        CARD0_RENDERER_ENTRY_BUILD_COUNT: diagnostics.workCounts.card0RendererEntryBuild,
        CANDIDATE_POOL_HYDRATE_COUNT: diagnostics.workCounts.candidatePoolHydrate,
        CACHE_COORDINATOR_COUNT: diagnostics.workCounts.cacheCoordinator,
      },
    });
    recordRecommendationStage(diagnostics, 'SERVER_RESPONSE_READY', { elapsedMs: responseReadyMs });
  }
  diagnostics.serverDoneResult = { executionMode: diagnostics.executionMode, timings: diagnostics.timings, totalMs, responseBytes };
  return diagnostics.serverDoneResult;
}

function recordServerPhase(diagnostics, name, startedAt, endedAt = Date.now()) {
  diagnostics.phases.push({ phase: name, startAt: startedAt, endAt: endedAt, duration: Math.max(0, endedAt - startedAt) });
}

// Observability-only measurements retained for contract diagnostics.
function measurePlannedHomeLightMaterialization({ recommendations = [], canonicalCopyBatch, scene, targetDate, timeOfDay, weather, weatherMode, handlerStartedAt = Date.now() } = {}) {
  const cards = recommendations.map((recommendation, index) => ({ batchIndex: index, outfitKey: recommendation?.outfitKey || getOutfitKey((recommendation?.items || []).map((item) => item?._id).filter(Boolean)), clothingIds: (recommendation?.items || []).map((item) => item?._id).filter(Boolean), title: recommendation?.title, scene, targetDate, timeOfDay, weatherMode, ...(weather ? { weatherSnapshot: weather } : {}), reason: canonicalCopyBatch?.copies?.[index]?.text || recommendation?.reasoning || '' }));
  const elapsed = Math.max(0, Date.now() - handlerStartedAt);
  return { mode: 'pre_full_card_compilation_home_light_shadow', tCard1Ms: elapsed, tCard2Ms: elapsed, tTailMs: elapsed, homeLightPayloadBytes: serializedBytes(cards), homeLightCardBytes: cards.map(serializedBytes), safeCopyReady: true, detailIdentityReady: cards.every((card) => Boolean(card.outfitKey)), persistedDetailDocumentReady: false };
}

function measureHomeLightMaterialization(outfits = [], handlerStartedAt = Date.now()) {
  const cards = projectHomeLightV2(outfits, outfits[0]?.batchId || '').cards;
  const elapsed = Math.max(0, Date.now() - handlerStartedAt);
  return { tCard1Ms: elapsed, tCard2Ms: elapsed, tTailMs: elapsed, card2IncrementalMs: 0, card3ToTailIncrementalMs: 0, homeLightPayloadBytes: serializedBytes(cards), homeLightCardBytes: cards.map(serializedBytes), detailIdentityReady: cards.every((card) => Boolean(card.outfitKey)), persistedDetailDocumentReady: false };
}

function measureCanonicalBatchInput(records = []) {
  const totalBytes = serializedBytes(records);
  const topLevelFields = [...new Set(records.flatMap((record) => Object.keys(record || {})))].map((field) => ({ field, bytes: serializedBytes(records.map((record) => record?.[field])) }));
  return { totalBytes, structuralBytes: 0, measuredBytes: totalBytes, cardBytes: records.map(serializedBytes), topLevelFields, primaryCategories: [], unclassifiedFields: topLevelFields.map((item) => item.field), classificationMethod: 'native_light_observation_v1', nestedHotspots: [], nestedHotspotsAreNonAdditive: true };
}

function buildStylingPlansWithFirstCard(input) {
  try {
    return assembleStylingPlansWithFirstCard(input);
  } catch (error) {
    // Reuse the existing empty-plan envelope when summary construction fails.
    // No successful or failed plan is regenerated by this fallback.
    const empty = runRecommendationStylingShadowV2Safely({ recommendations: [], telemetrySampleRate: 0 });
    return {
      ...empty,
      diagnostics: {
        ...empty.diagnostics,
        status: 'failed_open',
        recommendationCount: input.recommendations.length,
        shadowExecutionCount: input.recommendations.length || 1,
        shadowFailureCount: 1,
        sceneCategory: 'other',
        failureCodes: { [readShadowFailureCode(error)]: 1 },
      },
    };
  }
}

function assembleStylingPlansWithFirstCard({ recommendations = [], firstCardPlan, firstCardFailureCode, scene, weather, recommendationInstanceSeed }) {
  const plans = [];
  const planEntries = [];
  const failureCodes = firstCardFailureCode ? [firstCardFailureCode] : [];
  if (firstCardPlan) {
    plans.push(firstCardPlan);
    planEntries.push({ plan: firstCardPlan, recommendation: recommendations[0] });
  }
  for (let index = 1; index < recommendations.length; index += 1) {
    try {
      const plan = buildRecommendationNarrativePlanV2(recommendations[index], {
        scene,
        weather,
        recommendationInstanceId: `${recommendationInstanceSeed}:${index}`,
      });
      plans.push(plan);
      planEntries.push({ plan, recommendation: recommendations[index] });
    } catch (error) {
      failureCodes.push(readShadowFailureCode(error));
    }
  }
  const diagnostics = buildShadowDiagnostics(plans, {
    scene,
    telemetrySampleRate: 0,
    recommendationCount: recommendations.length,
    planEntries,
  });
  return {
    version: RECOMMENDATION_STYLING_SHADOW_VERSION,
    plans,
    distribution: buildShadowDistribution(plans),
    diagnostics: {
      ...diagnostics,
      status: failureCodes.length === 0 ? 'completed' : plans.length > 0 ? 'partially_failed_open' : 'failed_open',
      shadowFailureCount: failureCodes.length,
      failureCodes: countFailureCodes(failureCodes),
    },
  };
}

function readShadowFailureCode(error) {
  const value = (Array.isArray(error?.validationErrors) ? error.validationErrors[0] : undefined)
    || error?.businessCode || error?.code || error?.name;
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 80) : 'SHADOW_UNKNOWN_ERROR';
}

function countFailureCodes(values) {
  return values.reduce((counts, value) => {
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

function buildFirstCardRuntimeAudit(diagnostics) {
  const stages = Array.isArray(diagnostics?.firstCardAudit?.stages)
    ? diagnostics.firstCardAudit.stages
    : [];
  const stageMs = (stage) => {
    const entry = stages.find((candidate) => candidate?.stage === stage
      && !['not_occurred', 'not_reached', 'not_admitted', 'skipped'].includes(candidate?.status));
    return Number.isFinite(entry?.elapsedFromHandlerMs) ? entry.elapsedFromHandlerMs : null;
  };
  const runtimeStageMs = (stage) => {
    const entry = (Array.isArray(diagnostics?.stageDiagnostics) ? diagnostics.stageDiagnostics : [])
      .find((candidate) => candidate?.stage === stage);
    return Number.isFinite(entry?.elapsedMs) ? entry.elapsedMs : null;
  };
  const plan0ReadyMs = Number.isFinite(diagnostics?.plan0ReadyAt)
    ? diagnostics.plan0ReadyAt
    : Number.isFinite(diagnostics?.PLAN0_READY) ? diagnostics.PLAN0_READY : null;
  return {
    firstCardAiCriticalPath: {
      copySource: diagnostics?.COPY_SOURCE || null,
      fallbackReason: diagnostics?.FALLBACK_REASON || null,
      timingsMs: {
        requestStartMs: stageMs('REQUEST_START'),
        finalOutfitReadyMs: runtimeStageMs('FINAL_OUTFIT_READY'),
        plan0ReadyMs,
        fingerprintReadyMs: runtimeStageMs('FINGERPRINT_READY'),
        canonicalLookupStartMs: runtimeStageMs('CANONICAL_LOOKUP_START'),
        canonicalLookupEndMs: runtimeStageMs('CANONICAL_LOOKUP_END'),
        providerStartMs: stageMs('PROVIDER_START'),
        providerHeadersMs: stageMs('PROVIDER_HEADERS') ?? stageMs('RESPONSE_HEADERS'),
        firstCompleteCandidateMs: stageMs('FIRST_COMPLETE_CANDIDATE'),
        firstValidatedMs: stageMs('FIRST_VALIDATED'),
        providerCompleteMs: stageMs('PROVIDER_COMPLETE'),
        validatorCompleteMs: stageMs('VALIDATOR_COMPLETE'),
        canonicalWriteStartMs: stageMs('CANONICAL_WRITE_START'),
        canonicalWriteDoneMs: stageMs('CANONICAL_WRITE_DONE'),
        homeReadyMs: stageMs('HOME_READY'),
        serverResponseReadyMs: stageMs('SERVER_RESPONSE_READY'),
      },
    },
  };
}

// Single production Runtime seam used by callFunction and HTTP/SSE. Core
// planning completes before Orchestrator-owned background and response stages.
async function runProductionRecommendationRuntime(input, context = {}, lifecycleHooks = context.lifecycleHooks || {}) {
  const diagnostics = context.diagnostics || createRecommendationDiagnostics(input);
  const handlerOrigin = typeof context.handlerOrigin === 'bigint'
    ? context.handlerOrigin
    : process.hrtime.bigint();
  diagnostics.handlerOriginAt = handlerOrigin;
  recordRecommendationStage(diagnostics, 'FUNCTION_INIT', {
    elapsedMs: 0,
    fields: {
      observedMonotonicMs: Math.round(Number(MODULE_INIT_MONOTONIC_AT) / 1e3) / 1000,
      relativeToHandlerMs: Math.round(Number(MODULE_INIT_MONOTONIC_AT - handlerOrigin) / 1e3) / 1000,
    },
  });
  recordRecommendationStage(diagnostics, 'MODULE_READY', {
    elapsedMs: 0,
    fields: {
      observedMonotonicMs: Math.round(Number(MODULE_READY_MONOTONIC_AT) / 1e3) / 1000,
      relativeToHandlerMs: Math.round(Number(MODULE_READY_MONOTONIC_AT - handlerOrigin) / 1e3) / 1000,
    },
  });
  recordRecommendationStage(diagnostics, 'HANDLER_START', { elapsedMs: 0 });
  let backgroundPromise = Promise.resolve([]);
  let firstCardCopyJobPromise = null;
  let firstCardCanonicalResolutionPromise = null;
  let firstCardCopyJobSettlementPromise = null;
  const settleFirstCardCopyJob = (outcome = {}) => {
    // Success and failure share one first-call-wins settlement owner.  This
    // prevents a late response-application error from settling a job that was
    // already completed successfully (or vice versa).
    if (firstCardCopyJobSettlementPromise) return firstCardCopyJobSettlementPromise;
    firstCardCopyJobSettlementPromise = Promise.resolve(firstCardCopyJobPromise)
      .catch(() => null)
      .then((job) => {
        if (!job?.jobId) return { updated: false, status: 'not_found' };
        // A cache-hit job is already durably owned by its canonical copy. An
        // unrelated later Core failure must not downgrade that ready state.
        if (outcome.status === 'FAIL'
          && job.initialCopies?.some((copy) => copy?.cardIndex === 0)) {
          return { updated: false, status: 'ready_cache_hit' };
        }
        return settleInteractiveRecommendationCopyJob(db, job.jobId, {
          ...outcome,
          runtimeAuditV1: buildFirstCardRuntimeAudit(diagnostics),
        });
      });
    return firstCardCopyJobSettlementPromise;
  };
  const markFirstCardCopyJobRetryable = ({ reason, error, result } = {}) => {
    const normalizedReason = readString(reason) || 'PROVIDER_FAIL';
    const failedStage = normalizedReason === 'VALIDATOR_FAIL'
      ? 'validation'
      : normalizedReason === 'PERSIST_FAIL' ? 'canonical_write' : 'provider';
    return settleFirstCardCopyJob({
      status: 'FAIL',
      failedStage,
      failureCode: readString(result?.failureCode)
        || (error ? getRecommendationErrorCode(error) : normalizedReason),
    });
  };
  const runtimeHooks = {
    ...lifecycleHooks,
    onNarrativePlansReady: (payload) => {
      try { return lifecycleHooks.onNarrativePlansReady?.(payload); } catch { return undefined; }
    },
    onPostC2TasksScheduled: ({ tasks = [] } = {}) => {
      backgroundPromise = Promise.allSettled(
        (Array.isArray(tasks) ? tasks : []).map((task) => Promise.resolve(task)),
      );
      try { lifecycleHooks.onPostC2TasksScheduled?.({ tasks, done: backgroundPromise }); } catch { /* fail-open */ }
      return backgroundPromise;
    },
  };
  const runtime = await runRecommendationOrchestrator(input, {
    ...context,
    handlerOrigin,
    onAttributionStage: ({ stage, fields }) => recordRecommendationStage(diagnostics, stage, { fields }),
    onTelemetry: context.onTelemetry || (({ key, value }) => {
      const elapsedStages = new Set([
        'requestStart', 'coreResultReady', 'firstCardAiStart', 'firstCardAiValidated',
        'firstCardCanonicalPersisted', 'recommendationReady', 'deadlineReached', 'responseReady',
        'PLAN0_READY', 'FULL_BATCH_READY', 'AI_START', 'AI_COMPLETE', 'CANONICAL_READY',
      ]);
      if (elapsedStages.has(key)) {
        recordRecommendationStage(diagnostics, key, {
          elapsedMs: typeof value === 'number' ? value : undefined,
        });
      } else if (key === 'AI_LATE_DISCARDED' && value === true) {
        recordRecommendationStage(diagnostics, 'firstCardAiLateDiscarded', {
          fields: { AI_LATE_DISCARDED: true },
        });
      }
    }),
    userIdentity: context.userIdentity || (() => {
      try { return { openid: cloud.getWXContext().OPENID }; } catch { return {}; }
    })(),
    loadInputSnapshot: async (normalized) => {
      recordRecommendationStage(diagnostics, 'INPUT_SNAPSHOT_START');
      const requestParseStartedAt = diagnostics.startedAt;
      diagnostics.stage = 'loadWardrobe';
      recordServerPhase(diagnostics, 'requestParse', requestParseStartedAt);
      const authStartedAt = Date.now();
      const openid = readString(context?.userIdentity?.openid) || cloud.getWXContext().OPENID;
      diagnostics.openid = openid;
      recordServerPhase(diagnostics, 'authContext', authStartedAt);
      const snapshot = await loadRecommendationInputSnapshot(normalized, {
        database: db,
        openid,
        onStage: (stage, fields) => recordRecommendationStage(diagnostics, stage, { fields }),
        onDatabaseOperation: (operation) => recordDatabaseOperation(diagnostics, operation),
      });
      diagnostics.timings.dataLoadMs = snapshot.metrics.dataLoadMs;
      diagnostics.timings.identityMs = snapshot.metrics.identityMs;
      diagnostics.databaseOps.reads += snapshot.metrics.databaseReadCount;
      diagnostics.workCounts.wardrobeRead += snapshot.metrics.wardrobeReadCount;
      diagnostics.workCounts.preferenceRead += 1;
      diagnostics.workCounts.weatherRead += 1;
      recordServerPhase(diagnostics, 'userAndWardrobeRead', Date.now() - snapshot.metrics.dataLoadMs);
      recordServerPhase(diagnostics, 'candidatePoolIdentity', Date.now() - snapshot.metrics.identityMs);
      recordRecommendationStage(diagnostics, 'runtime:inputReady');
      recordRecommendationStage(diagnostics, 'INPUT_READY');
      recordRecommendationStage(diagnostics, 'INPUT_SNAPSHOT_DONE');
      return snapshot;
    },
    resolveRecommendationCache: async (snapshot) => {
      diagnostics.workCounts.cacheCoordinator += 1;
      recordRecommendationStage(diagnostics, 'CACHE_COORDINATOR_START');
      recordRecommendationStage(diagnostics, 'CANDIDATE_POOL_LOOKUP_START', {
        fields: { attempted: Boolean(snapshot.requestedCandidatePoolId) },
      });
      const startedAt = Date.now();
      const resolution = await resolveRecommendationCache(snapshot, {
        loadCandidatePoolForIdentity: context.loadCandidatePoolForIdentity
          || ((request) => loadCandidatePool({ database: db, timings: diagnostics.timings, ...request })),
      });
      diagnostics.timings.candidatePoolLoadMs = Date.now() - startedAt;
      diagnostics.databaseOps.reads += diagnostics.timings.poolDbReadCount || 0;
      if (resolution.attempted) {
        diagnostics.workCounts.candidateLoad += 1;
        recordServerPhase(diagnostics, 'candidatePoolLoad', startedAt);
      }
      recordRecommendationStage(diagnostics, 'CANDIDATE_POOL_LOOKUP_DONE', {
        fields: { attempted: resolution.attempted, hit: resolution.hit, reason: resolution.reason || null },
      });
      recordRecommendationStage(diagnostics, 'CACHE_COORDINATOR_DONE');
      return resolution;
    },
    computeRecommendation: async (normalized, runtimeContext) => {
      diagnostics.workCounts.coreExecution += 1;
      recordRecommendationStage(diagnostics, 'CORE_START');
      const core = await computeProductionRecommendationCore(normalized, diagnostics, {
        handlerOrigin: runtimeContext.handlerOrigin,
        onFirstCardReady: runtimeContext.onFirstCardReady,
      });
      recordRecommendationStage(diagnostics, 'CORE_DONE');
      return core;
    },
    prepareRecommendationWork: async (core) => {
      recordRecommendationStage(diagnostics, 'PREPARE_WORK_START');
      const prepared = await prepareProductionRecommendationWork(core, diagnostics, {
        ...context,
        firstCardCopyJobPromise,
        markFirstCardCopyJobRetryable,
        settleFirstCardCopyJob,
      });
      recordRecommendationStage(diagnostics, 'PREPARE_WORK_DONE');
      return prepared;
    },
    persistAndAssembleRecommendation: async (core, prepared) => {
      recordRecommendationStage(diagnostics, 'RESPONSE_ASSEMBLY_START');
      const response = await persistAndAssembleProductionRecommendation(core, prepared, diagnostics);
      recordRecommendationStage(diagnostics, 'RESPONSE_ASSEMBLY_DONE');
      return response;
    },
    renderFirstCardCanonical: context.renderFirstCardCanonical || renderFirstCardCanonical,
    prepareFirstCardInteractive: context.prepareFirstCardInteractive || (({
      entry,
      batchId,
      inputIdentityHash,
    }) => {
      // Canonical lookup is the MISS decision boundary. The durable Copy Job
      // reservation continues concurrently with Provider rendering; both are
      // joined before a fresh copy becomes authoritative.
      if (!firstCardCopyJobPromise) {
        let resolveCanonicalResolution;
        let rejectCanonicalResolution;
        firstCardCanonicalResolutionPromise = new Promise((resolve, reject) => {
          resolveCanonicalResolution = resolve;
          rejectCanonicalResolution = reject;
        });
        firstCardCopyJobPromise = prepareRecommendationCopyJob({
          database: db,
          openid: diagnostics.openid || context.userIdentity?.openid,
          batchId,
          inputIdentityHash,
          rendererVersion: PRODUCTION_RENDERER_VERSION,
          entries: [entry],
          auditId: diagnostics.auditId,
          executionMode: 'interactive',
          onCanonicalResolution: resolveCanonicalResolution,
          onPreparationStage: (stage, fields) => recordRecommendationStage(diagnostics, stage, {
            batchId,
            fields,
          }),
          onDatabaseOperation: (operation) => recordDatabaseOperation(diagnostics, operation),
        });
        void firstCardCopyJobPromise.catch(rejectCanonicalResolution);
      }
      return {
        entry,
        resolveAdmission: async () => {
          const resolution = await firstCardCanonicalResolutionPromise;
          const resolvedEntry = resolution?.entries?.[0] || entry;
          const cached = resolution?.cachedCopies?.[0] || null;
          if (cached) {
            const job = await firstCardCopyJobPromise;
            const jobEntry = job?.entries?.[0] || resolvedEntry;
            const cachedCopy = job?.initialCopies?.find((copy) => copy.cardIndex === 0);
            return { entry: jobEntry, cachedCopy: cachedCopy ? {
              ...cachedCopy,
              outfitKey: jobEntry.outfitKey,
              cardIndex: jobEntry.position,
            } : null };
          }
          return { entry: resolvedEntry, cachedCopy: null };
        },
        confirmCanonicalCorrectness: async (copy) => {
          const job = await firstCardCopyJobPromise;
          const jobEntry = job?.entries?.[0];
          if (!jobEntry
            || jobEntry.preparedEntry?.plan?.planId !== copy?.planId
            || jobEntry.renderInputFingerprint !== copy?.renderInputFingerprint) {
            throw new Error('VOICE_RENDERER_OUTPUT_PLAN_BINDING');
          }
          return { entry: jobEntry };
        },
        markCopyJobRetryable: markFirstCardCopyJobRetryable,
        applyCanonicalToResponse: applyFirstCardCanonicalToResponse,
      };
    }),
  }, runtimeHooks);
  runtime.backgroundDone = backgroundPromise;
  if (!context.interactive) await backgroundPromise;
  return runtime;
}

async function computeProductionRecommendationCore(snapshot, diagnostics = createRecommendationDiagnostics(snapshot?.event), scfContext = {}) {
  const {
    event,
    openid: OPENID,
    scene,
    sceneContract,
    targetDate,
    now,
    requestedCount,
    requestedCandidatePoolId,
    clothes,
    recommendationProfile,
    excludeClothingIdSets: exclude,
    excludedOutfitKeys,
    isRefreshRequest,
    weather,
    weatherMode,
    weatherSnapshot,
    debugRecommendationAudit,
    candidatePoolIdentity,
    cacheResolution,
  } = snapshot;
  if (!event || !OPENID || !candidatePoolIdentity || !Array.isArray(clothes)) {
    throw new Error('RECOMMENDATION_INPUT_SNAPSHOT_INVALID');
  }
  diagnostics.requestedCandidatePoolIdPresent = Boolean(requestedCandidatePoolId);
  diagnostics.requestedCandidatePoolIdLength = requestedCandidatePoolId.length;
  let recommendationBatchId = requestedCandidatePoolId || createRecommendationBatchId(now);
  let recommendations;
  let executionMode = 'full_compute';
  let candidatePoolAgeMs = 0;
  let cacheHit = false;
  let cacheMissReason = resolveInitialCacheMissReason({
    isRefreshRequest,
    requestedCandidatePoolId,
  });
  recordRecommendationStage(diagnostics, 'runtime:cacheAdmissionDone', {
    fields: {
      refreshRequest: isRefreshRequest,
      requestedCandidatePool: Boolean(requestedCandidatePoolId),
    },
  });

  if (requestedCandidatePoolId) {
    const poolResult = cacheResolution;
    if (!poolResult?.attempted) throw new Error('RECOMMENDATION_CACHE_RESOLUTION_REQUIRED');
    if (poolResult.hit) {
      try {
        recommendations = generateCandidatePoolRecommendations({
          pool: poolResult.pool,
          clothes,
          scene,
          weather,
          weatherMode,
          excludedOutfitKeys,
          excludeClothingIdSets: exclude,
          maxResults: requestedCount,
          timings: diagnostics.timings,
          diagnostics,
        });
        assertCandidatePoolExclusions(recommendations, excludedOutfitKeys, exclude);
        executionMode = 'candidate_pool_hit';
        candidatePoolAgeMs = poolResult.ageMs;
        cacheHit = true;
        cacheMissReason = '';
      } catch (error) {
        if (error?.businessCode === 'CANDIDATE_POOL_EXCLUSION_VIOLATION') throw error;
        cacheMissReason = 'pool_corrupt';
        recommendationBatchId = createRecommendationBatchId(now);
        executionMode = 'fallback_recompute';
      }
    } else {
      cacheMissReason = mapCandidatePoolLoadReason(poolResult.reason);
      recommendationBatchId = createRecommendationBatchId(now);
      executionMode = 'fallback_recompute';
    }
  }
  recordRecommendationStage(diagnostics, 'runtime:candidateLoadDone', {
    executionState: executionMode,
    fields: { attempted: Boolean(requestedCandidatePoolId), cacheHit },
  });

  let candidatePoolPersistenceInput = null;
  // Allocate the v2 identity before candidate materialization so card0 can
  // build its plan at the first-card boundary without changing the seed.
  const v2BatchId = readString(event.v2BatchId) || `v2-${createRecommendationBatchId(now)}`;
  let firstCardPlan = null;
  let firstCardRendererEntry = null;
  let firstCardFailureCode = '';
  let firstCardPlanAttempted = false;
  const notifyFirstCard = ({ plan, recommendation, index = 0 }) => {
    if (index !== 0 || typeof scfContext.onFirstCardReady !== 'function') return;
    if (diagnostics.plan0ReadyAt === undefined && plan && recommendation) {
      // PLAN0_READY is the semantic-plan boundary. Fingerprint construction
      // starts after it and is intentionally included in PLAN0 -> Provider.
      diagnostics.plan0ReadyAt = typeof scfContext.handlerOrigin === 'bigint'
        ? Number(process.hrtime.bigint() - scfContext.handlerOrigin) / 1e6
        : monotonicElapsedMs(diagnostics);
      recordRecommendationStage(diagnostics, 'PLAN0_READY', {
        elapsedMs: diagnostics.plan0ReadyAt,
        batchId: v2BatchId,
        fields: { planId: plan.planId, cardIndex: 0 },
      });
    }
    let entry;
    try {
      entry = buildProductionRendererEntry(plan, recommendation, 0, recommendation?.outfitKey, (stage, fields) => {
        recordRecommendationStage(diagnostics, `CARD0_INITIAL_${stage}`, {
          batchId: v2BatchId,
          fields: { cardIndex: 0, ...fields },
        });
      });
      diagnostics.workCounts.card0RendererEntryBuild += 1;
      firstCardRendererEntry = entry;
      recordRecommendationStage(diagnostics, 'FINGERPRINT_READY', {
        batchId: v2BatchId,
        fields: { planId: plan.planId, cardIndex: 0 },
      });
    } catch { /* Observations cannot alter first-card admission. */ }
    try {
      if (!entry) return;
      // The orchestrator owns the work; observe injected async hook failures.
      const admissionProgress = scfContext.onFirstCardReady({
        entry,
        recommendation,
        plan,
        batchId: v2BatchId,
        inputIdentityHash: candidatePoolIdentity.identityHash,
      });
      void Promise.resolve(admissionProgress).catch(() => undefined);
      return admissionProgress;
    } catch { /* Admission failure cannot invalidate a completed plan. */ }
  };
  if (!recommendations) {
    diagnostics.workCounts.candidateGeneration += 1;
    const candidateGenerationStartedAt = Date.now();
    recommendations = await generateRuleRecommendations({
      clothes,
      scene,
      weather,
      weatherMode,
      recommendationProfile,
      excludeClothingIdSets: exclude,
      excludedOutfitKeys,
      maxResults: requestedCount,
      debugRecommendationAudit,
      timings: diagnostics.timings,
      diagnostics,
      onFirstCardMaterialized: ({ recommendation }) => {
        firstCardPlanAttempted = true;
        recordRecommendationStage(diagnostics, 'FINAL_OUTFIT_READY', {
          batchId: v2BatchId,
          fields: { outfitKey: recommendation.outfitKey },
        });
        recordRecommendationStage(diagnostics, 'PLAN0_BUILD_START', {
          batchId: v2BatchId,
          fields: { outfitKey: recommendation.outfitKey },
        });
        try {
          firstCardPlan = buildRecommendationNarrativePlanV2(recommendation, {
            scene,
            weather: weatherSnapshot,
            recommendationInstanceId: `${diagnostics.auditId || v2BatchId}:0`,
          });
        } catch (error) {
          firstCardFailureCode = readShadowFailureCode(error);
          return;
        }
        recordRecommendationStage(diagnostics, 'PLAN0_BUILD_DONE', {
          batchId: v2BatchId,
          fields: { planId: firstCardPlan.planId },
        });
        return notifyFirstCard({ plan: firstCardPlan, recommendation });
      },
    });
    recordServerPhase(diagnostics, 'candidateGeneration', candidateGenerationStartedAt);
    candidatePoolPersistenceInput = {
      candidatePoolId: recommendationBatchId,
      candidates: recommendations.candidatePoolCandidates,
      debugCandidatePoolProjection: event.debugCandidatePoolProjection === true,
    };
  }
  diagnostics.executionMode = executionMode;
  recordRecommendationStage(diagnostics, 'runtime:selectionDone');
  // C2: selection/materialization and card order are frozen. Narrative Plans are
  // complete and bound before persistence is scheduled, so only async dispatch
  // acceptance—not provider completion—may delay the recommendation response.
  recordRecommendationStage(diagnostics, 'NARRATIVE_PLANS_1_7_BUILD_START', { batchId: v2BatchId });
  const stylingPlans = firstCardPlanAttempted
    ? buildStylingPlansWithFirstCard({
      recommendations,
      firstCardPlan,
      firstCardFailureCode,
      scene,
      weather: weatherSnapshot,
      recommendationInstanceSeed: diagnostics.auditId || v2BatchId,
    })
    : runRecommendationStylingShadowV2Safely({
    recommendations,
    scene,
    weather: weatherSnapshot,
    recommendationInstanceSeed: diagnostics.auditId || v2BatchId,
    telemetrySampleRate: 0,
    onPlanReady: notifyFirstCard,
  });
  recordRecommendationStage(diagnostics, 'NARRATIVE_PLANS_1_7_BUILD_DONE', {
    batchId: v2BatchId,
    fields: { planCount: stylingPlans?.plans?.length || 0 },
  });
  diagnostics.batchId = v2BatchId;
  recordNarrativePlansReady(diagnostics, recommendations, stylingPlans);
  recordRecommendationStage(diagnostics, 'runtime:c2', { batchId: v2BatchId });
  diagnostics.workCounts.narrativePlanBuild += stylingPlans?.plans?.length || 0;
  return createRecommendationResult({
    identity: candidatePoolIdentity,
    executionState: {
      executionMode,
      cacheHit,
      cacheMissReason,
      candidatePoolAgeMs,
      countContract: recommendations.countContract,
      limited: recommendations.limited === true,
      exhausted: recommendations.exhausted === true,
    },
    outfits: recommendations,
    narrativePlans: stylingPlans?.plans || [],
    evidence: {
      sceneContract,
      weatherSnapshot,
      availability: recommendations.countContract,
      diagnostics,
    },
    metadata: {
      event,
      openid: OPENID,
      scene,
      sceneContract,
      targetDate,
      timeOfDay: event.timeOfDay || 'all_day',
      weatherMode,
      weatherSnapshot,
      now,
      batchId: v2BatchId,
      candidatePoolPersistenceInput,
      debugRecommendationAudit,
      narrativePlanStatus: stylingPlans?.diagnostics?.status,
      firstCardRendererEntry,
    },
  });
}

async function prepareProductionRecommendationWork(core, diagnostics, context = {}) {
  const metadata = core?.metadata || {};
  let candidatePoolCacheFillPlan = null;
  const candidatePoolInput = metadata.candidatePoolPersistenceInput;
  if (candidatePoolInput) {
    diagnostics.workCounts.candidatePoolPersistence += 1;
    const policyInput = context.candidatePoolCachePolicy
      || resolveCandidatePoolCachePolicyInput(metadata.event);
    const decision = decideCandidatePoolCacheFill({
      ...policyInput,
      elapsedMs: policyInput.elapsedMs ?? monotonicElapsedMs(diagnostics) ?? 0,
    });
    candidatePoolCacheFillPlan = createCandidatePoolCacheFillPlan({
      decision,
      execute: () => persistGeneratedCandidatePool({
        diagnostics, candidatePoolId: candidatePoolInput.candidatePoolId,
        identity: core.identity, candidates: candidatePoolInput.candidates,
        debugRecommendationAudit: metadata.debugRecommendationAudit,
        debugCandidatePoolProjection: candidatePoolInput.debugCandidatePoolProjection,
      }),
    });
    diagnostics.candidatePoolCacheFillDecision = decision;
    diagnostics.candidatePoolSaveStatus = 'not_started';
    diagnostics.candidatePoolSaveReason = decision.reason;
    if (decision.decision !== 'await') {
      recordRecommendationStage(diagnostics, 'POOL_SERIALIZE_DONE', {
        fields: { status: 'NOT_ON_CRITICAL_PATH', reason: decision.reason },
      });
      recordRecommendationStage(diagnostics, 'POOL_SAVE_DONE', {
        fields: { status: 'NOT_ON_CRITICAL_PATH', reason: decision.reason },
      });
    }
  }
  const responseCopyJob = { status: 'pending', initialCopies: [], dispatch: { accepted: false } };
  let copyJobPromise = Promise.resolve(null);
  let copyOverlayPromise = Promise.resolve(null);
  let firstCardInteractive = null;
  let rendererEntries = [];
  const plans = Array.isArray(core.narrativePlans) ? core.narrativePlans : [];
  if (core.outfits.length > 0
    && metadata.narrativePlanStatus === 'completed'
    && plans.length === core.outfits.length) {
    recordRecommendationStage(diagnostics, 'ALL_RENDERER_ENTRIES_BUILD_START', { batchId: metadata.batchId });
    const entries = [];
    const buildEntry = (position) => {
      const plan = plans[position];
      recordRecommendationStage(diagnostics, 'CARDS_1_7_RENDERER_ENTRY_BUILD_START', {
        batchId: metadata.batchId,
        fields: { cardIndex: position },
      });
      const entry = buildProductionRendererEntry(
        plan,
        core.outfits[position],
        position,
        core.outfits[position]?.outfitKey,
        (stage, fields) => recordRecommendationStage(diagnostics, `CARD_${position}_${stage}`, {
          batchId: metadata.batchId,
          fields: { cardIndex: position, ...fields },
        }),
      );
      recordRecommendationStage(diagnostics, 'CARDS_1_7_RENDERER_ENTRY_BUILD_DONE', {
        batchId: metadata.batchId,
        fields: { cardIndex: position },
      });
      return entry;
    };
    if (metadata.firstCardRendererEntry) {
      entries.push(metadata.firstCardRendererEntry);
      recordRecommendationStage(diagnostics, 'CARD0_RENDERER_ENTRY_REUSED', {
        batchId: metadata.batchId,
        fields: { cardIndex: 0 },
      });
    } else {
      entries.push(buildEntry(0));
    }
    rendererEntries = entries;
    const remainingRendererEntriesPromise = new Promise((resolve) => {
      setImmediate(() => {
        for (let position = 1; position < plans.length; position += 1) entries.push(buildEntry(position));
        recordRecommendationStage(diagnostics, 'ALL_RENDERER_ENTRIES_BUILD_DONE', {
          batchId: metadata.batchId,
          fields: { entryCount: entries.length },
        });
        resolve(entries);
      });
    });
    void remainingRendererEntriesPromise.catch(() => undefined);
    // The bounded milestone owns one durable card0 job. Remaining cards keep
    // their deterministic safe copy and are not part of first-card completion.
    const firstCardEntries = entries.slice(0, 1);
    copyJobPromise = context.firstCardCopyJobPromise || prepareRecommendationCopyJob({
      database: db,
      openid: metadata.openid,
      batchId: metadata.batchId,
      inputIdentityHash: core.identity.identityHash,
      rendererVersion: PRODUCTION_RENDERER_VERSION,
      entries: firstCardEntries,
      auditId: diagnostics.auditId,
      executionMode: 'interactive',
      onPreparationStage: (stage, fields) => recordRecommendationStage(diagnostics, stage, {
        batchId: metadata.batchId,
        fields,
      }),
      onDatabaseOperation: (operation) => recordDatabaseOperation(diagnostics, operation),
    })
      .then((job) => { Object.assign(responseCopyJob, job || {}); return job; })
      .catch((error) => {
        responseCopyJob.status = 'failed_open';
        responseCopyJob.dispatch = { accepted: false };
        console.warn('[RecommendationCopyDispatchFailOpen]', { auditId: diagnostics.auditId, batchId: metadata.batchId, failureCode: getRecommendationErrorCode(error) });
        return null;
      });
    diagnostics.workCounts.batchAdmission += 1;
    copyOverlayPromise = copyJobPromise.then((job) => new Promise((resolve) => {
      setImmediate(async () => {
        if (!job?.jobId) { resolve(null); return; }
        recordRecommendationStage(diagnostics, 'CANONICAL_OVERLAY_START', {
          batchId: metadata.batchId,
          fields: { onCriticalPath: false },
        });
        try {
          const overlay = await readRecommendationCopyOverlay(db, metadata.openid, metadata.batchId, PRODUCTION_RENDERER_VERSION);
          if (overlay.copies.length > 0) responseCopyJob.initialCopies = overlay.copies;
          recordRecommendationStage(diagnostics, 'CANONICAL_OVERLAY_DONE', {
            batchId: metadata.batchId,
            fields: { onCriticalPath: false, status: overlay.status },
          });
          resolve(overlay);
        } catch {
          recordRecommendationStage(diagnostics, 'CANONICAL_OVERLAY_DONE', {
            batchId: metadata.batchId,
            fields: { onCriticalPath: false, status: 'failed_open' },
          });
          resolve(null);
        }
      });
    }));
    firstCardInteractive = {
      resolveAdmission: async () => {
        const job = await copyJobPromise;
        if (!job) return { entry: null, cachedCopy: null };
        return {
          entry: job.entries?.[0] || null,
          cachedCopy: job.initialCopies?.find((copy) => copy.cardIndex === 0) || null,
        };
      },
      persistCanonicalCopy: async (copy) => {
        const job = await copyJobPromise;
        const entry = job?.entries?.[0];
        if (!job || !entry
          || entry.preparedEntry?.plan?.planId !== copy?.planId
          || entry.renderInputFingerprint !== copy?.renderInputFingerprint) {
          throw new Error('VOICE_RENDERER_OUTPUT_PLAN_BINDING');
        }
        const stored = await persistValidatedCanonicalCopy(
          db,
          { ...job, _openid: metadata.openid },
          entry,
          copy,
        );
        return {
          outfitKey: entry.outfitKey,
          cardIndex: entry.position,
          text: stored.text,
          source: 'ai_cache',
          availableAt: stored.availableAt,
          rendererVersion: stored.rendererVersion,
        };
      },
      // If admission itself missed the interactive deadline, the orchestrator
      // invokes this only after the safe response. It remains in-process and
      // uses the same canonical renderer/validator contract as the first-card
      // path; no SCF event is needed for the normal request.
      materializeFirstCard: async ({ timeoutMs, onAuditStage, attemptId, failureContext } = {}) => {
        const job = await copyJobPromise;
        const entry = job?.entries?.[0];
        if (!job || !entry) return { status: 'FAIL', reason: 'NO_INTERACTIVE_RENDERER' };
        const renderer = context.renderFirstCardCanonical || renderFirstCardCanonical;
        const rendered = await renderer({
          entry,
          rendererConfig: {
            timeoutMs: Math.max(1, Math.floor(Number(timeoutMs) || 6000)),
            attemptId,
            failureContext: { ...(failureContext || {}), attemptId },
            onAuditStage,
          },
        });
        const status = String(rendered?.status || '').toUpperCase();
        if (status !== 'SUCCESS') {
          return { status: 'FAIL', reason: rendered?.failureType || 'PROVIDER_FAIL', result: rendered, ...(rendered?.failure ? { failure: rendered.failure } : {}) };
        }
        return { status: 'SUCCESS', copy: rendered.copy || rendered.canonicalCopy };
      },
      completeCopyJob: async () => {
        if (typeof context.settleFirstCardCopyJob === 'function') {
          return context.settleFirstCardCopyJob({ status: 'SUCCESS' });
        }
        const job = await copyJobPromise;
        if (!job?.jobId) throw new Error('COPY_JOB_ID_REQUIRED');
        return settleInteractiveRecommendationCopyJob(db, job.jobId, { status: 'SUCCESS' });
      },
      markCopyJobRetryable: async ({ reason, error, result } = {}) => {
        if (typeof context.markFirstCardCopyJobRetryable === 'function') {
          return context.markFirstCardCopyJobRetryable({ reason, error, result });
        }
        const job = await copyJobPromise;
        if (!job?.jobId) return { updated: false, status: 'not_found' };
        const normalizedReason = readString(reason) || 'PROVIDER_FAIL';
        const failedStage = normalizedReason === 'VALIDATOR_FAIL'
          ? 'validation'
          : normalizedReason === 'PERSIST_FAIL' ? 'canonical_write' : 'provider';
        return settleInteractiveRecommendationCopyJob(db, job.jobId, {
          status: 'FAIL',
          failedStage,
          failureCode: readString(result?.failureCode)
            || (error ? getRecommendationErrorCode(error) : normalizedReason),
        });
      },
      applyCanonicalToResponse: applyFirstCardCanonicalToResponse,
    };
  } else {
    responseCopyJob.status = 'noop';
  }
  const persistCanonicalCopy = async (copy) => {
    const job = await copyJobPromise;
    const entry = job?.entries?.find((candidate) => candidate.preparedEntry?.plan?.planId === copy?.planId);
    if (!entry) throw new Error('VOICE_RENDERER_OUTPUT_PLAN_BINDING');
    return persistValidatedCanonicalCopy(db, { ...job, _openid: metadata.openid }, entry, copy);
  };
  return {
    batchId: metadata.batchId,
    responseCopyJob,
    copyJobPromise,
    copyOverlayPromise,
    candidatePoolCacheFillPlan,
    // Pool fill is intentionally not an orchestrator background task. It is
    // started only after required recommendation persistence and an explicit
    // measured-budget decision.
    candidatePoolPersistPromise: null,
    tasks: [copyJobPromise, copyOverlayPromise],
    narrativePlans: plans,
    rendererEntries,
    firstCardInteractive,
    narrativePayload: {
      plans,
      entries: rendererEntries,
      batchId: metadata.batchId,
      recommendations: core.outfits,
      copyJobPromise,
      persistCanonicalCopy,
    },
  };
}

function applyFirstCardCanonicalToResponse(response, canonicalCopy) {
  const cards = Array.isArray(response?.light?.cards) ? response.light.cards : [];
  const first = cards[0];
  if (!first || !canonicalCopy || canonicalCopy.cardIndex !== 0
    || canonicalCopy.outfitKey !== first.outfitKey || !readString(canonicalCopy.text)) {
    return response;
  }
  return {
    ...response,
    light: {
      ...response.light,
      cards: [{
        ...first,
        todayReason: canonicalCopy.text,
        copySource: 'ai_cache',
        aiState: 'ready',
        ...(canonicalCopy.availableAt ? { canonicalAvailableAt: canonicalCopy.availableAt } : {}),
      }, ...cards.slice(1)],
    },
  };
}

async function persistAndAssembleProductionRecommendation(core, prepared, diagnostics) {
  const metadata = core.metadata;
  const response = await generateRecommendationV2({
    event: metadata.event,
    recommendations: core.outfits,
    batchId: metadata.batchId,
    copyJob: prepared.responseCopyJob,
    openid: metadata.openid,
    sceneContract: metadata.sceneContract,
    scene: metadata.scene,
    targetDate: metadata.targetDate,
    timeOfDay: metadata.timeOfDay,
    weatherMode: metadata.weatherMode,
    weatherSnapshot: metadata.weatherSnapshot,
    candidatePoolIdentity: core.identity,
    now: metadata.now,
    diagnostics,
  });
  const cacheFillPlan = prepared?.candidatePoolCacheFillPlan;
  let candidatePoolId = core?.executionState?.cacheHit === true
    ? readString(metadata.event?.recommendationBatchId) || null
    : null;
  if (cacheFillPlan?.decision?.decision === 'await') {
    const fillResult = await cacheFillPlan.start();
    candidatePoolId = fillResult?.status === 'saved'
      ? readString(fillResult.candidatePoolId) || null
      : null;
    diagnostics.candidatePoolSaveStatus = fillResult?.status || 'failed_open';
    diagnostics.candidatePoolSaveReason = fillResult?.reason || null;
  }
  return { ...response, candidatePoolId };
}

function resolveCandidatePoolCachePolicyInput(event = {}) {
  const configuredP95 = Number(process.env.RECOMMENDATION_CANDIDATE_POOL_SAVE_P95_MS);
  const productionProbe = event.performanceDiagnostics === true
    && readString(event.acceptanceRunId).startsWith('production-smoke-');
  return {
    homepageBudgetMs: FIRST_CARD_VISIBLE_TARGET_MS,
    measuredSaveP95Ms: Number.isFinite(configuredP95) && configuredP95 >= 0
      ? configuredP95
      : productionProbe ? 0 : undefined,
    clientReserveMs: CLIENT_VISIBLE_RESERVE_MS,
    safetyMarginMs: 0,
  };
}

async function materializeRecommendationCanonicalCopyV2(event, {
  database = db,
  runVoiceRenderer = runRecommendationVoiceRendererShadowV2Safely,
} = {}) {
  if (!isRecommendationCanonicalCopyRuntimeV2Enabled(event)) {
    throw createBusinessError('CANONICAL_COPY_RUNTIME_V2_DISABLED', 'canonical copy runtime v2 is disabled');
  }
  const { OPENID } = cloud.getWXContext();
  const recommendationBatchId = readString(event.recommendationBatchId);
  if (!recommendationBatchId || recommendationBatchId.length > 160) {
    throw createBusinessError('CANONICAL_COPY_BATCH_ID_INVALID', 'recommendationBatchId is required');
  }
  const response = await database.collection('outfits')
    .where({ _openid: OPENID, recommendationBatchId })
    .limit(8)
    .get();
  const records = (Array.isArray(response.data) ? response.data : [])
    .filter((record) => record?._id && record?.canonicalRecommendationCopyV2)
    .sort((left, right) => (
      Number(left.canonicalRecommendationCopyV2?.batchIndex)
      - Number(right.canonicalRecommendationCopyV2?.batchIndex)
    ));
  if (records.length === 0) {
    return {
      version: 'recommendation-canonical-copy-materialization-v2.0',
      status: 'not_found',
      recommendationBatchId,
      recordCount: 0,
      materializedCount: 0,
    };
  }
  const pending = records.filter((record) => {
    const canonical = record.canonicalRecommendationCopyV2;
    return !(canonical.source === 'ai_cache' && canonical.aiState === 'ready')
      && record.recommendationVoiceMaterializationV2;
  });
  if (pending.length === 0) {
    return {
      version: 'recommendation-canonical-copy-materialization-v2.0',
      status: 'ready_cache_hit',
      recommendationBatchId,
      recordCount: records.length,
      materializedCount: 0,
      cacheHitCount: records.length,
    };
  }
  const result = await runVoiceRenderer({
    preparedEntries: pending.map((record) => record.recommendationVoiceMaterializationV2),
    mode: 'batch',
    cacheMode: 'use',
    includeCopies: true,
  });
  if (result.status !== 'completed') {
    const failureCode = Object.keys(result.failureCodes || {})[0] || 'VOICE_RENDERER_FAILED';
    await Promise.all(pending.map((record) => persistCanonicalCopyMaterialization(database, record, {
      status: 'failed',
      failureCode,
    })));
    return {
      version: 'recommendation-canonical-copy-materialization-v2.0',
      status: 'failed_open',
      recommendationBatchId,
      recordCount: records.length,
      materializedCount: 0,
      failureCode,
      latencyMs: Number(result.latencyMs) || 0,
    };
  }
  const copiesByPlanId = new Map((Array.isArray(result.materializedCopies) ? result.materializedCopies : [])
    .map((copy) => [copy.planId, copy]));
  let materializedCount = 0;
  let mismatchCount = 0;
  await Promise.all(pending.map(async (record) => {
    const planId = record.recommendationVoiceMaterializationV2?.plan?.planId;
    const copy = copiesByPlanId.get(planId);
    const canonical = buildMaterializedCanonicalCopy(record.canonicalRecommendationCopyV2, copy);
    if (!canonical) {
      await persistCanonicalCopyMaterialization(database, record, {
        status: 'failed',
        failureCode: 'VOICE_RENDERER_COPY_MISMATCH',
      });
      mismatchCount += 1;
      return;
    }
    await persistCanonicalCopyMaterialization(database, record, { status: 'ready', canonical });
    materializedCount += 1;
  }));
  return {
    version: 'recommendation-canonical-copy-materialization-v2.0',
    status: mismatchCount === 0 ? 'ready' : 'partially_failed_open',
    recommendationBatchId,
    recordCount: records.length,
    materializedCount,
    mismatchCount,
    cacheHitCount: Number(result.cacheHitCount) || 0,
    latencyMs: Number(result.latencyMs) || 0,
    ttftMs: Number(result.ttftMs) || 0,
  };
}

async function runRecommendationCopyJobV2(event, {
  database = db,
  consumeStream = consumeProductionRendererStream,
} = {}) {
  const jobId = readString(event.jobId);
  if (!jobId || jobId.length > 96) throw createBusinessError('COPY_JOB_ID_REQUIRED', 'jobId is required');
  const acquired = await acquireRecommendationCopyJob(database, jobId, readString(event.dispatchToken));
  if (!acquired.acquired) {
    return {
      version: PRODUCTION_RENDERER_VERSION,
      status: acquired.status,
      jobId,
      providerRequestCount: 0,
    };
  }
  const { job, leaseToken } = acquired;
  const { cachedCopies: cachedNow, misses } = await resolveRecommendationCopyJobMisses(database, job);
  let readyCount = Math.max(0, cachedNow.length - (Number(job.cacheHitCount) || 0));
  let invalidCount = 0;
  let providerRequestCount = 0;
  let failedStage = '';
  let failureCode = '';
  try {
    if (misses.length > 0) {
      try {
        await markRecommendationCopyJobProgress(database, job, leaseToken, 'providerStartedAt');
      } catch { /* Diagnostics must not block the fail-open provider path. */ }
      const summary = await consumeStream({
        preparedEntries: misses.map((entry) => entry.preparedEntry),
        onValidated: async (copy) => {
          try {
            await markRecommendationCopyJobProgress(database, job, leaseToken, 'firstValidatedAt');
          } catch { /* Diagnostics must not block canonical persistence. */ }
          const entry = misses.find((candidate) => candidate.preparedEntry?.plan?.planId === copy.planId);
          if (!entry || copy.renderInputFingerprint !== entry.renderInputFingerprint) {
            invalidCount += 1;
            failedStage ||= 'validation';
            failureCode ||= 'VOICE_RENDERER_OUTPUT_PLAN_BINDING';
            return;
          }
          try {
            await persistValidatedCanonicalCopy(database, job, entry, copy);
            readyCount += 1;
          } catch (error) {
            invalidCount += 1;
            failedStage ||= 'canonical_write';
            failureCode ||= getRecommendationErrorCode(error);
          }
        },
        onInvalid: async (issue) => {
          invalidCount += 1;
          failedStage ||= 'validation';
          failureCode ||= readString(issue?.error)
            || readString(issue?.failures?.[0])
            || 'VOICE_RENDERER_VALIDATION_FAILED';
        },
      });
      providerRequestCount = Number(summary?.requestCount ?? summary?.providerCalls) || 0;
      if (!failureCode) failureCode = readString(summary?.failureCode);
      if (failureCode && !failedStage) failedStage = 'provider';
    }
  } catch (error) {
    failedStage = 'provider';
    failureCode = getRecommendationErrorCode(error);
  }
  const finished = await finishRecommendationCopyJob(database, job, leaseToken, {
    readyCount,
    invalidCount,
    failedStage,
    failureCode,
  });
  return {
    version: PRODUCTION_RENDERER_VERSION,
    model: PRODUCTION_MODEL,
    promptVersion: PRODUCTION_PROMPT_VERSION,
    status: finished.status || 'failed_open',
    jobId,
    providerRequestCount,
    readyCount: finished.readyCount || 0,
    invalidCount: finished.invalidCount || 0,
    failureCode,
  };
}

async function getRecommendationCopyOverlayV2(event, database = db) {
  const { OPENID } = cloud.getWXContext();
  const batchId = readString(event.recommendationBatchId || event.batchId);
  if (!batchId || batchId.length > 160) {
    throw createBusinessError('CANONICAL_OVERLAY_BATCH_ID_REQUIRED', 'recommendationBatchId is required');
  }
  return readRecommendationCopyOverlay(database, OPENID, batchId, PRODUCTION_RENDERER_VERSION);
}

async function persistCanonicalCopyMaterialization(database, record, update) {
  const existing = record.canonicalRecommendationCopyV2;
  const canonical = update.status === 'ready'
    ? update.canonical
    : buildFailedCanonicalCopy(existing, update.failureCode);
  if (!canonical) return;
  const text = canonical.text;
  const copyContract = record.copyContract
    ? { ...record.copyContract, todayReason: text }
    : record.copyContract;
  const data = {
    canonicalRecommendationCopyV2: replaceDocumentField(database, canonical),
    reason: text,
    reasoning: text,
    ...(copyContract ? { copyContract: replaceDocumentField(database, copyContract) } : {}),
    updatedAt: new Date().toISOString(),
  };
  await database.collection('outfits').doc(record._id).update({ data });
}

function replaceDocumentField(database, value) {
  return typeof database?.command?.set === 'function' ? database.command.set(value) : value;
}

// Public adapter for the production HTTP function; callFunction continues to
// enter through exports.main and therefore retains its Event/P1/P2/P3 shape.
exports.runProductionRecommendationRuntime = runProductionRecommendationRuntime;
exports.createRecommendationDiagnostics = createRecommendationDiagnostics;
exports.recordRecommendationStage = recordRecommendationStage;
exports.emitRecommendationServerDone = emitRecommendationServerDone;

function createRecommendationSceneContract(inputScene) {
  const normalizedSceneKey = normalizeScene(inputScene || 'home');
  const sceneKey = Object.hasOwn(RECOMMENDATION_SCENE_LABELS, normalizedSceneKey)
    ? normalizedSceneKey
    : 'home';
  return {
    sceneKey,
    scene: RECOMMENDATION_SCENE_LABELS[sceneKey],
  };
}

async function persistGeneratedCandidatePool({
  diagnostics,
  candidatePoolId,
  identity,
  candidates,
  debugRecommendationAudit,
  debugCandidatePoolProjection = false,
}) {
  const startedAt = Date.now();
  recordRecommendationStage(diagnostics, 'runtime:candidatePoolPersistenceStart');
  recordRecommendationStage(diagnostics, 'POOL_SAVE_START');
  const poolPersist = await tryPersistCandidatePool({
    database: db,
    candidatePoolId,
    identity,
    candidates,
    now: Date.now(),
    auditId: diagnostics.auditId,
    debugRecommendationAudit,
    debugCandidatePoolProjection,
    onStage: (stage, fields) => recordRecommendationStage(diagnostics, stage, { fields }),
  });
  diagnostics.timings.candidatePoolSaveMs = Date.now() - startedAt;
  diagnostics.candidatePoolPayloadBytes = Math.max(
    0,
    Number(poolPersist.serializedBytes)
      || Number(poolPersist.manifestBytes || 0) + Number(poolPersist.chunksBytes || 0),
  );
  recordServerPhase(diagnostics, 'candidatePoolPersistence', startedAt);
  diagnostics.timings.candidatePoolPlanMs = poolPersist.planBuildMs || 0;
  diagnostics.timings.candidatePoolSerializationMs = poolPersist.serializationMs || 0;
  diagnostics.timings.candidatePoolChunkWriteMs = poolPersist.chunkWriteMs || 0;
  diagnostics.timings.candidatePoolValidationMs = poolPersist.validationMs || 0;
  diagnostics.timings.candidatePoolManifestWriteMs = poolPersist.manifestWriteMs || 0;
  diagnostics.databaseOps.reads += poolPersist.dbReadCount || 0;
  diagnostics.databaseOps.writes += poolPersist.dbWriteCount || 0;
  diagnostics.candidatePoolSaveStatus = poolPersist.status;
  diagnostics.candidatePoolSaveReason = poolPersist.reason;
  diagnostics.candidatePoolSerializedBytes = poolPersist.serializedBytes;
  diagnostics.candidatePoolChunkCount = poolPersist.chunkCount;
  diagnostics.candidatePoolManifestBytes = poolPersist.manifestBytes || 0;
  diagnostics.candidatePoolChunksBytes = poolPersist.chunksBytes || 0;
  diagnostics.candidatePoolChunkWriteTimings = poolPersist.chunkWriteTimings || [];
  diagnostics.candidatePoolMaxActiveChunkWrites = poolPersist.maxActiveChunkWrites || 0;
  diagnostics.candidatePoolValidationReadCount = poolPersist.validationReadCount || 0;
  diagnostics.candidatePoolValidationMode = poolPersist.validationMode || 'local_checksum_after_awaited_set';
  diagnostics.candidatePoolCleanupAttempted = poolPersist.cleanupAttempted === true;
  diagnostics.candidatePoolCleanupDeletedCount = poolPersist.cleanupDeletedCount || 0;
  diagnostics.candidatePoolCleanupFailedCount = poolPersist.cleanupFailedCount || 0;
  diagnostics.candidatePoolPhaseTiming = poolPersist.phaseTiming
    ? {
        ...poolPersist.phaseTiming,
        wrapperWallMs: diagnostics.timings.candidatePoolSaveMs,
        wrapperDeltaMs: Math.max(
          0,
          diagnostics.timings.candidatePoolSaveMs - Number(poolPersist.phaseTiming.totalWallMs || 0),
        ),
      }
    : null;
  recordRecommendationStage(diagnostics, 'runtime:candidatePoolPersistenceDone', {
    fields: { status: poolPersist.status || 'unknown' },
  });
  recordRecommendationStage(diagnostics, 'POOL_SAVE_DONE', {
    fields: { status: poolPersist.status || 'unknown' },
  });
  return poolPersist;
}

function readAuditId(value) {
  if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 80);
  return `rec_srv_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function getRecommendationErrorCode(error) {
  const value = error?.businessCode || error?.code || error?.name;
  return typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, 80) : 'UNKNOWN';
}

function getSafeRecommendationErrorMessage(error) {
  return typeof error?.message === 'string' ? error.message.slice(0, 240) : 'unknown error';
}

async function getOutfitDetail(event) {
  const source = event.source || event.type;
  if (source === 'favorite') return getFavoriteOutfitById(event.id);
  if (source === 'history') return getHistoryById(event.id);
  return getOutfit(event.id);
}

async function getOutfit(id) {
  const { OPENID } = cloud.getWXContext();
  if (!id) throw new Error('id is required');
  const outfit = await db.collection('outfits').doc(id).get();
  if (!outfit.data || outfit.data._openid !== OPENID) throw new Error('outfit not found');
  const clothes = await loadClothesByIds(OPENID, outfit.data.clothingIds || []);
  return enrichSingleOutfitState(toOutfit(outfit.data, clothes), { openid: OPENID });
}

async function renameOutfit(event) {
  const { OPENID } = cloud.getWXContext();
  const now = new Date().toISOString();
  const nextUserTitle = normalizeUserTitleInput(event.userTitle);
  validateUserTitle(nextUserTitle);

  const payload = normalizeOutfitPayload(event.outfit);
  let current = null;

  if (event.outfitId) {
    try {
      const res = await db.collection('outfits').doc(event.outfitId).get();
      if (res.data && res.data._openid === OPENID) current = res.data;
    } catch {
      current = null;
    }
  }

  const lookupKey = event.outfitKey || payload?.outfitKey || getOutfitKey(readBaseClothingIds(payload));
  if (!current && lookupKey) {
    current = await findOutfitByKey(OPENID, lookupKey);
  }

  if (!current && payload && readBaseClothingIds(payload).length > 0) {
    // A saved-list row carries card fields only. Use the stored snapshot if
    // renaming it needs to create the underlying outfit for the first time.
    const favorite = payload.outfitKind === 'favorite' && payload.id
      ? await readDocumentOrNull(db.collection('favorite_outfits').doc(payload.id))
      : null;
    const favoriteKey = favorite?.outfitKey || getOutfitKey(favorite?.clothingIds || []);
    const base = favorite?._openid === OPENID && !favorite.deletedAt && favoriteKey === lookupKey
      ? toSnapshotOutfit(favorite, 'favorite')
      : payload;
    current = await upsertOutfitByKey({
      openid: OPENID,
      base,
      patch: {},
      now,
    });
  }

  if (!current) throw new Error('outfit not found');

  const title = current.title || payload?.title || `${current.scene || payload?.scene || '今日'}搭配`;
  const displayTitle = getDisplayTitle({ userTitle: nextUserTitle, title }, `${current.scene || payload?.scene || '今日'}搭配`);
  const data = {
    userTitle: nextUserTitle,
    displayTitle,
    updatedAt: now,
  };

  await db.collection('outfits').doc(current._id).update({ data });

  const updated = {
    ...current,
    ...data,
    title,
  };
  const clothes = await loadClothesByIds(OPENID, updated.clothingIds || []);
  return enrichSingleOutfitState(toOutfit(updated, clothes), {
    openid: OPENID,
    targetDate: updated.targetDate || payload?.targetDate,
  });
}

async function updateFavorite(id, isFavorite, outfitPayload) {
  if (!isFavorite) {
    return removeFavoriteOutfit(id);
  }

  return saveFavoriteOutfit(id, outfitPayload);
}

async function confirmWear(id, date, outfitPayload) {
  return addOutfitHistory({
    id,
    outfit: outfitPayload,
    source: outfitPayload && outfitPayload.isFavorite ? 'favorite' : 'recommendation',
    sourceFavoriteOutfitId: outfitPayload && outfitPayload.isFavorite ? id : undefined,
    date,
  });
}

async function listOutfits(event) {
  if (event.isFavorite === true) return listFavoriteOutfits(event);
  if (shouldListWorn(event)) return listOutfitHistory(event);
  return listFavoriteOutfits(event);
}

async function getAiComment(event) {
  const context = await buildAiCommentContext(event);
  const aiReviewDebug = createAiCommentDebug('getAiComment', context);
  logAiReviewDebug('start', aiReviewDebug);
  const review = await readAiReview(context.reviewId);
  const cacheDecision = buildAiReviewCacheDecision(review, context, normalizeAiComment);
  updateAiReviewDebug(aiReviewDebug, {
    cacheDecision,
    aiAttempted: false,
    saved: false,
  });
  logAiReviewDebug('cache', aiReviewDebug);
  logAiReviewDebug('result', aiReviewDebug);
  return buildAiReviewResponse(context, review, {
    cacheHit: cacheDecision === 'hit',
    saved: false,
    aiReviewDebug,
  });
}

async function loadV2OutfitPayload(event) {
  const { OPENID } = cloud.getWXContext();
  const outfitKey = readString(event.outfitKey);
  const referenceId = readString(event.referenceId);
  const batchId = readString(event.batchId);
  if (!outfitKey || !batchId || !referenceId) throw createBusinessError('V2_OUTFIT_IDENTITY_REQUIRED', 'batchId, outfitKey and referenceId are required');
  const batchResult = await db.collection('recommendation_batches_v2')
    .where({ _openid: OPENID, batchId }).limit(1).get();
  const storedBatch = batchResult.data?.[0];
  const envelopeCard = resolveV2BatchEnvelopeCard(storedBatch, OPENID, batchId, outfitKey, referenceId);
  if (!envelopeCard) {
    throw createBusinessError('V2_BATCH_ENVELOPE_INVALID', 'V2 immutable batch envelope invalid');
  }
  const clothingIds = envelopeCard.clothingIds;
  if (!Array.isArray(clothingIds) || clothingIds.length === 0) {
    throw createBusinessError('V2_OUTFIT_REFERENCE_NOT_FOUND', 'V2 outfit reference not found');
  }
  const core = storedBatch.envelope.core;
  const [clothes, copyOverlay, favoriteMap, wornMap, outfitAsset] = await Promise.all([
    loadClothesByIds(OPENID, clothingIds),
    readRecommendationCopyOverlay(db, OPENID, batchId, PRODUCTION_RENDERER_VERSION),
    findV2FavoriteKeys(OPENID, [outfitKey]),
    findV2WornKeys(OPENID, [outfitKey], core.targetDate),
    findOutfitByKey(OPENID, outfitKey),
  ]);
  const itemsSnapshot = clothes.map((item) => snapshotFromClothing(item, null, item._id));
  const canonicalCopy = copyOverlay.copies.find((copy) => copy.outfitKey === outfitKey);
  const regeneratedReason = compileRecommendationReasonsV2({
    outfits: [{ items: clothes, scene: core.scene, weatherSnapshot: core.weatherSnapshot }],
    scene: core.scene,
    weather: core.weatherSnapshot,
  })[0]?.reason;
  const reason = canonicalCopy?.text
    || readString(envelopeCard.todayReason)
    || readString(outfitAsset?.reasoning)
    || readString(outfitAsset?.reason)
    || readString(regeneratedReason);
  const envelopeStyleTags = readStringArray(envelopeCard.styleTags);
  const assetStyleTags = readStringArray(outfitAsset?.styleTags);
  const styleTags = envelopeStyleTags.length > 0
    ? envelopeStyleTags
    : assetStyleTags.length > 0
      ? assetStyleTags
      : readSnapshotStyleTags(itemsSnapshot);
  const now = new Date().toISOString();
  return {
    id: outfitAsset?._id,
    title: envelopeCard.displayTitle,
    userTitle: outfitAsset?.userTitle,
    displayTitle: outfitAsset?.userTitle || outfitAsset?.displayTitle || envelopeCard.displayTitle,
    reason,
    todayReason: reason,
    styleTags,
    outfitKey,
    clothingIds,
    itemsSnapshot,
    items: clothes,
    source: 'recommend',
    scene: core.scene,
    targetDate: core.targetDate,
    timeOfDay: core.timeOfDay,
    weatherSnapshot: core.weatherSnapshot,
    weatherMode: core.weatherMode,
    recommendationBatchId: core.batchId,
    batchId: core.batchId,
    referenceId,
    isFavorite: favoriteMap.has(outfitKey),
    isWornToday: wornMap.has(outfitKey),
    incomplete: itemsSnapshot.length !== clothingIds.length,
    deletedItemCount: Math.max(0, clothingIds.length - itemsSnapshot.length),
    createdAt: storedBatch.createdAt || core.generatedAt || now,
    updatedAt: outfitAsset?.updatedAt || storedBatch.updatedAt || core.generatedAt || now,
    ...(canonicalCopy ? { canonicalCopy } : {}),
  };
}

async function getOutfitDetailV2(event) {
  const payload = await loadV2OutfitPayload(event);
  return {
    runtimeVersion: RECOMMENDATION_V2_RUNTIME_VERSION,
    schemaVersion: RECOMMENDATION_V2_SCHEMA_VERSION,
    batchId: event.batchId,
    outfitKey: event.outfitKey,
    referenceId: event.referenceId,
    detailIdentityReady: true,
    persistedDetailDocumentReady: false,
    ...(payload.canonicalCopy ? { canonicalCopy: payload.canonicalCopy } : {}),
    detail: {
      outfitKey: payload.outfitKey,
      referenceId: payload.referenceId,
      ...(payload.id ? { outfitId: payload.id } : {}),
      clothingIds: payload.clothingIds,
      items: payload.itemsSnapshot,
      displayTitle: payload.displayTitle,
      userTitle: payload.userTitle,
      todayReason: payload.todayReason,
      styleTags: payload.styleTags,
      incomplete: payload.incomplete,
      deletedItemCount: payload.deletedItemCount,
      scene: payload.scene,
      targetDate: payload.targetDate,
      timeOfDay: payload.timeOfDay,
      weatherSnapshot: payload.weatherSnapshot,
      weatherMode: payload.weatherMode,
      recommendationBatchId: payload.recommendationBatchId,
      isFavorite: payload.isFavorite,
      isWornToday: payload.isWornToday,
      createdAt: payload.createdAt,
      updatedAt: payload.updatedAt,
    },
  };
}

async function updateFavoriteV2(event) {
  const payload = await loadV2OutfitPayload(event);
  if (event.isFavorite === true) await saveFavoriteOutfit(undefined, payload);
  else await removeFavoriteOutfit(undefined, payload.outfitKey);
  return {
    batchId: event.batchId,
    outfitKey: event.outfitKey,
    isFavorite: event.isFavorite === true,
    referenceId: stableReferenceId(cloud.getWXContext().OPENID, event.outfitKey),
  };
}

async function confirmWearV2(event) {
  const payload = await loadV2OutfitPayload(event);
  await addOutfitHistory({
    outfit: payload,
    source: 'recommendation',
    date: event.date,
  });
  return {
    batchId: event.batchId,
    outfitKey: event.outfitKey,
    isWornToday: true,
    referenceId: stableReferenceId(cloud.getWXContext().OPENID, event.outfitKey),
  };
}

async function generateAiComment(event) {
  let context = null;
  let lease = null;
  let aiReviewDebug = null;

  try {
    context = await buildAiCommentContext(event);
    aiReviewDebug = createAiCommentDebug('aiComment', context);
    logAiReviewDebug('start', aiReviewDebug);
    const forceRegenerate = event.forceRegenerate === true;
    lease = await acquireAiReviewLease(context, { forceRegenerate });
    updateAiReviewDebug(aiReviewDebug, {
      cacheDecision: getAiReviewCacheDecision(lease),
      aiAttempted: false,
      saved: false,
    });
    logAiReviewDebug('cache', aiReviewDebug);

    if (lease.cacheHit || lease.inProgress || lease.cooldown) {
      logAiReviewDebug('result', aiReviewDebug);
      return buildAiReviewResponse(context, lease.review, {
        cacheHit: Boolean(lease.cacheHit),
        saved: false,
        inProgress: Boolean(lease.inProgress),
        cooldown: Boolean(lease.cooldown),
        retryAfterMs: lease.retryAfterMs,
        errorCode: lease.inProgress ? 'AI_REVIEW_IN_PROGRESS' : lease.cooldown ? 'AI_REVIEW_COOLDOWN' : undefined,
        aiReviewDebug,
      });
    }

    const aiComment = await callAiCommentModel(context.evidenceInput, aiReviewDebug);
    let finishResult;
    try {
      finishResult = await finishAiReviewSuccess(context, lease.generationToken, aiComment);
    } catch (error) {
      updateAiReviewDebug(aiReviewDebug, {
        saved: false,
        errorCode: mapAiReviewErrorCode(error),
      });
      logAiReviewDebug('save', aiReviewDebug);
      throw error;
    }
    updateAiReviewDebug(aiReviewDebug, {
      fallbackUsed: aiComment.reviewSource === 'rule_fallback' || aiComment.source === 'rule_fallback',
      fallbackReason: aiComment.fallbackReason || '',
      saved: Boolean(finishResult.saved),
    });
    logAiReviewDebug('save', aiReviewDebug);
    const review = finishResult.review || await readAiReview(context.reviewId);
    logAiReviewDebug('result', aiReviewDebug);
    return buildAiReviewResponse(context, review, {
      cacheHit: false,
      saved: finishResult.saved,
      inProgress: finishResult.superseded && review?.status === 'generating',
      superseded: finishResult.superseded,
      aiReviewDebug,
    });
  } catch (error) {
    const errorCode = mapAiReviewErrorCode(error);
    if (aiReviewDebug) {
      const storageCause = error?.cause || error;
      updateAiReviewDebug(aiReviewDebug, {
        fallbackUsed: true,
        fallbackReason: getAiReviewFallbackReason(error),
        saved: false,
        errorCode,
        ...(errorCode === 'AI_REVIEW_STORAGE_UNAVAILABLE' || errorCode === 'AI_REVIEW_TRANSACTION_UNAVAILABLE'
          ? {
              storageErrorCode: String(storageCause?.errCode || storageCause?.code || storageCause?.name || ''),
              storageErrorMessage: String(storageCause?.errMsg || storageCause?.message || ''),
            }
          : {}),
      });
      logAiReviewDebug('fallback', aiReviewDebug);
    } else {
      // eslint-disable-next-line no-console
      console.warn('[xiaoda-review]', 'fallback', {
        requestId: '',
        action: 'aiComment',
        cacheDecision: 'context_failed',
        aiAttempted: false,
        fallbackUsed: true,
        fallbackReason: 'context_failed',
        saved: false,
        errorCode,
      });
    }
    const failureResult = context && lease?.generationToken
      ? await finishAiReviewFailure(context, lease.generationToken).catch(() => null)
      : null;
    const review = failureResult?.review || (context ? await readAiReview(context.reviewId).catch(() => null) : null);
    if (aiReviewDebug) logAiReviewDebug('result', aiReviewDebug);
    return {
      ...buildAiReviewResponse(context, review, {
        cacheHit: false,
        saved: false,
        fallback: true,
        retainedPrevious: Boolean(failureResult?.restored),
        errorCode,
        aiReviewDebug,
      }),
      success: false,
      message: getSafeAiReviewMessage(errorCode),
    };
  }
}

async function buildAiCommentContext(event) {
  const { OPENID } = cloud.getWXContext();
  const payload = normalizeOutfitPayload(event.outfit);
  const payloadIds = uniqueStrings([
    ...readBaseClothingIds(payload),
    ...readStringArray(event.clothingIds),
  ]);
  const requestedScene = normalizeAiCommentScene(event.scene || payload?.scene);
  const requestedOutfitKey = normalizeOutfitKey(event.outfitKey || payload?.outfitKey);
  const payloadOutfitKey = payloadIds.length > 0 ? getOutfitKey(payloadIds) : '';
  if (requestedOutfitKey && payloadOutfitKey && requestedOutfitKey !== payloadOutfitKey) {
    throw new Error('invalid_outfit_key');
  }

  const lookupOutfitKey = requestedOutfitKey || payloadOutfitKey;
  if (!lookupOutfitKey) throw new Error('outfit identity is required');

  const assetSource = await findAuthoritativeAiCommentAsset(OPENID, event, payload, lookupOutfitKey, requestedScene);
  const loadedSource = assetSource
    ? await buildAiCommentSourceFromOutfitAsset(OPENID, assetSource.asset, requestedScene, {
        useSnapshotItems: assetSource.kind === 'favorite' || assetSource.kind === 'history',
      })
    : await buildAiCommentSourceFromOwnedClothes(OPENID, payload, {
        outfitKey: lookupOutfitKey,
        scene: requestedScene,
        weather: event.weather,
        scores: event.scores,
        aestheticEvaluation: event.aestheticEvaluation,
        reason: event.reason,
      });
  const source = alignAiCommentSourceWithRequestedPresentation(
    canonicalizeAiCommentSource(loadedSource),
    payload,
  );
  if (!source.aestheticEvaluation && payload?.aestheticEvaluation) {
    source.aestheticEvaluation = payload.aestheticEvaluation;
  }
  if (!source.scene) throw new Error('scene is required');

  const evidenceInput = buildStylistEvidenceV1({
    outfit: {
      clothingIds: source.clothingIds,
      items: source.items,
      scene: source.scene,
      weatherSnapshot: source.weather,
      scores: source.scores,
      styleTags: source.styleTags,
      aestheticEvaluation: source.aestheticEvaluation,
      outfitItemRoles: source.outfitItemRoles,
      contentPlan: source.contentPlan,
      contentPlanVersion: source.contentPlanVersion,
      sceneIntent: source.sceneIntent,
      primaryBenefitCode: source.primaryBenefitCode,
    },
    scene: source.scene,
    weather: source.weather,
  });
  const inputHash = evidenceInput.inputDigest;
  const reviewId = getAiReviewId(OPENID, source.outfitKey, source.scene);

  return {
    openid: OPENID,
    reviewId,
    outfitKey: source.outfitKey,
    scene: source.scene,
    inputHash,
    inputDigest: evidenceInput.inputDigest,
    evidenceInput,
    evidenceVersion: evidenceInput.evidenceVersion,
    contentPlanVersion: evidenceInput.contentPlan?.version,
    sceneIntent: evidenceInput.contentPlan?.sceneIntent,
    primaryBenefitCode: evidenceInput.contentPlan?.primaryBenefit,
    promptVersion: AI_COMMENT_PROMPT_VERSION,
    reviewVersion: STYLIST_REVIEW_VERSION,
    copyPolicyVersion: COPY_POLICY_VERSION,
    voicePolicyVersion: VOICE_POLICY_VERSION,
    provider: AI_COMMENT_PROVIDER,
    model: AI_COMMENT_MODEL,
  };
}

async function buildAiCommentSourceFromOutfitAsset(openid, asset, requestedScene, { useSnapshotItems = false } = {}) {
  const clothingIds = uniqueStrings(asset.clothingIds || []);
  const outfitKey = getOutfitKey(clothingIds);
  if (!outfitKey) throw new Error('outfit asset has no clothing ids');
  const scene = normalizeAiCommentScene(asset.scene || requestedScene);
  const clothes = useSnapshotItems ? [] : await loadClothesByIds(openid, clothingIds);
  const items = buildAiCommentItemsFromAsset(asset, clothes, { useSnapshotItems });
  if (!items.length) throw new Error('outfit asset has no comment items');

  return {
    outfitKey,
    scene,
    weather: normalizeWeather(asset.weatherSnapshot || asset.weather) || null,
    items,
    clothingIds,
    scores: sanitizeScores(asset.scores || {}),
    styleTags: readStringArray(asset.styleTags),
    aestheticEvaluation: asset.aestheticEvaluation,
    ...pickOutfitStoryFields(asset),
    reason: normalizeAiCommentReason(asset.reasoning || asset.reason),
  };
}

function canonicalizeAiCommentSource(source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return source;
  const canonical = normalizeDefaultCopyAtResponseBoundary({
    ...source,
    weatherSnapshot: source.weatherSnapshot || source.weather,
  }, {
    scene: source.scene,
    weather: source.weatherSnapshot || source.weather,
    mode: 'saved_snapshot',
  });
  const canonicalStyleInsight = canonical.copyContract?.xiaodaStyleInsight || canonical.xiaodaStyleInsight;
  const canonicalContentPlan = canonical.contentPlan && canonicalStyleInsight
    ? { ...canonical.contentPlan, xiaodaStyleInsight: canonicalStyleInsight }
    : canonical.contentPlan;
  return {
    ...source,
    copyContract: canonical.copyContract,
    ...pickRecommendationCopyContractFields(canonical),
    ...pickOutfitStoryFields({ ...canonical, contentPlan: canonicalContentPlan }, source),
  };
}

function alignAiCommentSourceWithRequestedPresentation(source, payload) {
  if (!source || !payload) return source;
  const requestedPlan = normalizeContentPlan(payload.contentPlan);
  const requestedInsight = requestedPlan?.xiaodaStyleInsight;
  const contractInsight = payload.copyContract?.xiaodaStyleInsight;
  const currentPresentation = payload.copyContractVersion === COPY_CONTRACT_VERSION
    && payload.copyContract?.copyContractVersion === COPY_CONTRACT_VERSION
    && requestedInsight?.version === 'xiaoda-style-insight-v3'
    && contractInsight?.version === 'xiaoda-style-insight-v3'
    && requestedInsight.primary?.code
    && requestedInsight.primary.code === contractInsight.primary?.code;
  if (!currentPresentation) return source;
  return {
    ...source,
    contentPlan: requestedPlan,
    contentPlanVersion: requestedPlan.version,
    sceneIntent: requestedPlan.sceneIntent,
    primaryBenefitCode: requestedPlan.primaryBenefit,
  };
}

async function buildAiCommentSourceFromOwnedClothes(openid, payload, fallback) {
  const clothingIds = uniqueStrings(readBaseClothingIds(payload));
  if (!clothingIds.length) throw new Error('clothing ids are required');
  const outfitKey = getOutfitKey(clothingIds);
  if (fallback.outfitKey && fallback.outfitKey !== outfitKey) throw new Error('invalid_outfit_key');

  const clothes = await loadClothesByIds(openid, clothingIds);
  assertOwnedClothes(clothingIds, clothes);
  const scene = normalizeAiCommentScene(fallback.scene || payload?.scene);

  return {
    outfitKey,
    scene,
    weather: normalizeWeather(fallback.weather || payload?.weatherSnapshot || payload?.weather) || null,
    items: buildAiCommentItemsFromClothes(clothes),
    clothingIds,
    scores: sanitizeScores(fallback.scores || payload?.scores || {}),
    styleTags: readStringArray(payload?.styleTags),
    aestheticEvaluation: fallback.aestheticEvaluation || payload?.aestheticEvaluation,
    ...pickOutfitStoryFields(payload, fallback),
    reason: normalizeAiCommentReason(fallback.reason || payload?.reasoning || payload?.reason),
  };
}

function buildAiCommentItemsFromAsset(asset, clothes, { useSnapshotItems = false } = {}) {
  const clothesMap = new Map((clothes || []).map((item) => [item._id, item]));
  const snapshots = buildDetailedSnapshotItems(asset.clothingIds || [], {
    itemsSnapshot: asset.itemsSnapshot,
    snapshotItems: asset.snapshotItems,
    items: asset.items,
  });
  return snapshots
    .map((snapshot) => {
      const clothing = clothesMap.get(snapshot.clothingId);
      if (!useSnapshotItems && clothing && clothing.status !== DELETED_STATUS) {
        return buildAiCommentItemFromClothing(clothing);
      }
      return {
        id: snapshot.clothingId,
        type: limitText(snapshot.name || snapshot.type || snapshot.category, 24),
        color: limitText(snapshot.color, 24),
        style: limitText(snapshot.style, 48),
        thickness: limitText(snapshot.thickness, 24),
        material: limitText(snapshot.material, 24),
      };
    })
    .filter((item) => item.id)
    .sort((a, b) => a.id.localeCompare(b.id));
}

function buildAiCommentItemsFromClothes(clothes) {
  return (clothes || [])
    .map(buildAiCommentItemFromClothing)
    .filter((item) => item.id)
    .sort((a, b) => a.id.localeCompare(b.id));
}

function buildAiCommentItemFromClothing(item) {
  return {
    id: item._id,
    clothingId: item._id,
    category: item.category || '',
    subcategory: item.subcategory || item.subCategory || '',
    type: limitText(item.subcategory || item.subCategory || item.category || '', 24),
    color: limitText(readColorText(item), 24),
    colorPalette: Array.isArray(item.colorPalette) ? item.colorPalette : [],
    style: limitText(readArray(item.styleTags).join(' / '), 48),
    styleTags: readStringArray(item.styleTags),
    thickness: limitText(item.thickness || '', 24),
    material: limitText(item.material || item.materialGuess || '', 24),
    fit: item.fit,
    length: item.length,
    silhouette: item.silhouette,
    patternType: item.patternType,
    designElements: item.designElements,
    formalityLevel: item.formalityLevel,
    aestheticFeatures: item.aestheticFeatures,
  };
}

async function callAiCommentModel(
  input,
  aiReviewDebug,
  attempt = 1,
  retryReasons = [],
  retryRejectedTerms = [],
) {
  updateAiReviewDebug(aiReviewDebug, {
    aiAttempted: true,
    providerConfigured: isAiCommentProviderConfigured(),
    providerAttemptCount: attempt,
  });
  if (AI_COMMENT_PROVIDER !== 'aliyun-bailian') {
    updateAiReviewDebug(aiReviewDebug, {
      fallbackUsed: true,
      fallbackReason: 'provider_not_configured',
      errorCode: 'AI_REVIEW_PROVIDER_NOT_CONFIGURED',
    });
    throw createAiReviewServiceError('AI_REVIEW_PROVIDER_NOT_CONFIGURED');
  }

  const apiKey = process.env.BAILIAN_API_KEY || process.env.DASHSCOPE_API_KEY;
  if (!apiKey) {
    updateAiReviewDebug(aiReviewDebug, {
      fallbackUsed: true,
      fallbackReason: 'provider_not_configured',
      errorCode: 'AI_REVIEW_PROVIDER_NOT_CONFIGURED',
    });
    throw createAiReviewServiceError('AI_REVIEW_PROVIDER_NOT_CONFIGURED');
  }

  const fetch = require('node-fetch');
  const prompt = buildStylistPromptV2(input, { retryReasons, retryRejectedTerms });
  updateAiReviewDebug(aiReviewDebug, {
    providerRequestStarted: true,
    providerConfigured: true,
  });
  logAiReviewDebug('provider_start', aiReviewDebug);
  let response;
  try {
    response = await fetch(`${BAILIAN_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: AI_COMMENT_MODEL,
        enable_thinking: false,
        messages: [
          { role: 'system', content: prompt.system },
          { role: 'user', content: prompt.user },
        ],
        temperature: attempt > 1 ? 0.1 : 0.3,
        max_tokens: 700,
        stream: false,
        response_format: { type: 'json_object' },
      }),
      timeout: AI_COMMENT_TIMEOUT_MS,
    });
  } catch (error) {
    updateAiReviewDebug(aiReviewDebug, {
      providerRequestFinished: true,
      providerStatus: 0,
    });
    logAiReviewDebug('provider_done', aiReviewDebug);
    throw createAiReviewServiceError('AI_REVIEW_PROVIDER_UNAVAILABLE', error);
  }
  updateAiReviewDebug(aiReviewDebug, {
    providerRequestFinished: true,
    providerStatus: response.status,
  });
  logAiReviewDebug('provider_done', aiReviewDebug);

  if (!response.ok) {
    throw createAiReviewServiceError(
      'AI_REVIEW_PROVIDER_UNAVAILABLE',
      new Error(`ai_comment_api_error_${response.status}`),
    );
  }

  const data = await response.json();
  const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  let parsed;
  const jsonParsePassTrace = { check: 'json_parse', pass: true, detail: 'provider content parsed as JSON' };
  try {
    parsed = parseStylistExplanationJson(content);
    updateAiReviewDebug(aiReviewDebug, {
      aiRawSummary: createAiRawSummary({
        providerReturned: content !== undefined && content !== null,
        statusCode: response.status,
        rawText: content,
        parsedJson: true,
        parsedValue: parsed,
      }),
      validatorTrace: [jsonParsePassTrace],
    });
  } catch (error) {
    const safeRejectReasons = ['SCHEMA_PARSE_FAILED'];
    if (attempt < MAX_AI_COMMENT_PROVIDER_ATTEMPTS) {
      updateAiReviewDebug(aiReviewDebug, {
        validatorResult: 'retrying',
        validatorRejectReasons: safeRejectReasons,
        validatorTrace: [{ check: 'json_parse', pass: false, code: 'SCHEMA_PARSE_FAILED', detail: getValidatorRejectReason(error) }],
        fallbackUsed: false,
        fallbackReason: '',
      });
      logAiReviewDebug('validator_retry', aiReviewDebug);
      return callAiCommentModel(input, aiReviewDebug, attempt + 1, safeRejectReasons);
    }
    updateAiReviewDebug(aiReviewDebug, {
      aiRawSummary: createAiRawSummary({
        providerReturned: content !== undefined && content !== null,
        statusCode: response.status,
        rawText: content,
        parsedJson: false,
        parseErrorCode: 'SCHEMA_PARSE_FAILED',
      }),
      validatorResult: 'rejected',
      validatorRejectReasons: safeRejectReasons,
      validatorTrace: [{ check: 'json_parse', pass: false, code: 'SCHEMA_PARSE_FAILED', detail: getValidatorRejectReason(error) }],
      fallbackUsed: true,
      fallbackReason: 'validator_rejected',
    });
    logAiReviewDebug('validator', aiReviewDebug);
    logAiReviewDebug('fallback', aiReviewDebug);
    const serviceError = createAiReviewServiceError('AI_REVIEW_UNKNOWN', error);
    serviceError.validatorRejectReasons = safeRejectReasons;
    throw serviceError;
  }

  try {
    const explanation = validateStylistExplanationV2(parsed, input, {
      provider: AI_COMMENT_PROVIDER,
      model: AI_COMMENT_MODEL,
      generatedAt: new Date().toISOString(),
    });
    updateAiReviewDebug(aiReviewDebug, {
      validatorResult: explanation.partial ? 'accepted_partial' : 'accepted',
      validatorRejectReasons: explanation.partial ? explanation.adviceRejectReasons : [],
      validatorTrace: [
        jsonParsePassTrace,
        ...traceStylistExplanationValidationV2(parsed, input),
      ],
    });
    logAiReviewDebug('validator', aiReviewDebug);
    return toLegacyAiComment(explanation);
  } catch (error) {
    const validatorRejectReasons = readStringArray(error?.validatorRejectReasons);
    const fallbackTrace = Array.isArray(error?.validatorTrace) ? error.validatorTrace : traceStylistExplanationValidationV2(parsed, input);
    const traceRejectReasons = readStringArray(fallbackTrace
      .filter((entry) => entry && entry.pass === false && entry.code)
      .map((entry) => entry.code));
    const safeRejectReasons = validatorRejectReasons.length > 0
      ? validatorRejectReasons
      : traceRejectReasons.length > 0
        ? traceRejectReasons
      : [getValidatorRejectReason(error)];
    const safeRetryTerms = readSafeAiRetryTerms(fallbackTrace);
    if (attempt < MAX_AI_COMMENT_PROVIDER_ATTEMPTS) {
      updateAiReviewDebug(aiReviewDebug, {
        validatorResult: 'retrying',
        validatorRejectReasons: safeRejectReasons,
        validatorTrace: [jsonParsePassTrace, ...fallbackTrace],
        fallbackUsed: false,
        fallbackReason: '',
      });
      logAiReviewDebug('validator_retry', aiReviewDebug);
      return callAiCommentModel(
        input,
        aiReviewDebug,
        attempt + 1,
        safeRejectReasons,
        safeRetryTerms,
      );
    }
    updateAiReviewDebug(aiReviewDebug, {
      validatorResult: 'rejected',
      validatorRejectReasons: safeRejectReasons,
      validatorTrace: [
        jsonParsePassTrace,
        ...fallbackTrace,
      ],
      fallbackUsed: true,
      fallbackReason: 'validator_rejected',
    });
    logAiReviewDebug('validator', aiReviewDebug);
    logAiReviewDebug('fallback', aiReviewDebug);
    const serviceError = createAiReviewServiceError('AI_REVIEW_UNKNOWN', error);
    serviceError.validatorRejectReasons = safeRejectReasons;
    throw serviceError;
  }
}

function readSafeAiRetryTerms(trace) {
  const safeCodes = new Set(['MECHANICAL_COPY', 'UNSUPPORTED_SENSATION']);
  return [...new Set((Array.isArray(trace) ? trace : []).flatMap((entry) => {
    if (!entry || entry.pass !== false || !safeCodes.has(entry.code)) return [];
    const detail = typeof entry.detail === 'string' ? entry.detail : '';
    if (!detail.startsWith('matched:')) return [];
    return detail.slice('matched:'.length).split(',').map((term) => term.trim()).filter(Boolean);
  }))].slice(0, 8);
}

function normalizeAiComment(value) {
  if (!value || typeof value !== 'object') return null;
  const title = limitText(value.title, 16);
  const reason = limitText(value.reason, 160);
  const tip = limitText(value.tip, 80);
  const styleTags = readStringArray(value.styleTags)
    .map((tag) => limitText(tag, 12))
    .filter(Boolean)
    .slice(0, 5);

  if (!reason) return null;
  return {
    title,
    reason,
    styleTags,
    tip,
    generatedAt: value.generatedAt,
    ...(value.reviewVersion ? { reviewVersion: value.reviewVersion } : {}),
    ...(value.promptVersion ? { promptVersion: value.promptVersion } : {}),
    ...(value.copyPolicyVersion ? { copyPolicyVersion: value.copyPolicyVersion } : {}),
    ...(value.voicePolicyVersion ? { voicePolicyVersion: value.voicePolicyVersion } : {}),
    ...(value.inputDigest ? { inputDigest: value.inputDigest } : {}),
    ...(value.source ? { source: value.source } : {}),
    ...(value.overallComment ? { overallComment: limitText(value.overallComment, 120) } : {}),
    ...(value.advice ? { advice: limitText(value.advice, 80) } : {}),
    ...(value.explanationV2 ? { explanationV2: value.explanationV2 } : {}),
    ...(value.contentPlanVersion ? { contentPlanVersion: limitText(value.contentPlanVersion, 48) } : {}),
    ...(value.sceneIntent ? { sceneIntent: limitText(value.sceneIntent, 48) } : {}),
    ...(value.primaryBenefitCode ? { primaryBenefitCode: limitText(value.primaryBenefitCode, 64) } : {}),
    ...(value.reviewSource ? { reviewSource: limitText(value.reviewSource, 32) } : {}),
    ...(Array.isArray(value.validatorRejectReasons) ? { validatorRejectReasons: readStringArray(value.validatorRejectReasons) } : {}),
    partial: Boolean(value.partial),
    adviceRejectReasons: readStringArray(value.adviceRejectReasons),
  };
}

function isFallbackAiComment(aiComment) {
  return ['rule_fallback', 'cached_fallback'].includes(aiComment?.source)
    || ['rule_fallback', 'cached_fallback'].includes(aiComment?.reviewSource)
    || ['rule_fallback', 'cached_fallback'].includes(aiComment?.explanationV2?.source);
}

function isCurrentCanonicalRuleDefaultAiComment(value, outfit) {
  return outfit?.copyContractVersion === COPY_CONTRACT_VERSION
    && outfit?.reviewSource === 'rule_default'
    && value?.reviewSource === 'rule_default'
    && value?.overallComment === outfit?.copyContract?.detailExplanation
    && value?.advice === '';
}

function normalizeRecommendationAiComment(value, outfit) {
  return isCurrentCanonicalRuleDefaultAiComment(value, outfit) ? value : normalizeAiComment(value);
}

function normalizeOutfitItemRoles(value) {
  return Array.isArray(value)
    ? value
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const id = limitText(item.id || item.itemId || item.clothingId, 80);
          const slot = limitText(item.slot || item.category, 32);
          const role = ['core', 'functional', 'optional'].includes(item.role) ? item.role : '';
          const displayName = limitText(item.displayName || item.name, 32);
          if (!id || !slot || !role || !displayName) return null;
          return { id, slot, role, displayName };
        })
        .filter(Boolean)
    : [];
}

function normalizeContentPlan(value) {
  if (!value || typeof value !== 'object') return undefined;
  const items = normalizeOutfitItemRoles(value.items);
  const sceneIntent = limitText(value.sceneIntent, 48);
  const primaryBenefit = limitText(value.primaryBenefit, 64);
  if (!value.version || !sceneIntent || !primaryBenefit || items.length === 0) return undefined;
  return {
    version: limitText(value.version, 48),
    ...(value.personaVersion ? { personaVersion: limitText(value.personaVersion, 48) } : {}),
    sceneIntent,
    items,
    observations: readStringArray(value.observations).slice(0, 8),
    primaryBenefit,
    ...(value.primaryRelationCode ? { primaryRelationCode: limitText(value.primaryRelationCode, 96) } : {}),
    ...(value.source ? { source: limitText(value.source, 48) } : {}),
    ...(value.presentationPlanVersion ? { presentationPlanVersion: limitText(value.presentationPlanVersion, 48) } : {}),
    ...(value.presentationFactSignature ? { presentationFactSignature: limitText(value.presentationFactSignature, 4096) } : {}),
    ...(value.selectedDifferentiator && typeof value.selectedDifferentiator === 'object'
      ? { selectedDifferentiator: value.selectedDifferentiator }
      : {}),
    todayAction: value.todayAction || null,
    todayDimension: value.todayDimension || null,
    todaySubjectItemIds: readStringArray(value.todaySubjectItemIds),
    todayEvidenceFactIds: readStringArray(value.todayEvidenceFactIds),
    todaySentenceClusterId: value.todaySentenceClusterId ?? null,
    detailAction: value.detailAction || null,
    detailDimension: value.detailDimension || null,
    detailSubjectItemIds: readStringArray(value.detailSubjectItemIds),
    detailEvidenceFactIds: readStringArray(value.detailEvidenceFactIds),
    detailSentenceClusterId: value.detailSentenceClusterId ?? null,
    detailDisplay: value.detailDisplay === 'visible' ? 'visible' : 'hidden',
    ...(value.secondaryBenefit ? { secondaryBenefit: limitText(value.secondaryBenefit, 64) } : {}),
    ...(value.suggestion && typeof value.suggestion === 'object' && value.suggestion.text
      ? { suggestion: { text: limitText(value.suggestion.text, 120) } }
      : { suggestion: null }),
    ...(value.defaultCopy && typeof value.defaultCopy === 'object'
      ? {
          defaultCopy: {
            todayReason: limitText(value.defaultCopy.todayReason, 160),
            ...(value.defaultCopy.detailExplanation
              ? { detailExplanation: limitText(value.defaultCopy.detailExplanation, 240) }
              : {}),
            aiExtraDefault: limitText(value.defaultCopy.aiExtraDefault, 240),
            usedInsightCodes: readStringArray(value.defaultCopy.usedInsightCodes).slice(0, 8),
            usedPhrases: readStringArray(value.defaultCopy.usedPhrases).slice(0, 8),
            ...(value.defaultCopy.angle ? { angle: limitText(value.defaultCopy.angle, 32) } : {}),
          },
        }
      : {}),
    ...(value.defaultTodayReason ? { defaultTodayReason: limitText(value.defaultTodayReason, 160) } : {}),
    ...(value.defaultDetailExplanation ? { defaultDetailExplanation: limitText(value.defaultDetailExplanation, 240) } : {}),
    ...(value.xiaodaStyleInsight && typeof value.xiaodaStyleInsight === 'object'
      ? { xiaodaStyleInsight: sanitizePlainObject(value.xiaodaStyleInsight) }
      : {}),
  };
}

function pickOutfitStoryFields(primary, fallback) {
  const contentPlan = normalizeContentPlan(primary?.contentPlan) || normalizeContentPlan(fallback?.contentPlan);
  const detailNarrativeViewModel = normalizeDetailNarrativeViewModel(primary?.detailNarrativeViewModel)
    || normalizeDetailNarrativeViewModel(fallback?.detailNarrativeViewModel)
    || buildDetailNarrativeFromContentPlan(contentPlan);
  const cardViewModel = normalizeCardViewModel(primary?.cardViewModel)
    || normalizeCardViewModel(fallback?.cardViewModel);
  const outfitItemRoles = normalizeOutfitItemRoles(primary?.outfitItemRoles).length
    ? normalizeOutfitItemRoles(primary.outfitItemRoles)
    : normalizeOutfitItemRoles(fallback?.outfitItemRoles);
  return {
    ...(outfitItemRoles.length ? { outfitItemRoles } : {}),
    ...(contentPlan ? { contentPlan } : {}),
    ...(cardViewModel ? { cardViewModel } : {}),
    ...(detailNarrativeViewModel ? { detailNarrativeViewModel } : {}),
    ...(primary?.contentPlanVersion || fallback?.contentPlanVersion ? { contentPlanVersion: primary?.contentPlanVersion || fallback?.contentPlanVersion } : {}),
    ...(primary?.sceneIntent || fallback?.sceneIntent ? { sceneIntent: primary?.sceneIntent || fallback?.sceneIntent } : {}),
    ...(primary?.primaryBenefitCode || primary?.primaryBenefit || fallback?.primaryBenefitCode || fallback?.primaryBenefit
      ? { primaryBenefitCode: primary?.primaryBenefitCode || primary?.primaryBenefit || fallback?.primaryBenefitCode || fallback?.primaryBenefit }
      : {}),
    ...(primary?.secondaryBenefit || fallback?.secondaryBenefit ? { secondaryBenefit: primary?.secondaryBenefit || fallback?.secondaryBenefit } : {}),
    ...(primary?.observationFocus || fallback?.observationFocus ? { observationFocus: primary?.observationFocus || fallback?.observationFocus } : {}),
    ...(primary?.reviewSource || fallback?.reviewSource ? { reviewSource: primary?.reviewSource || fallback?.reviewSource } : {}),
    ...(readStringArray(primary?.validatorRejectReasons).length || readStringArray(fallback?.validatorRejectReasons).length
      ? { validatorRejectReasons: readStringArray(primary?.validatorRejectReasons).length ? readStringArray(primary.validatorRejectReasons) : readStringArray(fallback?.validatorRejectReasons) }
      : {}),
    ...(primary?.cacheReuseReason || fallback?.cacheReuseReason ? { cacheReuseReason: primary?.cacheReuseReason || fallback?.cacheReuseReason } : {}),
  };
}

const COPY_CONTRACT_FIELDS = [
  'copyContract',
  'copyContractVersion',
  'voiceBankVersion',
  'todayClaim',
  'todayClaimId',
  'todayAction',
  'todayDimension',
  'todayEvidenceIds',
  'todayEvidenceFactIds',
  'todayRequiredFactIds',
  'todayEvidenceSources',
  'todaySentenceClusterId',
  'todaySubjectItemId',
  'todaySubjectItemIds',
  'todaySlotBindings',
  'todayReasonSource',
  'coreEligibilityReason',
  'coreEligibilityReasonCode',
  'coreEligibilityEvidence',
  'coreEligibilitySubjectItemIds',
  'coreEligibilitySupportingFactIds',
  'coreEligibilityRelationFactIds',
  'coreEligibilitySourceRule',
  'coreEligibilitySourceRuleReasons',
  'enhancedReason',
  'enhancementRejectReasons',
  'detailClaim',
  'detailClaimId',
  'detailAction',
  'detailDimension',
  'detailEvidenceIds',
  'detailEvidenceFactIds',
  'detailRequiredFactIds',
  'detailEvidenceSources',
  'detailSentenceClusterId',
  'detailSubjectItemId',
  'detailSubjectItemIds',
  'detailSlotBindings',
  'detailDisplay',
  'primaryRelationCode',
  'selectedDifferentiator',
  'presentationPlanVersion',
  'riskFlags',
  'copyGateResult',
  'copyRiskFlags',
  'copyDisplay',
  'defaultCopyHidden',
  'copyFinalizationMode',
  'qualification',
  'todayCopyProvenance',
  'detailCopyProvenance',
  'naturalnessGateVersion',
  'naturalnessGateResult',
  'naturalnessRiskFlags',
  'structuralNaturalnessVersion',
  'structuralNaturalnessResult',
  'structuralNaturalnessRiskFlags',
  'structuralNaturalnessWarningFlags',
  'messageIntent',
  'messageCandidateId',
  'messageDimension',
  'valueAssessment',
  'xiaodaStyleInsight',
];

function pickRecommendationCopyContractFields(primary, fallback) {
  const fields = {};
  for (const field of COPY_CONTRACT_FIELDS) {
    const value = primary?.[field] !== undefined ? primary[field] : fallback?.[field];
    if (value !== undefined) fields[field] = value;
  }
  return fields;
}

function normalizeCardViewModel(value) {
  if (!value || typeof value !== 'object') return undefined;
  const previewItems = Array.isArray(value.previewItems)
    ? value.previewItems.slice(0, 3).filter((item) => item && typeof item === 'object')
    : [];
  const hiddenItemCount = Math.max(0, Math.floor(Number(value.hiddenItemCount) || 0));
  if (previewItems.length === 0 && hiddenItemCount === 0) return undefined;
  return {
    previewItems,
    hiddenItemCount,
    layoutVariant: limitText(value.layoutVariant, 32) || (hiddenItemCount > 0 ? 'preview-3-plus' : `preview-${previewItems.length}`),
    totalItemCount: Math.max(previewItems.length + hiddenItemCount, Math.floor(Number(value.totalItemCount) || 0)),
  };
}

function normalizeDetailNarrativeViewModel(value) {
  if (!value || typeof value !== 'object') return undefined;
  const defaultText = limitText(value.defaultText, 240);
  if (!defaultText) return undefined;
  return {
    defaultText,
    source: limitText(value.source, 32) || 'content_plan',
    aiStatus: limitText(value.aiStatus, 32) || 'default',
  };
}

function buildDetailNarrativeFromContentPlan(contentPlan) {
  if (!contentPlan?.defaultDetailExplanation) return undefined;
  return {
    defaultText: contentPlan.defaultDetailExplanation,
    source: 'content_plan',
    aiStatus: 'default',
  };
}

function normalizeAestheticEvaluationForStorage(value) {
  if (!value || typeof value !== 'object') return undefined;
  const score = value.score === null ? null : normalizeFiniteNumber(value.score);
  const coverage = normalizeFiniteNumber(value.coverage);
  const evidence = Array.isArray(value.evidence)
    ? value.evidence
        .filter((entry) => entry && typeof entry.code === 'string')
        .map((entry) => ({
          code: entry.code,
          polarity: ['positive', 'negative', 'neutral'].includes(entry.polarity) ? entry.polarity : 'neutral',
          strength: Math.max(1, Math.min(3, Math.round(Number(entry.strength) || 1))),
          itemIds: readStringArray(entry.itemIds).sort(),
          ...(entry.data && typeof entry.data === 'object' ? { data: sanitizePlainObject(entry.data) } : {}),
        }))
    : [];
  return {
    version: value.version || 1,
    engineVersion: value.engineVersion || 'aesthetic-compat-v1',
    score,
    coverage: coverage === null ? 0 : coverage,
    dimensions: value.dimensions && typeof value.dimensions === 'object' ? sanitizePlainObject(value.dimensions) : {},
    evidence,
  };
}

function sanitizePlainObject(value) {
  return JSON.parse(JSON.stringify(value, (_key, entry) => {
    if (typeof entry === 'number' && !Number.isFinite(entry)) return null;
    if (typeof entry === 'function' || typeof entry === 'undefined') return undefined;
    return entry;
  }));
}

async function findAuthoritativeAiCommentAsset(openid, event, payload, outfitKey, scene) {
  const detailSource = normalizeAiCommentDetailSource(event.detailSource || payload?.outfitKind);
  const detailId = normalizeOutfitKey(event.detailId || payload?.id);
  const v2BatchId = readString(payload?.recommendationBatchId);
  if (v2BatchId && detailId.startsWith('ref-')) {
    const batchResult = await db.collection('recommendation_batches_v2')
      .where({ _openid: openid, batchId: v2BatchId }).limit(1).get();
    const storedBatch = batchResult.data?.[0];
    const envelopeCard = resolveV2BatchEnvelopeCard(
      storedBatch,
      openid,
      v2BatchId,
      outfitKey,
      detailId,
    );
    if (!envelopeCard) throw new Error('outfit detail asset not found');
    const core = storedBatch.envelope.core;
    return {
      asset: {
        ...payload,
        clothingIds: envelopeCard.clothingIds,
        outfitKey,
        scene: core.scene || scene,
        weatherSnapshot: core.weatherSnapshot,
        targetDate: core.targetDate,
        timeOfDay: core.timeOfDay,
        recommendationBatchId: v2BatchId,
        referenceId: detailId,
      },
      kind: 'recommendation',
    };
  }
  const collectionName = {
    recommendation: 'outfits',
    favorite: 'favorite_outfits',
    history: 'outfit_history',
  }[detailSource];

  if (collectionName && detailId) {
    const exact = await readDocumentOrNull(db.collection(collectionName).doc(detailId));
    if (!exact || exact._openid !== openid) throw new Error('outfit detail asset not found');
    assertAiCommentAssetIdentity(exact, outfitKey, scene);
    return { asset: exact, kind: detailSource };
  }

  const res = await db.collection('outfits')
    .where({ _openid: openid, outfitKey })
    .limit(100)
    .get();
  const candidates = (res.data || [])
    .filter((item) => !scene || normalizeAiCommentScene(item.scene) === scene)
    .sort(compareAiCommentAssets);
  return candidates[0] ? { asset: candidates[0], kind: 'recommendation' } : null;
}

function assertAiCommentAssetIdentity(asset, outfitKey, scene) {
  const assetOutfitKey = getOutfitKey(uniqueStrings(asset.clothingIds || []));
  if (!assetOutfitKey || assetOutfitKey !== outfitKey) throw new Error('outfit detail identity mismatch');
  if (scene && normalizeAiCommentScene(asset.scene) !== scene) throw new Error('outfit detail scene mismatch');
}

function compareAiCommentAssets(left, right) {
  const leftTime = Date.parse(left.updatedAt || left.createdAt || '') || 0;
  const rightTime = Date.parse(right.updatedAt || right.createdAt || '') || 0;
  if (leftTime !== rightTime) return rightTime - leftTime;
  return String(right._id || '').localeCompare(String(left._id || ''));
}

function normalizeAiCommentDetailSource(value) {
  return ['recommendation', 'favorite', 'history'].includes(value) ? value : '';
}

function assertOwnedClothes(expectedIds, clothes) {
  const expected = uniqueStrings(expectedIds);
  const returned = new Map((clothes || []).map((item) => [item._id, item]));
  if (returned.size !== expected.length) throw new Error('clothing ownership validation failed');
  for (const id of expected) {
    const item = returned.get(id);
    if (!item || item.status === DELETED_STATUS) throw new Error('clothing ownership validation failed');
  }
}

function normalizeAiCommentScene(value) {
  const normalized = limitText(value || '', 32);
  const alias = {
    home: '居家',
    work: '上班',
    date: '约会',
    sport: '运动',
    sports: '运动',
  }[normalized.toLowerCase()];
  const scene = alias || normalized;
  const allowed = ['上班', '开会', '出游', '约会', '逛街', '居家', '运动', '正式', '聚会'];
  if (scene && !allowed.includes(scene)) throw new Error('invalid scene');
  return scene;
}

function normalizeAiCommentReason(value) {
  return limitText(value || '', 160);
}

function normalizeOutfitKey(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function getAiReviewId(openid, outfitKey, scene) {
  return sha256(`${openid}|${outfitKey}|${scene}`);
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function createAiCommentDebug(action, context, requestId) {
  return createAiReviewDebug({
    requestId,
    action,
    outfitKey: context?.outfitKey,
    scene: context?.scene,
    provider: context?.provider || AI_COMMENT_PROVIDER,
    model: context?.model || AI_COMMENT_MODEL,
  });
}

function isAiCommentProviderConfigured() {
  return AI_COMMENT_PROVIDER === 'aliyun-bailian'
    && Boolean(process.env.BAILIAN_API_KEY || process.env.DASHSCOPE_API_KEY);
}

function getAiReviewCacheDecision(lease) {
  if (lease?.cacheHit) return 'hit';
  if (lease?.skippedFallback) return 'skip_fallback';
  if (lease?.inProgress) return 'in_progress';
  if (lease?.cooldown) return 'cooldown';
  if (lease?.acquired) return 'generate';
  return 'unknown';
}

function getAiReviewFallbackReason(error) {
  const errorCode = mapAiReviewErrorCode(error);
  if (errorCode === 'AI_REVIEW_PROVIDER_NOT_CONFIGURED') return 'provider_not_configured';
  if (errorCode === 'AI_REVIEW_PROVIDER_UNAVAILABLE') return 'provider_request_failed';
  if (errorCode === 'AI_REVIEW_STORAGE_UNAVAILABLE' || errorCode === 'AI_REVIEW_TRANSACTION_UNAVAILABLE') return 'save_failed';
  if (errorCode === 'AI_REVIEW_INCOMPLETE_INPUT') return 'incomplete_input';
  return 'unknown_error';
}

function getValidatorRejectReason(error) {
  const message = String(error?.message || '');
  if (/invalid_stylist_json/i.test(message)) return 'INVALID_JSON';
  if (/invalid_stylist_explanation/i.test(message)) return 'INVALID_STYLIST_EXPLANATION';
  return 'VALIDATOR_REJECTED';
}

async function readAiReview(reviewId) {
  if (!reviewId) return null;
  try {
    return await readDocumentOrNull(db.collection(AI_REVIEW_COLLECTION).doc(reviewId));
  } catch (error) {
    throw createAiReviewServiceError('AI_REVIEW_STORAGE_UNAVAILABLE', error);
  }
}

async function readDocumentOrNull(ref) {
  try {
    const res = await ref.get();
    return res.data || null;
  } catch (error) {
    if (isDocumentNotFoundError(error)) return null;
    throw error;
  }
}

function isDocumentNotFoundError(error) {
  const message = error && (error.errMsg || error.message || String(error));
  return /document with _id .* does not exist/i.test(String(message || ''));
}

function isReadyAiReview(review, context) {
  return isReusableAiReview(review, context, normalizeAiComment);
}

function isAiReviewStale(review, context) {
  if (!review) return false;
  if (review._openid !== context.openid) return true;
  if (review.outfitKey !== context.outfitKey || review.scene !== context.scene) return true;
  if (review.status !== 'ready') return true;
  if (review.inputHash !== context.inputHash) return true;
  if (review.promptVersion !== context.promptVersion) return true;
  if (review.reviewVersion !== context.reviewVersion) return true;
  if (review.copyPolicyVersion !== context.copyPolicyVersion) return true;
  if (review.voicePolicyVersion !== context.voicePolicyVersion) return true;
  return !normalizeAiComment(review.aiComment);
}

function buildAiReviewResponse(context, review, options = {}) {
  const aiComment = normalizeAiComment(review?.aiComment) || normalizeAiComment(options.fallbackAiComment) || null;
  const ready = context && isReadyAiReview(review, context);
  const fallbackReview = isFallbackAiReview(review) || isFallbackAiComment(aiComment);
  const stale = context ? isAiReviewStale(review, context) : false;
  return {
    success: !fallbackReview && !options.errorCode && Boolean(ready),
    aiComment: !fallbackReview && (ready || options.inProgress)
      ? aiComment
      : !fallbackReview && options.fallbackAiComment
        ? normalizeAiComment(options.fallbackAiComment)
        : null,
    review: review
      ? {
          reviewId: review._id || context?.reviewId,
          outfitKey: review.outfitKey,
          scene: review.scene,
          inputHash: review.inputHash,
          inputDigest: review.inputDigest || review.inputHash,
          schemaVersion: review.schemaVersion,
          reviewVersion: review.reviewVersion,
          promptVersion: review.promptVersion,
          copyPolicyVersion: review.copyPolicyVersion,
          voicePolicyVersion: review.voicePolicyVersion,
          evidenceVersion: review.evidenceVersion,
          source: review.source,
          explanationV2: review.explanationV2,
          reviewSource: review.source || aiComment?.reviewSource || aiComment?.source,
          contentPlanVersion: context?.contentPlanVersion || review.contentPlanVersion || aiComment?.contentPlanVersion,
          sceneIntent: context?.sceneIntent || review.sceneIntent || aiComment?.sceneIntent,
          primaryBenefitCode: context?.primaryBenefitCode || review.primaryBenefitCode || aiComment?.primaryBenefitCode,
          validatorRejectReasons: readStringArray(review.validatorRejectReasons || aiComment?.validatorRejectReasons),
          partial: Boolean(review.partial || aiComment?.partial),
          adviceRejectReasons: readStringArray(review.adviceRejectReasons || aiComment?.adviceRejectReasons),
          cacheReuseReason: options.cacheHit ? 'ready_review_match' : '',
          model: review.model,
          provider: review.provider,
          cacheable: review.cacheable,
          enhanced: review.enhanced,
          aiComment: fallbackReview ? null : aiComment,
          status: review.status,
          generatedAt: review.generatedAt,
          updatedAt: review.updatedAt,
        }
      : undefined,
    reviewId: context?.reviewId || review?._id || '',
    generatedAt: review?.generatedAt || options.fallbackAiComment?.generatedAt,
    cacheHit: Boolean(options.cacheHit),
    saved: Boolean(options.saved),
    stale,
    inProgress: Boolean(options.inProgress),
    superseded: Boolean(options.superseded),
    cooldown: Boolean(options.cooldown),
    retryAfterMs: options.retryAfterMs,
    aiReviewVersion: AI_REVIEW_VERSION,
    partial: Boolean(review?.partial || aiComment?.partial),
    adviceRejectReasons: readStringArray(review?.adviceRejectReasons || aiComment?.adviceRejectReasons),
    retainedPrevious: Boolean(options.retainedPrevious),
    promptVersion: context?.promptVersion || review?.promptVersion || AI_COMMENT_PROMPT_VERSION,
    reviewVersion: context?.reviewVersion || review?.reviewVersion,
    copyPolicyVersion: context?.copyPolicyVersion || review?.copyPolicyVersion,
    voicePolicyVersion: context?.voicePolicyVersion || review?.voicePolicyVersion,
    inputDigest: context?.inputDigest || review?.inputDigest || review?.inputHash,
    source: review?.source || aiComment?.source,
    reviewSource: review?.source || aiComment?.reviewSource || aiComment?.source,
    contentPlanVersion: context?.contentPlanVersion || review?.contentPlanVersion || aiComment?.contentPlanVersion,
    sceneIntent: context?.sceneIntent || review?.sceneIntent || aiComment?.sceneIntent,
    primaryBenefitCode: context?.primaryBenefitCode || review?.primaryBenefitCode || aiComment?.primaryBenefitCode,
    validatorRejectReasons: readStringArray(review?.validatorRejectReasons || aiComment?.validatorRejectReasons),
    cacheReuseReason: options.cacheHit ? 'ready_review_match' : options.inProgress ? 'generation_in_progress' : options.cooldown ? 'force_regenerate_cooldown' : '',
    model: context?.model || review?.model || AI_COMMENT_MODEL,
    cacheable: review?.cacheable,
    enhanced: fallbackReview ? false : review?.enhanced,
    errorCode: options.errorCode,
    aiReviewDebug: toSafeAiReviewDebug(options.aiReviewDebug),
  };
}

async function acquireAiReviewLease(context, { forceRegenerate }) {
  const now = new Date().toISOString();
  const generationToken = crypto.randomBytes(16).toString('hex');

  return runAiReviewTransaction(async (transaction) => {
      const ref = transaction.collection(AI_REVIEW_COLLECTION).doc(context.reviewId);
      const current = await readDocumentOrNull(ref);

      const skippedFallback = buildAiReviewCacheDecision(current, context, normalizeAiComment) === 'skip_fallback';

      if (!forceRegenerate && isReadyAiReview(current, context)) {
        return { cacheHit: true, review: current };
      }

      if (
        current?.status === 'generating'
        && current.promptVersion === context.promptVersion
        && current.copyPolicyVersion === context.copyPolicyVersion
        && current.voicePolicyVersion === context.voicePolicyVersion
        && current.inputDigest === context.inputDigest
        && isActiveGenerationLease(current.generationStartedAt)
      ) {
        return { inProgress: true, review: current };
      }

      const retryAfterMs = forceRegenerate && isReadyAiReview(current, context)
        ? getAiCommentForceCooldownRemaining(current)
        : 0;
      if (retryAfterMs > 0) {
        return { cooldown: true, retryAfterMs, review: current };
      }

      const previousReview = current?.status === 'ready' && !isFallbackAiReview(current)
        ? buildPreviousAiReviewSnapshot(current)
        : current?.previousReview && !isFallbackAiReview(current.previousReview)
          ? current.previousReview
          : null;

      const generatingData = buildAiReviewGeneratingData(context, {
        generationToken,
        now,
        previousReview,
      });

      const generatingDocument = buildAiReviewStoredDocument(
        current,
        generatingData,
        context,
        { createdAt: now },
      );
      await ref.set({ data: generatingDocument });

      return {
        acquired: true,
        skippedFallback,
        generationToken,
        review: {
          ...generatingDocument,
          _id: context.reviewId,
        },
      };
  });
}

function buildAiReviewGeneratingData(context, { generationToken, now, previousReview }) {
  return sanitizePlainObject({
    userId: context.openid,
    outfitKey: context.outfitKey,
    scene: context.scene,
    inputHash: context.inputHash,
    inputDigest: context.inputDigest,
    schemaVersion: 3,
    reviewVersion: context.reviewVersion,
    promptVersion: context.promptVersion,
    copyPolicyVersion: context.copyPolicyVersion,
    voicePolicyVersion: context.voicePolicyVersion,
    evidenceVersion: context.evidenceVersion,
    provider: context.provider,
    model: context.model,
    status: 'generating',
    generationToken,
    generationStartedAt: now,
    updatedAt: now,
    previousReview,
  });
}

async function finishAiReviewSuccess(context, generationToken, aiComment) {
  const now = new Date().toISOString();
  return runAiReviewTransaction(async (transaction) => {
    const ref = transaction.collection(AI_REVIEW_COLLECTION).doc(context.reviewId);
    const current = await readDocumentOrNull(ref);
    if (!isCurrentAiReviewGeneration(current, context, generationToken)) {
      return { saved: false, superseded: true, review: current };
    }

    const explanation = aiComment.explanationV2;
    if (!canPersistAiReviewAsReady(aiComment)) {
      throw createAiReviewServiceError('AI_REVIEW_UNKNOWN');
    }
    const readyData = {
      ...buildStylistReviewDocument({
        context,
        explanation,
        now,
      }),
      cacheable: true,
      enhanced: true,
      generationToken: null,
      generationStartedAt: null,
      previousReview: null,
    };
    const readyDocument = buildAiReviewReadyDocument(current, readyData, context);
    await ref.set({ data: readyDocument });
    return { saved: true, superseded: false, review: { ...readyDocument, _id: context.reviewId } };
  });
}

function buildAiReviewReadyDocument(current, readyData, context) {
  return buildAiReviewStoredDocument(current, readyData, context);
}

function buildAiReviewStoredDocument(current, nextData, context, options = {}) {
  const document = sanitizePlainObject({
    ...current,
    ...nextData,
    _openid: current?._openid || context.openid,
    createdAt: current?.createdAt || options.createdAt,
  });
  delete document._id;
  return document;
}

async function finishAiReviewFailure(context, generationToken) {
  const now = new Date().toISOString();
  return runAiReviewTransaction(async (transaction) => {
    const ref = transaction.collection(AI_REVIEW_COLLECTION).doc(context.reviewId);
    const current = await readDocumentOrNull(ref);
    if (!isCurrentAiReviewGeneration(current, context, generationToken)) {
      return { restored: false, superseded: true, review: current };
    }

    const settlement = resolveAiReviewFailureSettlement(current.previousReview, normalizeAiComment, now);
    const settledData = {
      ...settlement.data,
      generationToken: null,
      generationStartedAt: null,
      previousReview: null,
    };
    const settledDocument = buildAiReviewStoredDocument(current, settledData, context);
    await ref.set({ data: settledDocument });
    return {
      restored: settlement.restored,
      superseded: false,
      review: { ...settledDocument, _id: context.reviewId },
    };
  });
}

function buildPreviousAiReviewSnapshot(review) {
  return {
    aiComment: normalizeAiComment(review.aiComment),
    inputHash: review.inputHash,
    inputDigest: review.inputDigest,
    schemaVersion: review.schemaVersion,
    reviewVersion: review.reviewVersion,
    promptVersion: review.promptVersion,
    copyPolicyVersion: review.copyPolicyVersion,
    evidenceVersion: review.evidenceVersion,
    source: review.source,
    explanationV2: review.explanationV2,
    voicePolicyVersion: review.voicePolicyVersion,
    partial: Boolean(review.partial || review.aiComment?.partial),
    adviceRejectReasons: readStringArray(review.adviceRejectReasons || review.aiComment?.adviceRejectReasons),
    provider: review.provider,
    model: review.model,
    generatedAt: review.generatedAt,
    updatedAt: review.updatedAt,
  };
}

function isCurrentAiReviewGeneration(review, context, generationToken) {
  return Boolean(
    review
      && review.status === 'generating'
      && review.generationToken === generationToken
      && review._openid === context.openid
      && review.outfitKey === context.outfitKey
      && review.scene === context.scene
      && (!review.inputDigest || review.inputDigest === context.inputDigest),
  );
}

function getAiCommentForceCooldownRemaining(review) {
  const generatedAt = Date.parse(review.generatedAt || review.updatedAt || '');
  if (!Number.isFinite(generatedAt)) return 0;
  return Math.max(0, AI_COMMENT_FORCE_COOLDOWN_MS - (Date.now() - generatedAt));
}

function isActiveGenerationLease(generationStartedAt) {
  const startedAt = Date.parse(generationStartedAt || '');
  return Number.isFinite(startedAt) && Date.now() - startedAt < AI_COMMENT_LEASE_TIMEOUT_MS;
}

function assertTransactionSupport() {
  if (typeof db.runTransaction !== 'function') {
    throw createAiReviewServiceError('AI_REVIEW_TRANSACTION_UNAVAILABLE');
  }
}

async function runAiReviewTransaction(callback) {
  assertTransactionSupport();
  try {
    return await db.runTransaction(callback, 3);
  } catch (error) {
    if (isAiReviewServiceError(error)) throw error;
    throw createAiReviewServiceError('AI_REVIEW_STORAGE_UNAVAILABLE', error);
  }
}

function createSafeAiReviewClientError(code) {
  const error = new Error(getSafeAiReviewMessage(code));
  error.aiReviewCode = code;
  return error;
}

function limitText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

function shouldListWorn(event) {
  return event.wornOnly === true;
}

async function assertOutfitOwner(id) {
  const { OPENID } = cloud.getWXContext();
  if (!id) throw new Error('id is required');
  const res = await db.collection('outfits').doc(id).get();
  if (!res.data || res.data._openid !== OPENID) throw new Error('outfit not found');
  return res.data;
}

async function loadClothesByIds(openid, ids, database = db) {
  if (!ids.length) return [];
  const res = await database.collection('clothes').where({ _openid: openid, _id: db.command.in(ids) }).limit(100).get();
  return res.data;
}

async function assertOutfitClothesAvailable(openid, clothingIds, database = db) {
  const expectedIds = uniqueStrings(clothingIds);
  const clothes = await loadClothesByIds(openid, expectedIds, database);
  const availableIds = new Set(
    clothes
      .filter((item) => item && item.status !== DELETED_STATUS)
      .map((item) => item._id),
  );
  if (expectedIds.some((id) => !availableIds.has(id))) {
    throw createBusinessError(
      'OUTFIT_CONTAINS_DELETED_CLOTHES',
      '这套搭配有衣物已移出衣橱，暂时不能继续使用',
    );
  }
  return clothes;
}

async function runOutfitReferenceTransaction(callback, timing) {
  if (typeof db.runTransaction !== 'function') {
    throw createBusinessError('OUTFIT_REFERENCE_TRANSACTION_UNAVAILABLE', '操作暂时不可用，请稍后再试');
  }
  const transactionStartedAt = Date.now();
  let callbackCompletedAt = 0;
  try {
    const result = await db.runTransaction(async (transaction) => {
      const callbackStartedAt = Date.now();
      const value = await callback(transaction);
      callbackCompletedAt = Date.now();
      if (timing) timing.transactionCallbackMs += callbackCompletedAt - callbackStartedAt;
      return value;
    }, 3);
    if (timing) {
      timing.transactionMs = Date.now() - transactionStartedAt;
      timing.commitMs += callbackCompletedAt > 0 ? Date.now() - callbackCompletedAt : 0;
    }
    return result;
  } catch (error) {
    if (error && error.businessCode) throw error;
    const wrapped = createBusinessError('OUTFIT_REFERENCE_WRITE_FAILED', '操作暂时失败，请稍后再试');
    wrapped.cause = serializeOutfitReferenceCause(error, {
      stage: error?.outfitReferenceStage || 'transaction_start_or_commit',
    });
    throw wrapped;
  }
}

function serializeOutfitReferenceCause(error, fallback = {}) {
  const source = error && typeof error === 'object' ? error : { message: String(error || '') };
  return {
    errorName: safeOutfitReferenceField(source.errorName ?? source.name, 80),
    errCode: safeOutfitReferenceField(source.errCode ?? source.code, 80),
    errMsg: safeOutfitReferenceField(source.errMsg ?? source.message, 240),
    stage: safeOutfitReferenceField(source.outfitReferenceStage ?? source.stage ?? fallback.stage, 120),
    operation: safeOutfitReferenceField(source.operation ?? fallback.operation, 80),
    collection: safeOutfitReferenceField(source.collection ?? fallback.collection, 120),
    documentId: safeOutfitReferenceField(source.outfitReferenceDocumentId ?? source.documentId ?? fallback.documentId, 160),
    outfitKey: safeOutfitReferenceField(source.outfitReferenceKey ?? source.outfitKey ?? fallback.outfitKey, 240),
    requestId: safeOutfitReferenceField(source.requestId ?? fallback.requestId, 160),
    stack: limitOutfitReferenceStack(source.stack),
  };
}

function safeOutfitReferenceField(value, maxLength) {
  if (typeof value === 'string') return value.slice(0, maxLength);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  return null;
}

function limitOutfitReferenceStack(stack) {
  if (typeof stack !== 'string') return null;
  return stack.split(/\r?\n/).slice(0, 8).join('\n').slice(0, 1500);
}

function getSafeOutfitReferenceCause(cause) {
  if (!cause || typeof cause !== 'object') return null;
  return serializeOutfitReferenceCause(cause);
}

function annotateOutfitReferenceCause(error, details = {}) {
  if (error && typeof error === 'object') {
    if (details.stage) error.outfitReferenceStage = details.stage;
    if (details.operation) error.operation = details.operation;
    if (details.collection) error.collection = details.collection;
    if (details.documentId) error.outfitReferenceDocumentId = details.documentId;
    if (details.outfitKey) error.outfitReferenceKey = details.outfitKey;
  }
  return error;
}

async function saveFavoriteOutfit(id, outfitPayload, aiCommentPayload) {
  const { OPENID } = cloud.getWXContext();
  const now = new Date().toISOString();
  const base = normalizeOutfitPayload(outfitPayload);
  const clothingIds = readBaseClothingIds(base);
  if (!base || clothingIds.length === 0) throw new Error('outfit payload is required');

  const outfitKey = getOutfitKey(clothingIds);
  const recordData = buildSnapshotRecordData(base, {
    aiComment: aiCommentPayload || base.aiComment,
    outfitKey,
    now,
    source: base.source === 'history' ? 'history' : 'recommendation',
  });
  const saved = await runOutfitReferenceTransaction(async (transaction) => {
    await assertOutfitClothesAvailable(OPENID, clothingIds, transaction);
    const existing = await findFavoriteByKey(OPENID, outfitKey, transaction);
    if (existing) {
      const data = { ...recordData, updatedAt: now, deletedAt: null };
      await transaction.collection('favorite_outfits').doc(existing._id).update({ data });
      return { ...existing, ...data };
    }

    const addData = {
      _openid: OPENID,
      userId: OPENID,
      ...recordData,
      createdAt: now,
      updatedAt: now,
    };
    const addRes = await transaction.collection('favorite_outfits').add({ data: addData });
    return { ...addData, _id: addRes._id };
  });
  return enrichSingleOutfitState(toSnapshotOutfit(saved, 'favorite'), {
    openid: OPENID,
    targetDate: base.targetDate,
  });
}

async function removeFavoriteOutfit(id, outfitKey) {
  const { OPENID } = cloud.getWXContext();
  if (!id && !outfitKey) throw new Error('favoriteOutfitId is required');
  let favorite = null;

  if (id) {
    try {
      const res = await db.collection('favorite_outfits').doc(id).get();
      if (res.data && res.data._openid === OPENID) favorite = res.data;
    } catch {
      favorite = null;
    }
  }

  if (!favorite && outfitKey) {
    favorite = await findFavoriteByKey(OPENID, outfitKey);
  }

  if (!favorite || favorite.deletedAt) {
    return { success: true, id, outfitKey, alreadyRemoved: true };
  }

  await db.collection('favorite_outfits').doc(favorite._id).remove();
  return { success: true, id: favorite._id, outfitKey: favorite.outfitKey };
}

async function listFavoriteOutfits(event) {
  const { OPENID } = cloud.getWXContext();
  const startedAt = Date.now();
  const page = Math.max(Number(event.page || 1), 1);
  const pageSize = Math.min(Math.max(Number(event.pageSize || 10), 1), 50);
  const query = db.collection('favorite_outfits')
    .where({ _openid: OPENID });
  const [totalRes, pageRes] = await Promise.all([
    query.count(),
    query
      .orderBy('createdAt', 'desc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get(),
  ]);
  const pageList = (pageRes.data || []).filter((item) => !item.deletedAt);
  const outfits = await enrichOutfitsState(pageList.map((item) => toSnapshotOutfit(item, 'favorite')), {
    openid: OPENID,
    targetDate: new Date().toISOString().slice(0, 10),
  });

  console.log('[generateOutfit] listFavoriteOutfits', {
    page,
    pageSize,
    returned: outfits.length,
    total: totalRes.total,
    durationMs: Date.now() - startedAt,
  });

  return buildSavedOutfitListResponse({
    list: outfits.map(projectSavedOutfitListItem),
    hasMore: page * pageSize < totalRes.total,
    pagination: {
      total: totalRes.total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalRes.total / pageSize)),
    },
  });
}

async function addOutfitHistory(event) {
  const { OPENID } = cloud.getWXContext();
  const now = new Date().toISOString();
  const base = normalizeOutfitPayload(event.outfit);
  const clothingIds = readBaseClothingIds(base);
  if (!base || clothingIds.length === 0) throw new Error('outfit payload is required');

  const source = event.source === 'favorite' ? 'favorite' : 'recommendation';
  const sourceFavoriteOutfitId = source === 'favorite'
    ? event.sourceFavoriteOutfitId || event.id || base.id
    : null;
  const targetDate = event.date || base.targetDate || now.slice(0, 10);
  const outfitKey = getOutfitKey(clothingIds);
  const recordData = buildSnapshotRecordData(base, {
    aiComment: event.aiComment || base.aiComment,
    outfitKey,
    now,
    source,
  });
  const saved = await runOutfitReferenceTransaction(async (transaction) => {
    await assertOutfitClothesAvailable(OPENID, clothingIds, transaction);
    const existing = await findTodayHistoryByKey(OPENID, outfitKey, targetDate, transaction);
    if (existing) return existing;

    const addData = {
      _openid: OPENID,
      userId: OPENID,
      ...recordData,
      source,
      sourceFavoriteOutfitId,
      wearDate: targetDate,
      targetDate,
      wornAt: now,
      createdAt: now,
    };
    const addRes = await transaction.collection('outfit_history').add({ data: addData });
    return { ...addData, _id: addRes._id };
  });
  return enrichSingleOutfitState(toSnapshotOutfit(saved, 'history'), {
    openid: OPENID,
    targetDate,
  });
}

async function listOutfitHistory(event) {
  const { OPENID } = cloud.getWXContext();
  const startedAt = Date.now();
  const page = Math.max(Number(event.page || 1), 1);
  const pageSize = Math.min(Math.max(Number(event.pageSize || 10), 1), 50);
  const query = db.collection('outfit_history')
    .where({ _openid: OPENID });
  const [totalRes, pageRes] = await Promise.all([
    query.count(),
    query
      .orderBy('wornAt', 'desc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get(),
  ]);
  const pageList = pageRes.data || [];
  const outfits = await enrichOutfitsState(pageList.map((item) => toSnapshotOutfit(item, 'history')), {
    openid: OPENID,
    targetDate: new Date().toISOString().slice(0, 10),
  });

  console.log('[generateOutfit] listOutfitHistory', {
    page,
    pageSize,
    returned: outfits.length,
    total: totalRes.total,
    durationMs: Date.now() - startedAt,
  });

  return buildSavedOutfitListResponse({
    list: outfits.map(projectSavedOutfitListItem),
    page,
    pageSize,
    hasMore: page * pageSize < totalRes.total,
    pagination: {
      total: totalRes.total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalRes.total / pageSize)),
    },
  });
}

const SAVED_OUTFIT_LIST_FIELDS = [
  'id', 'userId', 'outfitId', 'outfitKey', 'outfitKind', 'clothingIds',
  'title', 'userTitle', 'displayTitle', 'scene', 'targetDate', 'timeOfDay',
  'weatherMode', 'styleTags', 'scores', 'source', 'sourceFavoriteOutfitId',
  'createdAt', 'updatedAt', 'favoritedAt', 'favoriteOutfitId', 'isFavorite',
  'wornAt', 'wornDate', 'isWornToday', 'todayHistoryId', 'historyId', 'lastWornAt',
  'incomplete', 'deletedItemCount', 'copyContractVersion', 'voiceBankVersion',
];
const MAX_SAVED_OUTFIT_CARD_IMAGE_BYTES = 4 * 1024;
const MAX_SAVED_OUTFIT_LIST_RESPONSE_BYTES = 768 * 1024;

function projectSavedOutfitListItem(outfit) {
  const { items, weatherSnapshot, copyContract, aestheticEvaluation } = outfit;
  const summary = Object.fromEntries(SAVED_OUTFIT_LIST_FIELDS.map((key) => [key, outfit[key]]));
  summary.items = (items || []).slice(0, 3).map((item) => ({
    clothingId: item.clothingId,
    category: item.category,
    subcategory: item.subcategory,
    // Prefer the saved-card thumbnail and skip oversized legacy inline images.
    imageUrl: [item.thumbnailUrl, item.imageUrl, item.displayImageUrl].map(readString)
      .find((url) => url && Buffer.byteLength(url) <= MAX_SAVED_OUTFIT_CARD_IMAGE_BYTES) || '',
    colorPalette: item.colorPalette,
    isDeleted: item.isDeleted,
  }));
  if (weatherSnapshot) {
    const { temp, weather } = weatherSnapshot;
    summary.weatherSnapshot = { temp, weather };
  }
  if (aestheticEvaluation) {
    const { engineVersion, score, coverage, evidence } = aestheticEvaluation;
    summary.aestheticEvaluation = {
      engineVersion, score, coverage,
      evidence: (evidence || []).slice(0, 12).map(({ code }) => ({ code })),
    };
  }
  if (copyContract) {
    // The existing card renderer checks these gate fields before showing copy.
    // The full provenance and evidence remain available on the detail path.
    const {
      copyContractVersion, voiceBankVersion, gateResult, todayReason, detailExplanation, riskFlags,
      naturalnessGateVersion, naturalnessGateResult, naturalnessRiskFlags,
      structuralNaturalnessResult, structuralNaturalnessRiskFlags, xiaodaStyleInsight, todayCopyProvenance,
    } = copyContract;
    summary.copyContract = {
      copyContractVersion, voiceBankVersion, gateResult, todayReason, detailExplanation, riskFlags,
      naturalnessGateVersion, naturalnessGateResult, naturalnessRiskFlags,
      structuralNaturalnessResult, structuralNaturalnessRiskFlags,
      xiaodaStyleInsight: xiaodaStyleInsight ? { version: xiaodaStyleInsight.version } : undefined,
      todayCopyProvenance: todayCopyProvenance && typeof todayCopyProvenance === 'object' && !Array.isArray(todayCopyProvenance)
        ? { version: todayCopyProvenance.version }
        : undefined,
    };
  }
  return summary;
}

function buildSavedOutfitListResponse(data) {
  // Reserve headroom below the CloudBase callable's 1 MiB response limit.
  if (serializedBytes(ok(data)) > MAX_SAVED_OUTFIT_LIST_RESPONSE_BYTES) {
    throw createBusinessError('SAVED_OUTFIT_LIST_RESPONSE_TOO_LARGE', '列表记录太大，暂时无法加载');
  }
  return data;
}

function getHistorySortTime(item) {
  const value = item?.wornAt || item?.createdAt || '';
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

function createRecommendationBatchId(now) {
  return `batch:${now}:${Math.random().toString(36).slice(2, 10)}`;
}

async function enrichOutfitsState(outfits, {
  openid,
  targetDate,
  generatedAt,
  recommendationBatchId,
  copyMode = 'saved_snapshot',
  canonicalCopyEnabled = true,
  assetRecords,
  diagnostics,
}) {
  const keys = uniqueStrings(outfits.map((outfit) => outfit.outfitKey || getOutfitKey(outfit.clothingIds || [])));
  const statusStartedAt = Date.now();
  const [favoriteMap, historyMap, loadedAssetMap] = await Promise.all([
    findFavoritesByKeys(openid, keys, diagnostics),
    findTodayHistoryByKeys(openid, keys, targetDate, db, diagnostics),
    Array.isArray(assetRecords) ? Promise.resolve(null) : findOutfitsByKeys(openid, keys),
  ]);
  if (diagnostics?.diagnosticsRequested === true) {
    diagnostics.statusQueries = diagnostics.statusQueries || {};
    diagnostics.statusQueries.parallelJoinWallMs = Math.max(0, Date.now() - statusStartedAt);
  }
  const assetMap = loadedAssetMap || buildOutfitRecordMap(assetRecords);

  return outfits.map((outfit) => {
    const clothingIds = outfit.clothingIds || [];
    const outfitKey = outfit.outfitKey || getOutfitKey(clothingIds);
    const favorite = favoriteMap.get(outfitKey);
    const history = historyMap.get(outfitKey);
    const asset = assetMap.get(outfitKey);
    const { title, userTitle, displayTitle } = resolveEnrichedTitleState(outfit, asset, copyMode);
    const enriched = {
      ...outfit,
      outfitId: outfit.outfitId || asset?._id || (outfit.outfitKind === 'recommendation' ? outfit.id : undefined),
      outfitKey,
      title,
      userTitle,
      displayTitle,
      isFavorite: Boolean(favorite),
      favoriteOutfitId: favorite?._id || undefined,
      favoritedAt: favorite?.createdAt || favorite?.favoritedAt || undefined,
      isWornToday: Boolean(history),
      todayHistoryId: history?._id || undefined,
      historyId: history?._id || outfit.historyId,
      lastWornAt: history?.wornAt || outfit.lastWornAt || outfit.wornAt,
      wornAt: outfit.wornAt || history?.wornAt,
      wornDate: outfit.wornDate || (history?.wornAt ? String(history.wornAt).slice(0, 10) : undefined),
      recommendationBatchId: outfit.recommendationBatchId || recommendationBatchId,
      generatedAt: outfit.generatedAt || generatedAt,
    };
    const canonicalCopy = resolveCanonicalCopyForStorage(outfit, asset, {
      allowCachedFallback: canonicalCopyEnabled,
    });
    const withCanonicalCopy = canonicalCopy
      ? applyCanonicalCopyToOutfit(enriched, canonicalCopy)
      : enriched;
    return normalizeDefaultCopyAtResponseBoundary(withCanonicalCopy, {
      scene: withCanonicalCopy.scene,
      weather: withCanonicalCopy.weatherSnapshot || withCanonicalCopy.weather,
      mode: copyMode,
    });
  });
}

function resolveEnrichedTitleState(outfit, asset, copyMode) {
  const userTitle = readTitle(outfit?.userTitle) || readTitle(asset?.userTitle) || undefined;
  if (copyMode === FINALIZATION_MODES.NEW_RECOMMENDATION) {
    const canonicalTitle = readTitle(outfit?.title);
    return {
      title: canonicalTitle,
      userTitle,
      displayTitle: canonicalTitle,
    };
  }
  const title = readTitle(outfit?.title) || readTitle(asset?.title);
  return {
    title,
    userTitle,
    displayTitle: getDisplayTitle(
      { userTitle, title: title || outfit?.displayTitle },
      `${outfit?.scene || asset?.scene || '今日'}搭配`,
    ),
  };
}

function buildOutfitRecordMap(records) {
  const map = new Map();
  for (const item of Array.isArray(records) ? records : []) {
    if (item?.outfitKey) map.set(item.outfitKey, item);
  }
  return map;
}

async function enrichSingleOutfitState(outfit, { openid, targetDate }) {
  const enriched = await enrichOutfitsState([outfit], {
    openid,
    targetDate: targetDate || new Date().toISOString().slice(0, 10),
    generatedAt: outfit.generatedAt || outfit.createdAt || new Date().toISOString(),
    recommendationBatchId: outfit.recommendationBatchId,
  });
  return enriched[0];
}

async function findFavoritesByKeys(openid, outfitKeys, diagnostics) {
  const map = new Map();
  const keys = uniqueStrings(outfitKeys);
  if (!keys.length) return map;
  const queryStartedAt = Date.now();
  const res = await db.collection('favorite_outfits')
    .where({ _openid: openid, outfitKey: db.command.in(keys) })
    .limit(100)
    .get();
  recordStatusQueryDiagnostic(diagnostics, 'favorite', res, queryStartedAt);
  for (const item of res.data || []) {
    if (item.deletedAt || !item.outfitKey) continue;
    const current = map.get(item.outfitKey);
    if (!current || getHistorySortTime(item) > getHistorySortTime(current)) {
      map.set(item.outfitKey, item);
    }
  }
  return map;
}

async function findV2FavoriteKeys(openid, outfitKeys, diagnostics) {
  const keys = uniqueStrings(outfitKeys);
  if (!keys.length) return new Map();
  const query = db.collection('favorite_outfits').where({ _openid: openid, outfitKey: db.command.in(keys) });
  const projected = typeof query.field === 'function'
    ? query.field({ outfitKey: true, deletedAt: true, createdAt: true, favoritedAt: true })
    : query;
  recordRecommendationStage(diagnostics, 'FAVORITE_DB_START');
  const startedAt = process.hrtime.bigint();
  const result = await projected.limit(100).get();
  const rows = Array.isArray(result.data) ? result.data : [];
  recordDatabaseOperation(diagnostics, {
    collection: 'favorite_outfits', action: 'query',
    durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
    rowCount: rows.length,
  });
  recordRecommendationStage(diagnostics, 'FAVORITE_DB_DONE', { fields: { rowCount: rows.length } });
  return new Map((result.data || [])
    .filter((item) => item.outfitKey && !item.deletedAt)
    .map((item) => [item.outfitKey, item]));
}

async function findOutfitsByKeys(openid, outfitKeys) {
  const map = new Map();
  const keys = uniqueStrings(outfitKeys);
  if (!keys.length) return map;
  const res = await db.collection('outfits')
    .where({ _openid: openid, outfitKey: db.command.in(keys) })
    .limit(100)
    .get();
  for (const item of res.data || []) {
    if (!item.outfitKey) continue;
    map.set(item.outfitKey, item);
  }
  return map;
}

async function findTodayHistoryByKeys(openid, outfitKeys, targetDate, database = db, diagnostics) {
  const map = new Map();
  const keys = uniqueStrings(outfitKeys);
  if (!keys.length) return map;
  const queryStartedAt = Date.now();
  const res = await database.collection('outfit_history')
    .where({ _openid: openid, outfitKey: db.command.in(keys) })
    .limit(500)
    .get();
  recordStatusQueryDiagnostic(diagnostics, 'worn', res, queryStartedAt);
  for (const item of res.data || []) {
    if (!item.outfitKey || !isHistoryOnDate(item, targetDate)) continue;
    const current = map.get(item.outfitKey);
    if (!current || getHistorySortTime(item) > getHistorySortTime(current)) {
      map.set(item.outfitKey, item);
    }
  }
  return map;
}

async function findV2WornKeys(openid, outfitKeys, targetDate, diagnostics) {
  const keys = uniqueStrings(outfitKeys);
  if (!keys.length) return new Map();
  const query = db.collection('outfit_history').where({ _openid: openid, outfitKey: db.command.in(keys) });
  const projected = typeof query.field === 'function'
    ? query.field({ outfitKey: true, wornAt: true, wornDate: true, wearDate: true, targetDate: true, createdAt: true })
    : query;
  recordRecommendationStage(diagnostics, 'WORN_DB_START');
  const startedAt = process.hrtime.bigint();
  const result = await projected.limit(500).get();
  const rows = Array.isArray(result.data) ? result.data : [];
  recordDatabaseOperation(diagnostics, {
    collection: 'outfit_history', action: 'query',
    durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
    rowCount: rows.length,
  });
  recordRecommendationStage(diagnostics, 'WORN_DB_DONE', { fields: { rowCount: rows.length } });
  return new Map((result.data || [])
    .filter((item) => item.outfitKey && isHistoryOnDate(item, targetDate))
    .map((item) => [item.outfitKey, item]));
}

async function findTodayHistoryByKey(openid, outfitKey, targetDate, database = db) {
  const map = await findTodayHistoryByKeys(openid, [outfitKey], targetDate, database);
  return map.get(outfitKey) || null;
}

function isHistoryOnDate(item, targetDate) {
  const candidates = [item.wearDate, item.wornDate, item.targetDate, item.wornAt, item.createdAt].filter(Boolean);
  return candidates.some((value) => String(value).slice(0, 10) === targetDate);
}

function recordStatusQueryDiagnostic(diagnostics, kind, response, queryStartedAt) {
  if (!diagnostics || diagnostics.diagnosticsRequested !== true) return;
  const rows = Array.isArray(response?.data) ? response.data : [];
  const fields = [...new Set(rows.flatMap((row) => Object.keys(row || {})))].sort();
  diagnostics.statusQueries = diagnostics.statusQueries || {};
  diagnostics.statusQueries[kind] = {
    wallMs: Math.max(0, Date.now() - (Number(queryStartedAt) || Date.now())),
    recordCount: rows.length,
    readPayloadBytes: serializedBytes(rows),
    projected: false,
    fields,
    collection: kind === 'favorite' ? 'favorite_outfits' : 'outfit_history',
  };
}

function uniqueStrings(values) {
  return [...new Set((values || []).filter((value) => typeof value === 'string' && value.trim()).map((value) => value.trim()))];
}

async function getFavoriteOutfitById(id) {
  const { OPENID } = cloud.getWXContext();
  if (!id) throw new Error('id is required');
  const res = await db.collection('favorite_outfits').doc(id).get();
  if (!res.data || res.data._openid !== OPENID || res.data.deletedAt) throw new Error('favorite outfit not found');
  return enrichSingleOutfitState(toSnapshotOutfit(res.data, 'favorite'), { openid: OPENID });
}

async function getHistoryById(id) {
  const { OPENID } = cloud.getWXContext();
  if (!id) throw new Error('id is required');
  const res = await db.collection('outfit_history').doc(id).get();
  if (!res.data || res.data._openid !== OPENID) throw new Error('history record not found');
  return enrichSingleOutfitState(toSnapshotOutfit(res.data, 'history'), { openid: OPENID });
}

async function findFavoriteByKey(openid, outfitKey, database = db) {
  const res = await database.collection('favorite_outfits')
    .where({ _openid: openid, outfitKey })
    .limit(1)
    .get();
  return res.data[0] || null;
}

function buildSnapshotRecordData(base, { aiComment, outfitKey, now, source }) {
  const clothingIds = readBaseClothingIds(base);
  const itemsSnapshot = buildDetailedSnapshotItems(clothingIds, base);
  const reason = base.reason || base.reasoning || '';
  const reasoning = base.reasoning || base.reason || '';
  const reviewCandidate = { ...base, aiComment };
  const realAiReviewSource = resolveRealAiReviewSource(reviewCandidate);
  const reviewFields = mapAiReviewAtBoundary(
    reviewCandidate,
    (value) => normalizeRecommendationAiComment(value, reviewCandidate),
  );
  if (
    reviewFields.aiComment
    && !realAiReviewSource
    && !isCurrentCanonicalRuleDefaultAiComment(reviewFields.aiComment, reviewCandidate)
    && !reviewFields.aiComment.generatedAt
  ) {
    reviewFields.aiComment = { ...reviewFields.aiComment, generatedAt: now };
  }
  const aestheticEvaluation = normalizeAestheticEvaluationForStorage(base.aestheticEvaluation);
  const fallbackTitle = `${base.scene || '今日'}搭配`;

  return {
    title: base.title || fallbackTitle,
    userTitle: readTitle(base.userTitle),
    displayTitle: getDisplayTitle(base, fallbackTitle),
    outfitId: base.outfitId || base.id,
    clothingIds,
    outfitKey,
    itemsSnapshot,
    snapshotItems: itemsSnapshot.map((item) => ({
      itemId: item.clothingId,
      name: item.name || item.category || '衣服',
      category: item.category || 'other',
      color: item.color || '',
      imageUrl: item.imageUrl || item.displayImageUrl || item.thumbnailUrl || '',
      displayImageUrl: item.displayImageUrl || item.imageUrl || item.thumbnailUrl || '',
      thumbnailUrl: item.thumbnailUrl || item.displayImageUrl || item.imageUrl || '',
      isDeleted: Boolean(item.deletedAt),
      ...pickCopyEvidenceSnapshotFields(item),
    })),
    scene: base.scene,
    targetDate: base.targetDate,
    timeOfDay: base.timeOfDay || 'all_day',
    ...((base.weatherSnapshot || base.weather)
      ? {
          weather: base.weatherSnapshot || base.weather,
          weatherSnapshot: base.weatherSnapshot || base.weather,
        }
      : {}),
    weatherMode: base.weatherMode || ((base.weatherSnapshot || base.weather) ? 'live' : 'unavailable'),
    eligibility: base.eligibility,
    eligibilityReason: cloneEligibilityReason(base.eligibilityReason),
    scores: sanitizeScores(base.scores || {}),
    ...(aestheticEvaluation ? { aestheticEvaluation } : {}),
    scoreExplanations: Array.isArray(base.scoreExplanations) ? base.scoreExplanations : [],
    generationType: base.generationType || 'auto',
    source: source || base.source || 'recommendation',
    reason,
    reasoning,
    ...(base.reasonVersion ? { reasonVersion: base.reasonVersion } : {}),
    ...pickRecommendationCopyContractFields(base),
    ...pickOutfitStoryFields(base),
    ...(base.canonicalRecommendationCopyV2
      ? { canonicalRecommendationCopyV2: base.canonicalRecommendationCopyV2 }
      : {}),
    ...reviewFields,
  };
}

function buildDetailedSnapshotItems(clothingIds, base) {
  const snapshots = [
    ...normalizeDetailedSnapshotItems(base?.itemsSnapshot),
    ...normalizeDetailedSnapshotItems(base?.snapshotItems),
    ...normalizeDetailedPayloadItems(base?.items),
  ];
  const snapshotMap = new Map(snapshots.map((item) => [item.clothingId, item]));

  return clothingIds.map((id) => {
    const snapshot = snapshotMap.get(id);
    return applySnapshotAsset({
      clothingId: id,
      itemId: id,
      type: snapshot?.type || snapshot?.category || 'other',
      category: snapshot?.category || 'other',
      color: snapshot?.color || '',
      style: snapshot?.style || '',
      thickness: snapshot?.thickness || '',
      material: snapshot?.material || '',
      imageUrl: snapshot?.imageUrl || snapshot?.displayImageUrl || snapshot?.thumbnailUrl || '',
      displayImageUrl: snapshot?.displayImageUrl || snapshot?.imageUrl || snapshot?.thumbnailUrl || '',
      thumbnailUrl: snapshot?.thumbnailUrl || snapshot?.displayImageUrl || snapshot?.imageUrl || '',
      name: snapshot?.name || snapshot?.category || '衣服',
      deletedAt: snapshot?.deletedAt || null,
      ...pickCopyEvidenceSnapshotFields(snapshot),
    }, snapshot);
  });
}

function normalizeDetailedSnapshotItems(value) {
  return Array.isArray(value)
    ? value
        .map((item) => {
          const clothingId = item && (item.clothingId || item.itemId);
          if (!clothingId || typeof clothingId !== 'string') return null;
          return applySnapshotAsset({
            clothingId,
            itemId: clothingId,
            type: item.type || item.subcategory || item.name || item.category || 'other',
            category: item.category || item.type || 'other',
            color: item.color || '',
            style: item.style || readArray(item.styleTags).join(' / '),
            thickness: item.thickness || '',
            material: item.material || '',
            imageUrl: item.imageUrl || item.displayImageUrl || item.thumbnailUrl || '',
            displayImageUrl: item.displayImageUrl || item.imageUrl || item.thumbnailUrl || '',
            thumbnailUrl: item.thumbnailUrl || item.displayImageUrl || item.imageUrl || '',
            name: item.name || item.subcategory || item.category || '衣服',
            deletedAt: item.deletedAt || (item.isDeleted ? new Date().toISOString() : null),
            ...pickCopyEvidenceSnapshotFields(item),
          }, item);
        })
        .filter(Boolean)
    : [];
}

function normalizeDetailedPayloadItems(value) {
  return Array.isArray(value)
    ? value
        .filter((item) => item && typeof item.clothingId === 'string')
        .map((item) => applySnapshotAsset({
          clothingId: item.clothingId,
          itemId: item.clothingId,
          type: item.subcategory || item.category || 'other',
          category: item.category || 'other',
          color: readColorText(item),
          style: readArray(item.styleTags).join(' / '),
          thickness: item.thickness || '',
          material: item.material || item.materialGuess || '',
          imageUrl: item.imageUrl || item.displayImageUrl || item.thumbnailUrl || '',
          displayImageUrl: item.displayImageUrl || item.imageUrl || item.thumbnailUrl || '',
          thumbnailUrl: item.thumbnailUrl || item.displayImageUrl || item.imageUrl || '',
          name: item.name || item.subcategory || item.category || '衣服',
          deletedAt: item.deletedAt || (item.isDeleted ? new Date().toISOString() : null),
          ...pickCopyEvidenceSnapshotFields(item),
        }, item))
    : [];
}

function toSnapshotOutfit(item, kind) {
  const itemsSnapshot = buildDetailedSnapshotItems(item.clothingIds || [], {
    itemsSnapshot: item.itemsSnapshot,
    snapshotItems: item.snapshotItems,
    items: item.items,
  });
  const snapshotItems = itemsSnapshot.map((snapshot) => ({
    itemId: snapshot.clothingId,
    name: snapshot.name || snapshot.category || '衣服',
    category: snapshot.category || 'other',
    color: snapshot.color || '',
    imageUrl: snapshot.imageUrl || snapshot.displayImageUrl || snapshot.thumbnailUrl || '',
    displayImageUrl: snapshot.displayImageUrl || snapshot.imageUrl || snapshot.thumbnailUrl || '',
    thumbnailUrl: snapshot.thumbnailUrl || snapshot.displayImageUrl || snapshot.imageUrl || '',
    isDeleted: Boolean(snapshot.deletedAt),
    ...pickCopyEvidenceSnapshotFields(snapshot),
  }));
  const deletedItemCount = itemsSnapshot.filter((snapshot) => snapshot.deletedAt).length;

  return {
    id: item._id,
    outfitId: item.outfitId || (kind === 'recommendation' ? item._id : undefined),
    userId: item._openid || item.userId,
    title: item.title,
    userTitle: readTitle(item.userTitle) || undefined,
    displayTitle: getDisplayTitle(item, `${item.scene || '今日'}搭配`),
    clothingIds: item.clothingIds || itemsSnapshot.map((snapshot) => snapshot.clothingId),
    outfitKey: item.outfitKey || getOutfitKey(item.clothingIds || []),
    outfitKind: kind,
    itemsSnapshot,
    snapshotItems,
    incomplete: deletedItemCount > 0,
    deletedItemCount,
    items: itemsSnapshot.map((snapshot) => ({
      clothingId: snapshot.clothingId,
      category: snapshot.category || 'other',
      subcategory: snapshot.name || snapshot.type || snapshot.category,
      imageUrl: snapshot.imageUrl || snapshot.displayImageUrl || snapshot.thumbnailUrl || '',
      displayImageUrl: snapshot.displayImageUrl || snapshot.imageUrl || snapshot.thumbnailUrl || '',
      thumbnailUrl: snapshot.thumbnailUrl || snapshot.displayImageUrl || snapshot.imageUrl || '',
      colorPalette: snapshot.color ? [{ name: snapshot.color, hex: '' }] : [],
      isDeleted: Boolean(snapshot.deletedAt),
      ...pickCopyEvidenceSnapshotFields(snapshot),
    })),
    scene: item.scene,
    targetDate: item.targetDate,
    timeOfDay: item.timeOfDay,
    weatherSnapshot: item.weatherSnapshot || item.weather,
    weatherMode: item.weatherMode || ((item.weatherSnapshot || item.weather) ? 'live' : 'unavailable'),
    scores: sanitizeScores(item.scores || {}),
    aestheticEvaluation: normalizeAestheticEvaluationForStorage(item.aestheticEvaluation),
    scoreExplanations: item.scoreExplanations || [],
    generationType: item.generationType || 'auto',
    sourceItemId: item.sourceItemId,
    source: item.source || (kind === 'history' ? 'recommendation' : 'recommendation'),
    sourceFavoriteOutfitId: item.sourceFavoriteOutfitId || undefined,
    favoriteOutfitId: kind === 'favorite' ? item._id : item.favoriteOutfitId || item.sourceFavoriteOutfitId || undefined,
    isFavorite: kind === 'favorite',
    favoritedAt: kind === 'favorite' ? item.createdAt : undefined,
    wornAt: item.wornAt || undefined,
    wornDate: item.wornAt ? String(item.wornAt).slice(0, 10) : undefined,
    isWornToday: kind === 'history' && isHistoryOnDate(item, new Date().toISOString().slice(0, 10)),
    todayHistoryId: kind === 'history' && isHistoryOnDate(item, new Date().toISOString().slice(0, 10)) ? item._id : undefined,
    historyId: kind === 'history' ? item._id : undefined,
    lastWornAt: item.wornAt || undefined,
    recommendationBatchId: item.recommendationBatchId || undefined,
    generatedAt: item.generatedAt || undefined,
    styleTags: readSnapshotStyleTags(itemsSnapshot),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt || item.createdAt,
    reason: item.reason || item.reasoning,
    reasoning: item.reasoning || item.reason,
    reasonVersion: item.reasonVersion,
    ...pickRecommendationCopyContractFields(item),
    ...(item.canonicalRecommendationCopyV2
      ? { canonicalRecommendationCopyV2: item.canonicalRecommendationCopyV2 }
      : {}),
    eligibility: item.eligibility,
    eligibilityReason: cloneEligibilityReason(item.eligibilityReason),
    ...pickOutfitStoryFields(item),
    ...mapAiReviewAtBoundary(item, (value) => normalizeRecommendationAiComment(value, item)),
  };
}

async function upsertOutfitByKey({ openid, existing, base, patch, now }) {
  const clothingIds = readBaseClothingIds(base);
  if (!base || clothingIds.length === 0) throw new Error('outfit payload is required');

  return runOutfitReferenceTransaction(async (transaction) => {
    await assertOutfitClothesAvailable(openid, clothingIds, transaction);

    const outfitKey = getOutfitKey(clothingIds);
    const current = existing || (await findOutfitByKey(openid, outfitKey, transaction));
    const data = buildOutfitSaveData(base, {
      outfitKey,
      now,
      patch,
      current,
    });

    if (current) {
      await transaction.collection('outfits').doc(current._id).update({
        data: buildOutfitReferenceUpdatePayload(data),
      });
      return { ...current, ...data };
    }

    const addData = {
      _openid: openid,
      ...data,
      createdAt: now,
    };
    const addRes = await transaction.collection('outfits').add({ data: addData });
    return { ...addData, _id: addRes._id };
  });
}

function buildOutfitSaveData(base, { outfitKey, now, patch, current }) {
  const weather = base.weatherSnapshot || base.weather || current?.weatherSnapshot || current?.weather;
  const reason = base.reason || base.reasoning || current?.reason || current?.reasoning || '';
  const reasoning = base.reasoning || base.reason || current?.reasoning || current?.reason || '';
  const clothingIds = readBaseClothingIds(base);
  const snapshotItems = buildSnapshotItems(clothingIds, base, current);
  const incomplete = snapshotItems.some((item) => item.isDeleted) || Boolean(current?.incomplete);
  const reviewCandidate = {
    aiComment: base.aiComment || current?.aiComment,
    reviewSource: base.reviewSource || current?.reviewSource,
    enhanced: base.enhanced === true || current?.enhanced === true,
    ...pickRecommendationCopyContractFields(base, current),
  };
  const reviewFields = mapAiReviewAtBoundary(
    reviewCandidate,
    (value) => normalizeRecommendationAiComment(value, reviewCandidate),
  );
  const title = base.title || current?.title || `${base.scene || current?.scene || '今日'}搭配`;
  const userTitle = readTitle(current?.userTitle) || readTitle(base.userTitle);
  const aestheticEvaluation = normalizeAestheticEvaluationForStorage(base.aestheticEvaluation || current?.aestheticEvaluation);

  const data = {
    title,
    userTitle,
    displayTitle: getDisplayTitle({ userTitle, title }, `${base.scene || current?.scene || '今日'}搭配`),
    clothingIds,
    outfitKey,
    snapshotItems,
    incomplete,
    deletedItemCount: snapshotItems.filter((item) => item.isDeleted).length,
    scene: base.scene || current?.scene,
    targetDate: base.targetDate || current?.targetDate,
    timeOfDay: base.timeOfDay || current?.timeOfDay || 'all_day',
    ...(weather ? { weather, weatherSnapshot: weather } : {}),
    weatherMode: base.weatherMode || current?.weatherMode || (weather ? 'live' : 'unavailable'),
    eligibility: base.eligibility || current?.eligibility,
    eligibilityReason: cloneEligibilityReason(base.eligibilityReason || current?.eligibilityReason),
    scores: sanitizeScores(base.scores || current?.scores || {}),
    ...(aestheticEvaluation ? { aestheticEvaluation } : {}),
    scoreExplanations: Array.isArray(base.scoreExplanations) ? base.scoreExplanations : current?.scoreExplanations || [],
    generationType: base.generationType || current?.generationType || 'auto',
    source: base.source || current?.source || 'recommend',
    isFavorite: patch.isFavorite ?? Boolean(current?.isFavorite),
    favoritedAt: patch.favoritedAt !== undefined ? patch.favoritedAt : current?.favoritedAt || null,
    wornAt: patch.wornAt !== undefined ? patch.wornAt : current?.wornAt || null,
    wornDate: patch.wornDate !== undefined ? patch.wornDate : current?.wornDate || null,
    isWornToday: patch.isWornToday ?? Boolean(current?.isWornToday),
    recommendationBatchId: base.recommendationBatchId || current?.recommendationBatchId,
    generatedAt: base.generatedAt || current?.generatedAt,
    styleTags: readStringArray(base.styleTags).length
      ? readStringArray(base.styleTags)
      : readStringArray(current?.styleTags),
    reason,
    reasoning,
    reasonVersion: base.reasonVersion || current?.reasonVersion,
    presentationPlan: base.presentationPlan || current?.presentationPlan,
    ...pickRecommendationCopyContractFields(base, current),
    ...pickOutfitStoryFields(base, current),
    ...reviewFields,
    updatedAt: now,
  };
  const canonicalCopy = resolveCanonicalCopyForStorage(base, current);
  if (canonicalCopy) Object.assign(data, applyCanonicalCopyToOutfit(data, canonicalCopy));
  const materializationInput = base.recommendationVoiceMaterializationV2
    || current?.recommendationVoiceMaterializationV2;
  if (materializationInput) data.recommendationVoiceMaterializationV2 = materializationInput;
  data.recommendationContentHash = buildRecommendationContentHash(data);
  return data;
}

function buildOutfitReferenceUpdatePayload(data) {
  const payload = { ...data };
  for (const field of [
    'selectedDifferentiator',
    'presentationPlan',
    'copyContract',
    'canonicalRecommendationCopyV2',
    'recommendationVoiceMaterializationV2',
  ]) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      payload[field] = db.command.set(payload[field]);
    }
  }
  return payload;
}

function buildRecommendationContentHash(data) {
  const stable = {};
  for (const field of RECOMMENDATION_OWNED_REFERENCE_FIELDS) {
    if (RECOMMENDATION_REFERENCE_VOLATILE_FIELDS.has(field)) continue;
    if (Object.prototype.hasOwnProperty.call(data || {}, field)) stable[field] = data[field];
  }
  return sha256(JSON.stringify(stable));
}

function buildRecommendationOwnedReferenceUpdatePayload(data, current) {
  const payload = {};
  const sameContent = typeof data?.recommendationContentHash === 'string'
    && data.recommendationContentHash.length > 0
    && current?.recommendationContentHash === data.recommendationContentHash;
  for (const field of RECOMMENDATION_OWNED_REFERENCE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(data || {}, field)) continue;
    if (sameContent && !RECOMMENDATION_REFERENCE_VOLATILE_FIELDS.has(field)) continue;
    if (current && isDeepStrictEqual(current[field], data[field])) continue;
    payload[field] = data[field];
  }
  return buildOutfitReferenceUpdatePayload(payload);
}

async function findOutfitByKey(openid, outfitKey, database = db) {
  const res = await database.collection('outfits').where({ _openid: openid, outfitKey }).limit(1).get();
  return res.data[0] || null;
}

function readBaseClothingIds(base) {
  return base && Array.isArray(base.clothingIds) ? base.clothingIds : [];
}

function buildSnapshotItems(clothingIds, base, current) {
  const snapshots = [
    ...normalizeSnapshotItems(current?.snapshotItems),
    ...normalizeSnapshotItems(base?.snapshotItems),
    ...normalizePayloadItems(base?.items),
  ];
  const snapshotMap = new Map(snapshots.map((item) => [item.itemId, item]));

  return clothingIds.map((id) => {
    const snapshot = snapshotMap.get(id);
    return applySnapshotAsset({
      itemId: id,
      name: snapshot?.name || snapshot?.category || '衣服',
      category: snapshot?.category || 'other',
      color: snapshot?.color || '',
      imageUrl: snapshot?.imageUrl || snapshot?.displayImageUrl || snapshot?.thumbnailUrl || '',
      displayImageUrl: snapshot?.displayImageUrl || snapshot?.imageUrl || snapshot?.thumbnailUrl || '',
      thumbnailUrl: snapshot?.thumbnailUrl || snapshot?.displayImageUrl || snapshot?.imageUrl || '',
      isDeleted: Boolean(snapshot?.isDeleted),
      ...pickCopyEvidenceSnapshotFields(snapshot),
    }, snapshot);
  });
}

function normalizeSnapshotItems(value) {
  return Array.isArray(value)
    ? value
        .filter((item) => item && typeof item.itemId === 'string')
        .map((item) => applySnapshotAsset({
          itemId: item.itemId,
          name: item.name || item.category || '衣服',
          category: item.category || 'other',
          color: item.color || '',
          imageUrl: item.imageUrl || item.displayImageUrl || item.thumbnailUrl || '',
          displayImageUrl: item.displayImageUrl || item.imageUrl || item.thumbnailUrl || '',
          thumbnailUrl: item.thumbnailUrl || item.displayImageUrl || item.imageUrl || '',
          isDeleted: Boolean(item.isDeleted),
          ...pickCopyEvidenceSnapshotFields(item),
        }, item))
    : [];
}

function normalizePayloadItems(value) {
  return Array.isArray(value)
    ? value
        .filter((item) => item && typeof item.clothingId === 'string')
        .map((item) => applySnapshotAsset({
          itemId: item.clothingId,
          name: item.subcategory || item.category || '衣服',
          category: item.category || 'other',
          color: readColorText(item),
          imageUrl: item.imageUrl || item.displayImageUrl || item.thumbnailUrl || '',
          displayImageUrl: item.displayImageUrl || item.imageUrl || item.thumbnailUrl || '',
          thumbnailUrl: item.thumbnailUrl || item.displayImageUrl || item.imageUrl || '',
          isDeleted: Boolean(item.isDeleted),
          ...pickCopyEvidenceSnapshotFields(item),
        }, item))
    : [];
}

function snapshotFromClothing(item, fallback, itemId) {
  const displayImageUrl = getDisplayImage(item) || fallback?.displayImageUrl || fallback?.imageUrl || '';
  const thumbnailUrl = getThumbnailImage(item) || fallback?.thumbnailUrl || displayImageUrl;
  return applySnapshotAsset({
    itemId,
    name: item?.customName || item?.subcategory || item?.subCategory || item?.category || fallback?.name || '衣服',
    category: item?.category || fallback?.category || 'other',
    color: readColorText(item) || fallback?.color || '',
    imageUrl: item?.imageUrl || fallback?.imageUrl || displayImageUrl,
    displayImageUrl,
    thumbnailUrl,
    isDeleted: Boolean(item?.status === DELETED_STATUS || fallback?.isDeleted),
    ...pickCopyEvidenceSnapshotFields(item, fallback),
  }, item || fallback);
}

function pickCopyEvidenceSnapshotFields(primary, fallback) {
  const source = primary && typeof primary === 'object' ? primary : {};
  const backup = fallback && typeof fallback === 'object' ? fallback : {};
  const result = {};
  for (const field of [
    'confidence', 'recognitionConfidence', 'aiConfidence', 'factConfidence', 'factSource',
    'fit', 'silhouette', 'shoulderFit', 'shoulderLine', 'sleeveLength', 'sleeve', 'pantsLength',
    'patternType', 'styleComplexity', 'neckline', 'collar', 'closure', 'shoeClosure',
    'shoeType',
    'thickness', 'material', 'materialGuess', 'userEdited', 'fieldSource',
  ]) {
    const value = source[field] !== undefined ? source[field] : backup[field];
    if (value !== undefined && value !== null && value !== '') result[field] = value;
  }
  for (const field of [
    'contractFacts', 'userFacts', 'careLabelFacts', 'productFacts', 'structuredAiFacts',
    'visualFacts', 'styleTags', 'sceneTags',
  ]) {
    const value = Array.isArray(source[field]) ? source[field] : backup[field];
    if (Array.isArray(value) && value.length > 0) result[field] = value.slice();
  }
  for (const field of ['factEvidence', 'factRecords', 'factsWithSource']) {
    const value = Array.isArray(source[field]) ? source[field] : backup[field];
    if (Array.isArray(value) && value.length > 0) result[field] = value.map((entry) => ({ ...entry }));
  }
  for (const field of ['factSources', 'factConfidences', 'aestheticFeatures', 'functionalFeatures']) {
    const value = source[field] && typeof source[field] === 'object' ? source[field] : backup[field];
    if (value && typeof value === 'object' && !Array.isArray(value)) result[field] = { ...value };
  }
  return result;
}

function getOutfitKey(clothingIds) {
  return signature(clothingIds);
}

function normalizeOutfitPayload(payload) {
  if (!payload || typeof payload !== 'object') return null;
  return {
    id: payload.id,
    title: payload.title,
    clothingIds: Array.isArray(payload.clothingIds) ? payload.clothingIds : [],
    itemsSnapshot: Array.isArray(payload.itemsSnapshot) ? payload.itemsSnapshot : [],
    snapshotItems: Array.isArray(payload.snapshotItems) ? payload.snapshotItems : [],
    items: Array.isArray(payload.items) ? payload.items : [],
    scene: payload.scene,
    targetDate: payload.targetDate,
    timeOfDay: payload.timeOfDay,
    weatherSnapshot: payload.weatherSnapshot,
    weather: payload.weather,
    weatherMode: payload.weatherMode,
    eligibility: payload.eligibility,
    eligibilityReason: cloneEligibilityReason(payload.eligibilityReason),
    scores: payload.scores,
    aestheticEvaluation: payload.aestheticEvaluation,
    scoreExplanations: payload.scoreExplanations,
    generationType: payload.generationType,
    source: payload.source || 'recommend',
    presentationPlan: payload.presentationPlan,
    reasoning: payload.reasoning,
    reason: payload.reason,
    outfitKey: payload.outfitKey,
    outfitId: payload.outfitId,
    outfitKind: payload.outfitKind,
    userTitle: payload.userTitle,
    displayTitle: payload.displayTitle,
    favoriteOutfitId: payload.favoriteOutfitId,
    todayHistoryId: payload.todayHistoryId,
    historyId: payload.historyId,
    lastWornAt: payload.lastWornAt,
    recommendationBatchId: payload.recommendationBatchId,
    generatedAt: payload.generatedAt,
    styleTags: readStringArray(payload.styleTags),
    outfitItemRoles: normalizeOutfitItemRoles(payload.outfitItemRoles),
    contentPlan: normalizeContentPlan(payload.contentPlan),
    contentPlanVersion: payload.contentPlanVersion,
    sceneIntent: payload.sceneIntent,
    primaryBenefitCode: payload.primaryBenefitCode,
    primaryBenefit: payload.primaryBenefit,
    secondaryBenefit: payload.secondaryBenefit,
    observationFocus: payload.observationFocus,
    reviewSource: payload.reviewSource,
    validatorRejectReasons: readStringArray(payload.validatorRejectReasons),
    cacheReuseReason: payload.cacheReuseReason,
    ...pickRecommendationCopyContractFields(payload),
    ...mapAiReviewAtBoundary(payload, (value) => normalizeRecommendationAiComment(value, payload)),
  };
}

function isRecommendId(id) {
  return typeof id === 'string' && id.startsWith('recommend:');
}

function toTempOutfit(recommendation, context) {
  const clothingIds = recommendation.items.map((item) => item._id);
  const itemMap = new Map(recommendation.items.map((item) => [item._id, item]));
  const snapshotItems = clothingIds.map((id) => snapshotFromClothing(itemMap.get(id), null, id));
  recordInstrumentationMetric(context.instrumentation, 'buildSnapshotItems');
  const data = {
    _id: `recommend:${recommendation.outfitKey || signature(clothingIds)}`,
    _openid: context.openid,
    title: recommendation.title,
    clothingIds,
    outfitKey: recommendation.outfitKey || getOutfitKey(clothingIds),
    snapshotItems,
    incomplete: false,
    deletedItemCount: 0,
    scene: context.scene,
    targetDate: context.targetDate,
    timeOfDay: context.timeOfDay,
    ...(context.weather ? { weatherSnapshot: context.weather } : {}),
    weatherMode: context.weatherMode,
    scores: recommendation.scores,
    scoreExplanations: recommendation.scoreExplanations,
    outfitItemRoles: normalizeOutfitItemRoles(recommendation.outfitItemRoles),
    compositionVersion: recommendation.compositionVersion,
    structureType: recommendation.structureType,
    sceneIntent: recommendation.sceneIntent,
    primaryBenefit: recommendation.primaryBenefit,
    primaryBenefitCode: recommendation.primaryBenefitCode || recommendation.primaryBenefit,
    secondaryBenefit: recommendation.secondaryBenefit,
    observationFocus: recommendation.observationFocus,
    eligibility: recommendation.eligibility,
    eligibilityReason: cloneEligibilityReason(recommendation.eligibilityReason),
    reviewSource: recommendation.reviewSource || 'rule_default',
    validatorRejectReasons: readStringArray(recommendation.validatorRejectReasons),
    cacheReuseReason: recommendation.cacheReuseReason || '',
    generationType: 'auto',
    source: 'recommend',
    isFavorite: false,
    isWornToday: false,
    favoriteOutfitId: undefined,
    todayHistoryId: undefined,
    historyId: undefined,
    lastWornAt: undefined,
    recommendationBatchId: context.recommendationBatchId,
    generatedAt: context.now,
    styleTags: uniqueStrings(recommendation.items.flatMap((item) => readArray(item.styleTags))),
    reasoning: recommendation.reasoning,
    createdAt: context.now,
    updatedAt: context.now,
  };

  const outfit = attachAestheticEvaluation(toOutfit(data, recommendation.items), recommendation.items);
  return {
    ...outfit,
    snapshotItems: projectSnapshotItemsForCardPreparation(outfit.snapshotItems),
    cardViewModel: buildOutfitCardViewModel(outfit),
  };
}

function resolveCandidateSourceItems(candidate, itemFactsContext, sourceItemById) {
  const refs = Array.isArray(candidate?.itemFactRefs) ? candidate.itemFactRefs : [];
  return refs.map((ref) => {
    const facts = itemFactsContext?.resolveItemFacts?.({ _id: ref.itemId });
    const item = facts?.sourceItem || sourceItemById.get(ref.itemId);
    if (!item) throw new Error(`candidate source item is missing: ${ref.itemId}`);
    return item;
  });
}

function buildSceneEvidenceAcceptanceDiagnostics(recommendations = []) {
  const debug = recommendations?.debug || {};
  const accepted = Array.isArray(debug._auditGuardAcceptedCandidates)
    ? debug._auditGuardAcceptedCandidates
    : [];
  const rejected = Array.isArray(debug._auditGuardRejectedCandidates)
    ? debug._auditGuardRejectedCandidates
    : [];
  const ranked = accepted.map((candidate) => {
    const sceneResult = candidate?.sceneEligibility || candidate?.eligibility?.scene || {};
    const evidence = Array.isArray(sceneResult.sceneEvidence) ? sceneResult.sceneEvidence : [];
    return {
      outfitKey: candidate?.outfitKey || candidate?.selectionSignatures?.itemSignature || '',
      sceneFitScore: Number(sceneResult.sceneFitScore ?? candidate?.sceneFitScore) || 0,
      rankingScore: Number(candidate?.rankingScore) || 0,
      positiveFamilies: uniqueSorted(evidence
        .filter((entry) => /_POSITIVE$/.test(String(entry?.severity || '')))
        .map((entry) => entry.evidenceFamily)),
      negativeFamilies: uniqueSorted(evidence
        .filter((entry) => entry?.severity === 'NEGATIVE_SIGNAL')
        .map((entry) => entry.evidenceFamily)),
      evidenceIds: uniqueSorted(evidence.map((entry) => entry?.id)),
    };
  }).sort((left, right) => right.rankingScore - left.rankingScore
    || right.sceneFitScore - left.sceneFitScore
    || left.outfitKey.localeCompare(right.outfitKey));
  const selectedKeys = new Set((Array.isArray(recommendations) ? recommendations : [])
    .map((candidate) => candidate?.outfitKey)
    .filter(Boolean));
  const scores = ranked.map((candidate) => candidate.sceneFitScore).sort((left, right) => left - right);
  const hardRejected = rejected.filter((entry) => entry?.rejectionStage === 'scene_hard_conflict');
  const wearabilityRejected = rejected.filter((entry) => entry?.rejectionStage === 'wearability_guard');
  return {
    version: SCENE_EVIDENCE_VERSION,
    fingerprint: SCENE_EVIDENCE_FINGERPRINT,
    generated: Number(debug.candidateCount) || accepted.length + rejected.length,
    eligible: accepted.length,
    hardRejected: hardRejected.length,
    wearabilityRejected: wearabilityRejected.length,
    selected: selectedKeys.size,
    sceneFitDistribution: {
      min: scores[0] ?? null,
      median: scores.length > 0 ? scores[Math.floor((scores.length - 1) / 2)] : null,
      max: scores[scores.length - 1] ?? null,
      buckets: {
        low: scores.filter((score) => score < 4).length,
        neutral: scores.filter((score) => score >= 4 && score < 6).length,
        positive: scores.filter((score) => score >= 6 && score < 8).length,
        strong: scores.filter((score) => score >= 8).length,
      },
    },
    topEvidenceFamilies: countRankedValues(ranked.flatMap((candidate) => candidate.positiveFamilies)),
    negativeFamilies: countRankedValues(ranked.flatMap((candidate) => candidate.negativeFamilies)),
    candidates: ranked.map((candidate, index) => ({
      ...candidate,
      rank: index + 1,
      selected: selectedKeys.has(candidate.outfitKey),
    })),
  };
}

function countRankedValues(values) {
  const counts = new Map();
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) || 0) + 1);
  return [...counts.entries()]
    .map(([family, count]) => ({ family, count }))
    .sort((left, right) => right.count - left.count || left.family.localeCompare(right.family));
}

function uniqueSorted(values) {
  return [...new Set(values.filter((value) => typeof value === 'string' && value))].sort();
}

function materializeSelectedCandidate(candidate, {
  scene,
  weather,
  tempConfig,
  hasRealWeather,
  itemFactsContext,
  sourceItemById,
  instrumentation,
} = {}) {
  const materialized = materializeCanonicalCandidate(candidate, {
    scene,
    weather,
    itemFactsContext,
    sourceItemById,
    instrumentation,
  });
  const scores = materialized.scores || {};
  materialized.scoreExplanations = buildScoreExplanations(scores, tempConfig, scene)
    .filter((entry) => hasRealWeather || entry.dimension !== 'weatherAdaptation');
  materialized.reasoning = hasRealWeather
    ? buildFriendlyReasoning(scene, materialized.items, scores, tempConfig)
    : '';
  recordInstrumentationMetric(instrumentation, 'materializeCandidateTitle');
  return materialized;
}

function recordInstrumentationMetric(instrumentation, name) {
  if (!instrumentation || typeof instrumentation !== 'object') return;
  const counters = instrumentation.counters && typeof instrumentation.counters === 'object'
    ? instrumentation.counters
    : instrumentation;
  counters[name] = (Number(counters[name]) || 0) + 1;
}

function recordInstrumentationTiming(instrumentation, name, duration) {
  if (!instrumentation || typeof instrumentation !== 'object') return;
  const timings = instrumentation.timings && typeof instrumentation.timings === 'object'
    ? instrumentation.timings
    : (instrumentation.timings = {});
  timings[name] = Math.max(0, Number(duration) || 0);
}

function generateRuleRecommendations({
  clothes,
  scene,
  weather,
  weatherMode,
  recommendationProfile,
  excludeClothingIdSets,
  excludedOutfitKeys,
  maxResults,
  debugRecommendationAudit = false,
  timings = createRecommendationDiagnostics().timings,
  diagnostics,
  testInstrumentation,
  disableItemFactsContext = false,
  disableCandidateDerivedFactsForTest = false,
  eagerCandidateMaterializationForTest = false,
  onFirstCardMaterialized,
}) {
  const normalizedWeather = normalizeRecommendationWeather(weather, weatherMode);
  const hasRealWeather = hasRealRecommendationWeather(normalizedWeather);
  const tempConfig = hasRealWeather
    ? getTemperatureConfig(Number(normalizedWeather.temp ?? normalizedWeather.temperature))
    : getWeatherIndependentTemperatureConfig();
  if (diagnostics) diagnostics.stage = 'composition';
  const compositionStartedAt = Date.now();
  const filtered = clothes
    .filter((item) => item && item._id)
    .filter((item) => !hasRealWeather || matchesSeason(item, tempConfig));
  const sourceItemById = new Map(filtered.map((item) => [item._id, item]));
  const itemFactsStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'ITEM_FACTS_START');
  const itemFactsContext = disableItemFactsContext
    ? null
    : buildItemFactsContext({
        items: filtered,
        createCompositionFacts: createCompositionItemFacts,
        instrumentation: testInstrumentation,
      });
  timings.candidateFactPreparationMs = Date.now() - itemFactsStartedAt;
  recordRecommendationStage(diagnostics, 'ITEM_FACTS_DONE');
  recordRecommendationStage(diagnostics, 'CANDIDATE_FACTS_DONE');
  const candidateConstructionStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'GENERATION_START');
  const searchResult = hierarchicalOutfitSearch({
    clothes: filtered,
    scene,
    weather: normalizedWeather,
    itemFactsContext,
    targetBatchSize: 8,
    // Initial batch plus five refreshes is the existing production quality
    // contract; reservoir capacity is derived from this batch target.
    targetQualifiedBatches: 6,
    onStage: (stage, fields) => recordRecommendationStage(diagnostics, stage, { fields }),
  });
  const compositionCandidates = searchResult.candidates;
  compositionCandidates.debug = {
    ...searchResult.diagnostics,
    candidateCount: compositionCandidates.length,
    weatherMode: normalizedWeather.mode,
    hasUsableWeather: hasRealWeather,
    temperatureBandApplied: hasRealWeather,
    temperatureFilterSkippedReason: hasRealWeather ? '' : 'NO_USABLE_WEATHER',
    candidateCountBeforeTemperatureFilter: compositionCandidates.length,
    candidateCountAfterTemperatureFilter: compositionCandidates.length,
    limitedReason: compositionCandidates.length === 0 ? 'NO_BOUNDED_SKELETON' : '',
  };
  timings.candidateConstructionMs = Date.now() - candidateConstructionStartedAt;
  recordRecommendationStage(diagnostics, 'GENERATION_DONE', {
    fields: {
      skeletonCount: searchResult.diagnostics?.fullSkeletonCount || 0,
      structuralExpansionCount: searchResult.diagnostics?.structuralExpansionCount || 0,
      accessoryExpansionCount: searchResult.diagnostics?.accessoryBeamExpansionCount || 0,
    },
  });
  recordRecommendationStage(diagnostics, 'CANDIDATE_CONSTRUCTION_DONE', {
    fields: { candidateCount: compositionCandidates.length },
  });
  timings.compositionMs = Date.now() - compositionStartedAt;
  recordRecommendationStage(diagnostics, 'CANDIDATE_GENERATION', {
    fields: { candidateCount: compositionCandidates.length },
  });
  if (diagnostics) diagnostics.stage = 'canonicalize';
  const candidateCoreStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'CANDIDATE_CORE_BUILD_START');
  let candidates = compositionCandidates.map((candidate) => createCandidateCore(candidate, {
    scene,
    weather: normalizedWeather,
    itemFactsContext,
    sourceItemById,
    instrumentation: testInstrumentation,
    useCandidateDerivedFacts: !disableCandidateDerivedFactsForTest,
  }));
  if (eagerCandidateMaterializationForTest) {
    candidates = candidates.map((candidate) => materializeCanonicalCandidate(candidate, {
      scene,
      weather: normalizedWeather,
      itemFactsContext,
      sourceItemById,
      instrumentation: testInstrumentation,
    }));
  }
  candidates.debug = compositionCandidates.debug;
  timings.canonicalizeMs = Date.now() - candidateCoreStartedAt;
  recordRecommendationStage(diagnostics, 'CANDIDATE_CORE_BUILD_DONE', {
    fields: { candidateCount: candidates.length },
  });
  recordRecommendationStage(diagnostics, 'CANDIDATE_HYDRATE_DONE', {
    fields: { candidateCount: candidates.length },
  });
  if (diagnostics) diagnostics.stage = 'eligibility';
  if (diagnostics) diagnostics.workCounts.fullEligibilityPass += 1;
  const eligibilityStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'FULL_ELIGIBILITY_START');
  const guardResult = applyWearabilityAndSceneEligibility(candidates, {
    scene,
    weather: normalizedWeather,
    recommendationProfile,
    itemFactsContext,
    sourceItemById,
    instrumentation: testInstrumentation,
  });
  timings.eligibilityMs = Date.now() - eligibilityStartedAt;
  recordRecommendationStage(diagnostics, 'ELIGIBILITY_DONE', {
    fields: { acceptedCount: guardResult.accepted.length },
  });
  recordRecommendationStage(diagnostics, 'FULL_ELIGIBILITY_DONE', {
    fields: { acceptedCount: guardResult.accepted.length },
  });
  timings.wearabilitySceneEligibilityMs = timings.eligibilityMs;
  const exclusionStartedAt = Date.now();
  const excluded = new Set([
    ...(excludeClothingIdSets || []).filter(Array.isArray).map((ids) => signature(ids)),
    ...readStringArray(excludedOutfitKeys),
  ]);
  const limit = Math.min(Math.max(Number(maxResults || 8), 1), 8);

  if (diagnostics) diagnostics.stage = 'scoring';
  if (diagnostics) diagnostics.workCounts.scoringPass += 1;
  const scoringStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'SCORING_PASS_START');
  const scored = guardResult.accepted;
  for (const candidate of scored) {
      const scoreInput = candidate.derivedFacts || resolveCandidateSourceItems(candidate, itemFactsContext, sourceItemById);
      const scoredCandidate = scoreCandidate(scoreInput, {
        scene,
        sceneFitScore: candidate.sceneEligibility?.sceneFitScore ?? candidate.sceneFitScore,
        tempConfig,
        weather: normalizedWeather,
        recommendationProfile,
        instrumentation: testInstrumentation,
      }, { includePresentation: false });
      const weatherSafeCandidate = hasRealWeather
        ? scoredCandidate
        : removeWeatherInfluence(scoredCandidate);
      hydrateCanonicalScore(candidate, weatherSafeCandidate);
      candidate.primaryBenefitCode = candidate.primaryBenefit;
      candidate.compositionRankingScore = candidate.rankingScore;
      const outfitKey = candidate.derivedFacts?.itemSignature || candidate.selectionSignatures.itemSignature || signature(candidate.itemIds);
      if (!candidate.derivedFacts?.itemSignature && !candidate.selectionSignatures.itemSignature) {
        recordInstrumentationMetric(testInstrumentation, 'scoreCandidateItemSignature');
      }
      candidate.outfitKey = outfitKey;
      candidate.rankingScore = buildRankingScore(candidate);
      candidate.selectionSignatures.itemSignature = outfitKey;
  }
  timings.scoringMs = Date.now() - scoringStartedAt;
  recordRecommendationStage(diagnostics, 'SCORING_DONE', {
    fields: { scoredCandidateCount: scored.length },
  });
  recordRecommendationStage(diagnostics, 'SCORING_PASS_DONE', {
    fields: { scoredCandidateCount: scored.length },
  });
  timings.scoringPreparationMs = timings.scoringMs;
  recordRecommendationStage(diagnostics, 'SCORING', {
    fields: { scoredCandidateCount: scored.length },
  });
  if (diagnostics) diagnostics.stage = 'batchSelection';
  const filteringStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'RESERVOIR_START');
  const sortedScored = sortCandidatesStable(scored);
  const reservoirCapacity = Math.max(
    8,
    Number(searchResult.diagnostics?.budget?.reservoirCapacity) || 8,
  );
  const reservoir = selectDiversityReservoir(sortedScored, reservoirCapacity, searchResult.diagnostics);
  // Scene admission and evidence authorization are intentionally separate.
  // A wearable outfit may have no registered, fact-backed explanation, but it
  // cannot enter a user-visible batch or the refresh pool without one.
  const evidenceAuthorizedReservoir = reservoir.filter(hasEvidenceAuthorizedEligibility);
  const available = evidenceAuthorizedReservoir.filter((rec) => !excluded.has(rec.outfitKey));
  const sortedAvailable = sortCandidatesStable(available);
  recordRecommendationStage(diagnostics, 'STABLE_SORT_DONE', {
    fields: { availableCount: sortedAvailable.length },
  });
  recordRecommendationStage(diagnostics, 'RESERVOIR_DONE', {
    fields: { reservoirCount: reservoir.length, availableCount: sortedAvailable.length },
  });
  timings.filteringMs = Date.now() - filteringStartedAt;
  timings.exclusionMs = Date.now() - exclusionStartedAt;
  const dedupeStartedAt = Date.now();
  const selector = createCanonicalCandidateBatchSelector(sortedAvailable, limit);
  const selectedCandidateCores = selector.selected;
  const firstSelectedCandidate = selector.selectNext();
  let selectionWorkMs = Date.now() - dedupeStartedAt;
  if (firstSelectedCandidate) {
    recordRecommendationStage(diagnostics, 'CARD0_IDENTITY_FREEZE', {
      fields: { outfitKey: firstSelectedCandidate.outfitKey },
    });
    recordRecommendationStage(diagnostics, 'SELECTOR_CARD0_FIXED', {
      fields: { outfitKey: firstSelectedCandidate.outfitKey },
    });
  }
  const materializationStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'FULL_MATERIALIZATION_START');
  const materialize = (candidate) => materializeSelectedCandidate(candidate, {
    scene,
    weather: normalizedWeather,
    tempConfig,
    hasRealWeather,
    itemFactsContext,
    sourceItemById,
    instrumentation: testInstrumentation,
  });
  const results = [];
  if (firstSelectedCandidate && typeof onFirstCardMaterialized === 'function') {
    recordRecommendationStage(diagnostics, 'CARD0_MATERIALIZE_START');
    const card0 = materialize(firstSelectedCandidate);
    results.push(card0);
    recordRecommendationStage(diagnostics, 'CARD0_MATERIALIZE_DONE', {
      fields: { outfitKey: card0.outfitKey },
    });
    // Card0's identity, score and clothes are final after selector round0.
    // Its display-only eligibility reason is filled from the unchanged global
    // allocator below; Narrative Plan and renderer fingerprint do not read it.
    const admissionProgress = onFirstCardMaterialized({ recommendation: card0, index: 0 });
    if (admissionProgress && typeof admissionProgress.then === 'function') {
      return Promise.resolve(admissionProgress).then(
        () => finishRecommendationBatch(),
        () => finishRecommendationBatch(),
      );
    }
  }
  return finishRecommendationBatch();

  function finishRecommendationBatch() {
    const remainingSelectionStartedAt = Date.now();
    selector.selectRemaining();
    selectionWorkMs += Date.now() - remainingSelectionStartedAt;
    recordRecommendationStage(diagnostics, 'SELECTOR_FULL_BATCH_DONE', {
      fields: { selectedCount: selectedCandidateCores.length },
    });

    const reasonStartedAt = Date.now();
    const reasonSelections = selectBatchEligibilityReasons(selectedCandidateCores.map((candidate) => ({
      outfitKey: candidate.outfitKey,
      reasonCandidates: candidate.eligibilityReasonCandidates,
    })));
    for (let index = 0; index < selectedCandidateCores.length; index += 1) {
      selectedCandidateCores[index].eligibilityReason = cloneEligibilityReason(reasonSelections[index].selectedReason);
    }
    const reasonWorkMs = Date.now() - reasonStartedAt;
    recordRecommendationStage(diagnostics, 'ELIGIBILITY_REASON_FULL_BATCH_DONE', {
      fields: { selectedCount: reasonSelections.length },
    });
    if (reasonSelections[0]) {
      recordRecommendationStage(diagnostics, 'ELIGIBILITY_REASON_CARD0_READY', {
        fields: { reasonCode: reasonSelections[0].selectedReason?.code || '' },
      });
    }
    assertEligibilityReasons(selectedCandidateCores, { node: 'afterSelection', scene, weather: normalizedWeather });
    timings.dedupeMs = selectionWorkMs + reasonWorkMs;
    timings.batchSelectionMs = timings.filteringMs + selectionWorkMs + reasonWorkMs;

    if (firstSelectedCandidate && results.length === 0) {
      results.push(materialize(firstSelectedCandidate));
    } else if (results[0]) {
      results[0].eligibilityReason = cloneEligibilityReason(firstSelectedCandidate.eligibilityReason);
    }
    for (let index = 1; index < selectedCandidateCores.length; index += 1) {
      results.push(materialize(selectedCandidateCores[index]));
    }
    timings.materializationMs = Date.now() - materializationStartedAt;
    if (diagnostics) diagnostics.workCounts.fullOutfitMaterialization += results.length;
    recordRecommendationStage(diagnostics, 'FULL_MATERIALIZATION_DONE', {
      fields: { materializedCount: results.length },
    });
    recordInstrumentationTiming(testInstrumentation, 'materializationMs', timings.materializationMs);

    const exclusionStats = getExclusionStats(evidenceAuthorizedReservoir, excludedOutfitKeys, excludeClothingIdSets);
    results.debug = {
    candidateCount: candidates.length,
    generatedCount: candidates.length,
    guardCandidateCount: guardResult.debug.guardCandidateCount,
    guardAcceptedCount: guardResult.debug.guardAcceptedCount,
    guardRejectedCount: guardResult.debug.guardRejectedCount,
    weatherRejectedCount: guardResult.debug.weatherRejectedCount,
    sceneRejectedCount: guardResult.debug.sceneRejectedCount,
    evidenceAuthorizationRejectedCount: reservoir.length - evidenceAuthorizedReservoir.length,
    weatherMode: candidates.debug?.weatherMode || normalizedWeather.mode,
    hasUsableWeather: candidates.debug?.hasUsableWeather ?? hasRealWeather,
    temperatureBandApplied: candidates.debug?.temperatureBandApplied ?? hasRealWeather,
    temperatureFilterSkippedReason: candidates.debug?.temperatureFilterSkippedReason || '',
    candidateCountBeforeTemperatureFilter: candidates.debug?.candidateCountBeforeTemperatureFilter ?? candidates.length,
    candidateCountAfterTemperatureFilter: candidates.debug?.candidateCountAfterTemperatureFilter ?? candidates.length,
    rejectReasonCounts: guardResult.debug.rejectReasonCounts,
    requestedExcludedCount: exclusionStats.requestedExcludedCount,
    actualExcludedCandidateCount: exclusionStats.actualExcludedCandidateCount,
    remainingCandidateCount: available.length,
    search: { ...searchResult.diagnostics },
    timings,
    limitedReason: (guardResult.debug.limitedReason || candidates.debug?.limitedReason || results.length < limit)
      ? classifyLimitedReason(
        guardResult.debug.limitedReason || candidates.debug?.limitedReason || '',
        'DIVERSITY_EXHAUSTED',
      )
      : '',
    };
    if (debugRecommendationAudit) {
      results.debug._auditGuardAcceptedCandidates = scored;
      results.debug._auditGuardRejectedCandidates = guardResult.rejected;
    }
    results.debug._auditAcceptedCandidates = scored;
    results.countContract = buildRecommendationCountContract({
      requestedBatchSize: limit,
      returnedCardCount: results.length,
      remainingUniqueBeforeConsume: available.length,
      executionMode: 'full_compute',
    });
    results.limited = results.countContract.expectedCardCount < results.countContract.requestedBatchSize;
    results.exhausted = results.countContract.poolExhaustedAfterConsume;
    Object.defineProperty(results, 'candidatePoolCandidates', {
      value: evidenceAuthorizedReservoir,
      enumerable: false,
      configurable: false,
    });
    return results;
  }
}

function generateCandidatePoolRecommendations({
  pool,
  clothes,
  scene,
  weather,
  weatherMode,
  excludedOutfitKeys,
  excludeClothingIdSets,
  maxResults,
  timings = createRecommendationDiagnostics().timings,
  diagnostics,
} = {}) {
  const hasRealWeather = hasRealRecommendationWeather(weather);
  const tempConfig = hasRealWeather
    ? getTemperatureConfig(Number(weather?.temp ?? weather?.temperature))
    : getWeatherIndependentTemperatureConfig();
  const hydrateStartedAt = Date.now();
  if (diagnostics) diagnostics.workCounts.candidatePoolHydrate += 1;
  recordRecommendationStage(diagnostics, 'CANDIDATE_POOL_HYDRATE_START');
  const candidateCores = (Array.isArray(pool?.candidates) ? pool.candidates : []).map((entry) => hydrateCandidateCore(entry, {
    reasonDescriptorForCode: (code) => getReasonSelectionDescriptor(code, ELIGIBILITY_REASON_CATALOG),
  }));
  timings.poolHydrateMs = Date.now() - hydrateStartedAt;
  recordRecommendationStage(diagnostics, 'CANDIDATE_POOL_HYDRATE_DONE', {
    fields: { candidateCount: candidateCores.length },
  });
  const sourceItemById = new Map((Array.isArray(clothes) ? clothes : [])
    .filter((item) => item?._id)
    .map((item) => [item._id, item]));
  const poolItemIds = [...new Set(candidateCores.flatMap((candidate) => candidate.itemIds))].sort();
  const poolItems = poolItemIds.map((id) => {
    const item = sourceItemById.get(id);
    if (!item) throw new Error(`candidate pool item is missing: ${id}`);
    return item;
  });
  const itemFactsContext = buildItemFactsContext({
    items: poolItems,
    createCompositionFacts: createCompositionItemFacts,
  });
  const exclusionStartedAt = Date.now();
  const excluded = new Set([
    ...(excludeClothingIdSets || []).filter(Array.isArray).map((ids) => signature(ids)),
    ...readStringArray(excludedOutfitKeys),
  ]);
  const limit = Math.min(Math.max(Number(maxResults || 8), 1), 8);
  const available = sortCandidatesStable(candidateCores.filter((candidate) => !excluded.has(candidate.outfitKey)));
  timings.exclusionMs = Date.now() - exclusionStartedAt;
  const batchSelectionStartedAt = Date.now();
  const selectedCandidateCores = selectCanonicalCandidateBatch(available, limit);
  timings.batchSelectionMs = Date.now() - batchSelectionStartedAt;
  const selectedCanonicalCandidates = selectedCandidateCores.map((candidate) => materializeCanonicalCandidate(candidate, {
    scene,
    weather,
    itemFactsContext,
    sourceItemById,
  }));
  for (const candidate of selectedCanonicalCandidates) {
    const allowedCodes = new Set((candidate.eligibilityReasonCandidates || []).map((reason) => reason.code));
    const rehydratedReasons = collectEligibilityReasonCandidates({
      scene,
      weather,
      visibleFacts: candidate.visibleFacts,
      sceneResult: candidate.sceneEligibility,
    }).filter((reason) => allowedCodes.has(reason.code));
    if (rehydratedReasons.length === 0) throw new Error('candidate pool reason rehydration failed');
    candidate.eligibilityReasonCandidates = rehydratedReasons;
  }
  const reasonSelections = selectBatchEligibilityReasons(selectedCanonicalCandidates.map((candidate) => ({
    outfitKey: candidate.outfitKey,
    reasonCandidates: candidate.eligibilityReasonCandidates,
  })));
  for (let index = 0; index < selectedCanonicalCandidates.length; index += 1) {
    selectedCanonicalCandidates[index].eligibilityReason = cloneEligibilityReason(reasonSelections[index].selectedReason);
  }
  assertEligibilityReasons(selectedCanonicalCandidates, { node: 'candidatePoolSelection', scene, weather });
  const materializationStartedAt = Date.now();
  recordRecommendationStage(diagnostics, 'FULL_MATERIALIZATION_START');
  const results = selectedCanonicalCandidates.map((candidate) => materializeSelectedCandidate(candidate, {
    scene,
    weather,
    tempConfig,
    hasRealWeather,
    itemFactsContext,
    sourceItemById,
  }));
  const materializationMs = Date.now() - materializationStartedAt;
  if (diagnostics) diagnostics.workCounts.fullOutfitMaterialization += results.length;
  recordRecommendationStage(diagnostics, 'FULL_MATERIALIZATION_DONE', {
    fields: { materializedCount: results.length },
  });
  timings.materializationMs = materializationMs;
  const exclusionStats = getExclusionStats(candidateCores, excludedOutfitKeys, excludeClothingIdSets);
  results.debug = {
    candidateCount: candidateCores.length,
    generatedCount: 0,
    guardCandidateCount: candidateCores.length,
    guardAcceptedCount: candidateCores.length,
    guardRejectedCount: 0,
    weatherRejectedCount: 0,
    sceneRejectedCount: 0,
    weatherMode,
    hasUsableWeather: hasRealWeather,
    temperatureBandApplied: hasRealWeather,
    temperatureFilterSkippedReason: hasRealWeather ? '' : weatherMode,
    candidateCountBeforeTemperatureFilter: candidateCores.length,
    candidateCountAfterTemperatureFilter: candidateCores.length,
    rejectReasonCounts: {},
    requestedExcludedCount: exclusionStats.requestedExcludedCount,
    actualExcludedCandidateCount: exclusionStats.actualExcludedCandidateCount,
    remainingCandidateCount: available.length,
    timings,
    materializationMs,
    limitedReason: results.length < limit ? 'DIVERSITY_EXHAUSTED' : '',
  };
  results.debug._auditAcceptedCandidates = candidateCores;
  results.countContract = buildRecommendationCountContract({
    requestedBatchSize: limit,
    returnedCardCount: results.length,
    remainingUniqueBeforeConsume: available.length,
    executionMode: 'candidate_pool_hit',
  });
  results.limited = results.countContract.expectedCardCount < results.countContract.requestedBatchSize;
  results.exhausted = results.countContract.poolExhaustedAfterConsume;
  return results;
}

function assertCandidatePoolExclusions(recommendations, excludedOutfitKeys, excludeClothingIdSets = []) {
  const excluded = new Set([
    ...readStringArray(excludedOutfitKeys),
    ...(excludeClothingIdSets || []).filter(Array.isArray).map((ids) => signature(ids)),
  ]);
  const repeated = (Array.isArray(recommendations) ? recommendations : [])
    .map((candidate) => readString(candidate?.outfitKey))
    .filter((outfitKey) => outfitKey && excluded.has(outfitKey));
  if (repeated.length > 0) {
    const error = new Error('candidate pool returned an excluded outfit key');
    error.businessCode = 'CANDIDATE_POOL_EXCLUSION_VIOLATION';
    throw error;
  }
}

function getExclusionStats(candidates, excludedOutfitKeys = [], excludeClothingIdSets = []) {
  const excluded = new Set([
    ...readStringArray(excludedOutfitKeys),
    ...(excludeClothingIdSets || []).filter(Array.isArray).map((ids) => signature(ids)),
  ]);
  const candidateList = Array.isArray(candidates) ? candidates : [];
  return {
    requestedExcludedCount: excluded.size,
    actualExcludedCandidateCount: candidateList.filter((candidate) => excluded.has(readString(candidate?.outfitKey))).length,
  };
}

function getRequestedExclusionCount(excludedOutfitKeys = [], excludeClothingIdSets = []) {
  return getExclusionStats([], excludedOutfitKeys, excludeClothingIdSets).requestedExcludedCount;
}

function sortCandidatesStable(candidates = []) {
  return (Array.isArray(candidates) ? candidates : []).slice().sort((left, right) => (
    (Number(right.rankingScore) || 0) - (Number(left.rankingScore) || 0)
    || (Number(right.totalScore) || 0) - (Number(left.totalScore) || 0)
    || String(right.outfitKey || right.selectionSignatures?.itemSignature || '')
      .localeCompare(String(left.outfitKey || left.selectionSignatures?.itemSignature || ''))
  ));
}

function getWeatherIndependentTemperatureConfig() {
  return {
    range: 'unavailable',
    seasons: [],
    targetThickness: 2,
    advice: '',
  };
}

function removeWeatherInfluence(candidate) {
  const scores = { ...(candidate.scores || {}) };
  delete scores.weatherAdaptation;
  scores.total = round1(
    Number(scores.colorHarmony || 0) * 0.2
    + Number(scores.styleUnity || 0) * 0.2
    + Number(scores.sceneMatch || 0) * 0.4
    + Number(scores.freshness || 0) * 0.13
    + Number(scores.preference || 0) * 0.07,
  );
  scores.comfort = round1((Number(scores.warmth || 0) + Number(scores.coolness || 0)) / 2);
  return {
    ...candidate,
    scores,
    scoreExplanations: (candidate.scoreExplanations || []).filter((entry) => entry.dimension !== 'weatherAdaptation'),
    reasoning: '',
  };
}

function hasEvidenceAuthorizedEligibility(candidate) {
  const reasons = Array.isArray(candidate?.eligibilityReasonCandidates)
    ? candidate.eligibilityReasonCandidates
    : [];
  return reasons.some((reason) => Boolean(reason?.code)
    && Array.isArray(reason.subjectItemIds) && reason.subjectItemIds.length > 0
    && Array.isArray(reason.supportingFactIds) && reason.supportingFactIds.length > 0
    && Array.isArray(reason.sourceRuleReasons) && reason.sourceRuleReasons.length > 0
    && Boolean(reason.sourceRule));
}

function assertEligibilityReasons(candidates, { node, scene, weather } = {}) {
  const values = Array.isArray(candidates) ? candidates : [];
  const valid = values.every((candidate) => {
    const reason = candidate?.eligibilityReason;
    return Boolean(reason?.code)
      && Array.isArray(reason.subjectItemIds) && reason.subjectItemIds.length > 0
      && Array.isArray(reason.supportingFactIds) && reason.supportingFactIds.length > 0
      && Array.isArray(reason.sourceRuleReasons) && reason.sourceRuleReasons.length > 0
      && Boolean(reason.sourceRule);
  });
  if (!valid) throw new Error(`${node || 'recommendation'} eligibility reason invariant failed`);
  return true;
}

function toEligibilityReasonDiagnostic(candidate) {
  const reason = candidate?.eligibilityReason || {};
  return {
    outfitKey: candidate?.outfitKey || candidate?.id || '',
    selectedOutfitItemIds: readSelectedOutfitItemIds(candidate),
    eligibilityReasonCode: reason.code || '',
    subjectItemIds: Array.isArray(reason.subjectItemIds) ? reason.subjectItemIds.slice() : [],
    supportingFactIds: Array.isArray(reason.supportingFactIds) ? reason.supportingFactIds.slice() : [],
    relationFactIds: Array.isArray(reason.relationFactIds) ? reason.relationFactIds.slice() : [],
    sourceRule: reason.sourceRule || '',
    sourceRuleReasons: Array.isArray(reason.sourceRuleReasons) ? reason.sourceRuleReasons.slice() : [],
  };
}

function readSelectedOutfitItemIds(candidate) {
  if (Array.isArray(candidate?.clothingIds)) return uniqueStrings(candidate.clothingIds);
  if (Array.isArray(candidate?.itemIds)) return uniqueStrings(candidate.itemIds);
  if (!Array.isArray(candidate?.items)) return [];
  return uniqueStrings(candidate.items.map((item) => item?._id || item?.clothingId || item?.itemId));
}

function buildRankingScore(rec) {
  const scores = rec.scores || {};
  const weather = Number(scores.weatherAdaptation || 0);
  const scene = Number(scores.sceneFitScore ?? scores.sceneMatch ?? 0);
  const total = Number(scores.total || 0);
  const weatherPenalty = Number(rec.eligibility?.weather?.penalty || 0);
  const base = weather * 0.38 + scene * 0.32 + total * 0.3 - weatherPenalty;
  const identity = String(rec.outfitKey || rec.selectionSignatures?.itemSignature || signature(rec.itemIds || []));
  const jitter = (stableRankHash(identity) / 0xffffffff - 0.5) * 0.45;
  return base + jitter;
}

function stableRankHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getTemperatureConfig(temp) {
  if (temp < 5) {
    return {
      range: 'freezing',
      seasons: ['winter', '冬'],
      targetThickness: 3,
      advice: '天气寒冷，优先选择保暖外套和长下装',
    };
  }
  if (temp < 15) {
    return {
      range: 'cold',
      seasons: ['winter', 'autumn', '冬', '秋'],
      targetThickness: 2.6,
      advice: '天气偏冷，外套和长裤会更稳妥',
    };
  }
  if (temp < 20) {
    return {
      range: 'cool',
      seasons: ['spring', 'autumn', '春', '秋'],
      targetThickness: 2.1,
      advice: '天气凉爽，薄外套或卫衣更合适',
    };
  }
  if (temp < 26) {
    return {
      range: 'mild',
      seasons: ['spring', 'autumn', '春', '秋'],
      targetThickness: 1.7,
      advice: '温度适中，穿着自由度较高',
    };
  }
  if (temp < 32) {
    return {
      range: 'warm',
      seasons: ['summer', 'spring', '夏', '春'],
      targetThickness: 1.2,
      advice: '天气偏热，轻薄透气会更舒服',
    };
  }
  return {
    range: 'hot',
    seasons: ['summer', '夏'],
    targetThickness: 1,
    advice: '天气炎热，建议选择短袖、短下装和清爽鞋款',
  };
}

function matchesSeason(item, tempConfig) {
  const seasons = readArray(item.seasonTags);
  if (seasons.length === 0) return true;
  return seasons.some((season) => tempConfig.seasons.includes(season));
}

function matchesTemperature(item, tempConfig) {
  const thickness = getThicknessValue(item);
  if ((tempConfig.range === 'hot' || tempConfig.range === 'warm') && thickness >= 2.8) return false;
  if ((tempConfig.range === 'freezing' || tempConfig.range === 'cold') && thickness <= 1.1) return false;
  return true;
}

function groupClothes(clothes) {
  const groups = { top: [], outerwear: [], bottom: [], skirt: [], onepiece: [], shoes: [], accessory: [], other: [] };
  for (const item of clothes) {
    const category = normalizeCategory(item);
    if (category === 'top' && isOuterwear(item)) groups.outerwear.push(item);
    else if (category === 'bottom' && isSkirt(item)) groups.skirt.push(item);
    else if (groups[category]) groups[category].push(item);
    else groups.other.push(item);
  }
  return groups;
}

function generateCandidateCombos(groups) {
  const combos = [];
  if (groups.shoes.length === 0) return combos;

  for (const top of groups.top.slice(0, 6)) {
    for (const bottom of groups.bottom.slice(0, 6)) {
      for (const shoe of groups.shoes.slice(0, 4)) {
        combos.push([top, bottom, shoe]);
      }
    }
  }

  for (const top of groups.top.slice(0, 5)) {
    for (const bottom of groups.bottom.slice(0, 5)) {
      for (const coat of groups.outerwear.slice(0, 4)) {
        for (const shoe of groups.shoes.slice(0, 3)) {
          combos.push([top, bottom, coat, shoe]);
        }
      }
    }
  }

  for (const dress of groups.onepiece.slice(0, 5)) {
    for (const coat of groups.outerwear.slice(0, 4)) {
      for (const shoe of groups.shoes.slice(0, 4)) {
        combos.push([dress, coat, shoe]);
      }
    }
  }

  for (const top of groups.top.slice(0, 6)) {
    for (const skirt of groups.skirt.slice(0, 5)) {
      for (const shoe of groups.shoes.slice(0, 4)) {
        combos.push([top, skirt, shoe]);
      }
    }
  }

  return combos.slice(0, 100);
}

function scoreCandidate(itemsOrDerivedFacts, context, { includePresentation = true } = {}) {
  recordInstrumentationMetric(context.instrumentation, 'scoreCandidate');
  if (isCandidateDerivedFacts(itemsOrDerivedFacts)) {
    return scoreCandidateDerivedFacts(itemsOrDerivedFacts, context);
  }

  const items = Array.isArray(itemsOrDerivedFacts) ? itemsOrDerivedFacts : [];
  recordInstrumentationMetric(context.instrumentation, 'scoreCandidateSourceItemFlatMap');
  recordInstrumentationMetric(context.instrumentation, 'scoreCandidateNormalizeColors');
  const colors = items.flatMap((item) => normalizeColors(item));
  const styles = items.flatMap((item) => readArray(item.styleTags));
  const weatherAdaptation = scoreWeather(items, context.tempConfig);
  const colorHarmony = scoreColorHarmony(colors, context.recommendationProfile.colorPreference);
  const styleUnity = scoreStyleUnity(styles, context.recommendationProfile.styleTags);
  const sceneMatch = normalizeScore(context.sceneFitScore ?? 5);
  const freshness = scoreFreshness(items);
  const preference = scorePreference(items, styles, context.recommendationProfile);
  const warmth = scoreWarmth(items);
  const coolness = scoreCoolness(items);
  const fashion = round1((styleUnity * 0.7) + (avg(items.map((item) => Number(item.fashionScore || 0)).filter(Boolean)) || 7) * 0.3);
  const comfort = round1((weatherAdaptation * 0.7) + (coolness * 0.15) + (warmth * 0.15));
  const total = round1(
    weatherAdaptation * 0.25 +
    colorHarmony * 0.15 +
    styleUnity * 0.15 +
    sceneMatch * 0.3 +
    freshness * 0.1 +
    preference * 0.05,
  );
  const scores = sanitizeScores({
    total,
    weatherAdaptation,
    styleUnity,
    freshness,
    preference,
    fashion,
    comfort,
    warmth,
    coolness,
    sceneMatch,
    sceneFitScore: sceneMatch,
    colorHarmony,
  });

  const result = {
    matchedScene: sceneMatch > 5 ? normalizeScene(context.scene) : '',
    scores,
  };
  if (!includePresentation) return result;
  return {
    ...result,
    title: buildCanonicalTitle(items, context.scene),
    scoreExplanations: buildScoreExplanations(scores, context.tempConfig, context.scene),
    reasoning: buildFriendlyReasoning(context.scene, items, scores, context.tempConfig),
  };
}

function scoreCandidateDerivedFacts(derivedFacts, context) {
  const colors = derivedFacts.normalizedColors;
  const styles = derivedFacts.styles;
  const weatherAdaptation = scoreWeatherFromDerivedFacts(derivedFacts, context.tempConfig);
  const colorHarmony = scoreColorHarmony(colors, context.recommendationProfile.colorPreference);
  const styleUnity = scoreStyleUnity(styles, context.recommendationProfile.styleTags);
  const sceneMatch = normalizeScore(context.sceneFitScore ?? 5);
  const freshness = scoreFreshnessFromDerivedFacts(derivedFacts);
  const preference = scorePreferenceFromDerivedFacts(derivedFacts, context.recommendationProfile);
  const warmth = derivedFacts.warmth;
  const coolness = derivedFacts.coolness;
  const fashion = round1((styleUnity * 0.7) + (avg(derivedFacts.fashionScores.filter(Boolean)) || 7) * 0.3);
  const comfort = round1((weatherAdaptation * 0.7) + (coolness * 0.15) + (warmth * 0.15));
  const total = round1(
    weatherAdaptation * 0.25 +
    colorHarmony * 0.15 +
    styleUnity * 0.15 +
    sceneMatch * 0.3 +
    freshness * 0.1 +
    preference * 0.05,
  );
  const scores = sanitizeScores({
    total,
    weatherAdaptation,
    styleUnity,
    freshness,
    preference,
    fashion,
    comfort,
    warmth,
    coolness,
    sceneMatch,
    sceneFitScore: sceneMatch,
    colorHarmony,
  });

  return {
    matchedScene: sceneMatch > 5 ? normalizeScene(context.scene) : '',
    scores,
  };
}

function isCandidateDerivedFacts(value) {
  return value?.version === 'candidate-derived-facts-v2';
}

function scoreWeather(items, tempConfig) {
  const seasonScore = items.every((item) => readArray(item.seasonTags).length === 0)
    ? 7
    : round1((items.filter((item) => matchesSeason(item, tempConfig)).length / Math.max(items.length, 1)) * 10);
  const thicknessDiff = Math.abs(avg(items.map(getThicknessValue)) - tempConfig.targetThickness);
  const thicknessScore = Math.max(2, round1(10 - thicknessDiff * 2.5));
  const warmthOrCoolness = tempConfig.targetThickness >= 2 ? scoreWarmth(items) : scoreCoolness(items);
  return round1(seasonScore * 0.35 + thicknessScore * 0.35 + warmthOrCoolness * 0.3);
}

function scoreWeatherFromDerivedFacts(derivedFacts, tempConfig) {
  const seasons = derivedFacts.seasons;
  const seasonScore = seasons.every((tags) => tags.length === 0)
    ? 7
    : round1((seasons.filter((tags) => tags.some((season) => tempConfig.seasons.includes(season))).length / Math.max(seasons.length, 1)) * 10);
  const thicknessDiff = Math.abs(avg(derivedFacts.thicknesses) - tempConfig.targetThickness);
  const thicknessScore = Math.max(2, round1(10 - thicknessDiff * 2.5));
  const warmthOrCoolness = tempConfig.targetThickness >= 2 ? derivedFacts.warmth : derivedFacts.coolness;
  return round1(seasonScore * 0.35 + thicknessScore * 0.35 + warmthOrCoolness * 0.3);
}

function scoreColorHarmony(colors, preferredColors) {
  if (colors.length === 0) return 5;
  const families = colors.map((color) => classifyColor(color.hex || color.name || ''));
  const neutralCount = families.filter((family) => family === 'neutral').length;
  const nonNeutral = new Set(families.filter((family) => family !== 'neutral'));
  let score = 6;
  if (neutralCount >= 1 && nonNeutral.size <= 2) score = 9;
  else if (nonNeutral.size === 0) score = 8;
  else if (nonNeutral.size <= 2) score = 7;
  else if (nonNeutral.size >= 4) score = 4;

  const colorText = colors.map((color) => color.name).join(' ');
  if ((preferredColors || []).some((color) => colorText.includes(color))) score += 0.7;
  return Math.min(10, round1(score));
}

function scoreStyleUnity(styles, preferredStyles) {
  if (styles.length === 0) return preferredStyles.length > 0 ? 5 : 7;
  const uniqueCount = new Set(styles).size;
  const unity = uniqueCount === 1 ? 9 : uniqueCount === 2 ? 8 : uniqueCount === 3 ? 6.5 : 5;
  if (!preferredStyles.length) return unity;
  const matchRatio = styles.filter((style) => preferredStyles.includes(style)).length / Math.max(styles.length, 1);
  return round1(unity * 0.65 + (5 + matchRatio * 5) * 0.35);
}

function scoreFreshness(items) {
  const usagePenalty = avg(items.map((item) => Math.min(Number(item.usageCount || 0), 10) * 0.25));
  const recentPenalty = items.filter((item) => item.lastWornAt && isWithinDays(item.lastWornAt, 7)).length * 1.2;
  return Math.max(3, round1(9 - usagePenalty - recentPenalty));
}

function scoreFreshnessFromDerivedFacts(derivedFacts) {
  const usagePenalty = avg(derivedFacts.freshnessUsagePenalties);
  const recentPenalty = derivedFacts.lastWornAtValues
    .filter((value) => value && isWithinDays(value, 7)).length * 1.2;
  return Math.max(3, round1(9 - usagePenalty - recentPenalty));
}

function scorePreference(items, styles, profile) {
  const text = items
    .flatMap((item) => [
      item.category,
      item.subcategory,
      item.subCategory,
      item.material,
      item.customName,
      ...(item.colors || []),
      ...readArray(item.styleTags),
      ...readArray(item.sceneTags),
      ...normalizeColors(item).map((color) => color.name),
    ])
    .filter(Boolean)
    .join(' ');
  const styleMatches = styles.filter((style) => profile.styleTags.includes(style)).length;
  const colorMatches = profile.colorPreference.filter((color) => text.includes(color)).length;
  const avoidMatches = profile.avoidTags.filter((tag) => text.includes(tag)).length;
  return Math.max(1, Math.min(10, round1(6 + styleMatches * 1.2 + colorMatches * 0.8 - avoidMatches * 1.5)));
}

function scorePreferenceFromDerivedFacts(derivedFacts, profile) {
  const text = derivedFacts.preferenceText;
  const styleMatches = derivedFacts.styles.filter((style) => profile.styleTags.includes(style)).length;
  const colorMatches = profile.colorPreference.filter((color) => text.includes(color)).length;
  const avoidMatches = profile.avoidTags.filter((tag) => text.includes(tag)).length;
  return Math.max(1, Math.min(10, round1(6 + styleMatches * 1.2 + colorMatches * 0.8 - avoidMatches * 1.5)));
}

function scoreWarmth(items) {
  return Math.max(1, Math.min(10, round1(avg(items.map((item) => Number(item.warmthScore || 0) || inferWarmth(item))))));
}

function scoreCoolness(items) {
  return Math.max(1, Math.min(10, round1(avg(items.map((item) => Number(item.coolnessScore || 0) || inferCoolness(item))))));
}

function inferWarmth(item) {
  const text = `${item.thickness || ''} ${item.subcategory || ''} ${item.subCategory || ''} ${item.material || ''}`;
  let score = 5;
  if (['羽绒', '羊毛', '针织', '皮革', 'down_jacket', 'jacket', 'sweater', 'boots'].some((hint) => text.includes(hint))) score += 2.5;
  if (['短袖', '薄', 'tshirt', 'shorts', 'sandals'].some((hint) => text.includes(hint))) score -= 2;
  return score;
}

function inferCoolness(item) {
  const text = `${item.thickness || ''} ${item.subcategory || ''} ${item.subCategory || ''} ${item.material || ''}`;
  let score = 5;
  if (['棉', '麻', '丝绸', '短袖', '薄', 'tshirt', 'shirt', 'shorts', 'skirt', 'sandals'].some((hint) => text.includes(hint))) score += 2;
  if (['羽绒', '羊毛', '厚', 'down_jacket', 'jacket', 'sweater', 'boots'].some((hint) => text.includes(hint))) score -= 2;
  return score;
}

function getThicknessValue(item) {
  const warmthScore = Number(item.warmthScore || 0);
  if (warmthScore > 0) return Math.min(3, Math.max(1, warmthScore / 3.3));
  const text = `${item.thickness || ''} ${item.subcategory || ''} ${item.subCategory || ''} ${item.material || ''}`;
  if (['厚', '羽绒', '羊毛', 'down_jacket', 'sweater', 'coat'].some((hint) => text.includes(hint))) return 3;
  if (['薄', '短袖', '背心', 'tshirt', 'vest', 'shorts', 'sandals'].some((hint) => text.includes(hint))) return 1;
  return 2;
}

function buildTitle(items, scene) {
  const label = scene || '今日';
  const hasDress = items.some((item) => normalizeCategory(item) === 'onepiece');
  const hasTop = items.some((item) => normalizeCategory(item) === 'top');
  const hasBottom = items.some((item) => normalizeCategory(item) === 'bottom');
  const hasShoe = items.some((item) => normalizeCategory(item) === 'shoes');
  const isSport = label === '运动' || label === 'sport';
  const isHome = label === '居家' || label === 'home';
  const isWork = label === '上班' || label === 'work';
  const isDate = label === '约会' || label === 'date';
  const visibleFact = buildTitleVisibleFact(items);

  if (visibleFact) {
    if (isSport && hasTop && hasBottom && hasShoe) return `轻运动${visibleFact}组合`;
    if (isHome && hasDress) return hasShoe ? `居家${visibleFact}临时出门组合` : `居家${visibleFact}舒适组合`;
    if (isHome && hasTop && hasBottom) return hasShoe ? `居家${visibleFact}临时出门组合` : `居家${visibleFact}舒适组合`;
    if (isWork && hasDress) return `通勤${visibleFact}连衣裙组合`;
    if (isWork && hasTop && hasBottom) return `通勤${visibleFact}长裤组合`;
    if (isDate && hasDress) return `约会${visibleFact}连衣裙组合`;
    if (isDate && hasTop && hasBottom) return `约会${visibleFact}关系组合`;
  }

  if (isSport && hasTop && hasBottom && hasShoe) return '轻运动上衣下装组合';
  if (isHome && hasDress) return hasShoe ? '居家连衣裙外出备选' : '居家舒适连衣裙';
  if (isHome && hasTop && hasBottom) return hasShoe ? '居家兼临时出门组合' : '居家舒适上衣下装';
  if (isWork && hasDress) return '通勤连衣裙鞋型组合';
  if (isWork && hasTop && hasBottom) return '通勤上衣长裤组合';
  if (isDate && hasDress) return '约会连衣裙视觉焦点';
  if (isDate && hasTop && hasBottom) return '约会上衣下装呼应';
  if (hasDress) return `${label}连衣裙结构搭配`;
  if (hasTop && hasBottom) return `${label}上衣下装组合`;
  return `${label}完整搭配`;
}

function buildTitleVisibleFact(items) {
  const source = Array.isArray(items) ? items : [];
  const patterned = source.find((item) => /stripe|plaid|floral|print|条纹|格纹|碎花|印花/.test([
    item.patternType, item.subcategory, item.subCategory, item.customName,
  ].filter(Boolean).join(' ').toLowerCase()));
  if (patterned) return '图案焦点';
  const top = source.find((item) => normalizeCategory(item) === 'top');
  const dress = source.find((item) => normalizeCategory(item) === 'onepiece');
  const primary = top || dress;
  const text = primary ? [primary.subcategory, primary.subCategory, primary.customName, primary.category]
    .filter(Boolean).join(' ').toLowerCase() : '';
  if (/衬衫|shirt/.test(text)) return '衬衫';
  if (/针织|毛衣|knit|sweater/.test(text)) return '针织';
  if (/t恤|t-shirt|tee/.test(text)) return 'T恤';
  if (/背心|vest/.test(text)) return '背心';
  if (dress) return '连衣裙';
  const color = normalizeColors(primary || {}).map((entry) => entry?.name).find(Boolean);
  return color ? `${String(color).slice(0, 8)}配色` : '';
}

function buildScoreExplanations(scores, tempConfig, scene) {
  return [
    { dimension: 'total', score: scores.total, text: `综合评分 ${scores.total}，按天气、配色、风格、场景、新鲜感和偏好加权。` },
    { dimension: 'weatherAdaptation', score: scores.weatherAdaptation, text: `${tempConfig.advice}，天气适配 ${scores.weatherAdaptation} 分。` },
    { dimension: 'colorHarmony', score: scores.colorHarmony, text: scores.colorHarmony >= 8 ? '配色协调耐看。' : '配色可用，建议控制颜色数量。' },
    { dimension: 'styleUnity', score: scores.styleUnity, text: scores.styleUnity >= 8 ? '整体风格统一。' : '风格有混搭感。' },
    { dimension: 'sceneMatch', score: scores.sceneMatch, text: `适配${scene || '当前'}场景。` },
    { dimension: 'freshness', score: scores.freshness, text: '结合使用次数和最近穿着记录计算。' },
    { dimension: 'preference', score: scores.preference, text: '结合风格、颜色偏好和避雷标签计算。' },
  ];
}

function buildTemplateReasoning(scene, items, scores, tempConfig) {
  const names = items
    .map((item) => item.customName || item.subCategory || item.subcategory || item.category)
    .slice(0, 3)
    .join('、');
  const colorText = scores.colorHarmony >= 8 ? '配色干净' : '配色有层次';
  const temperatureText = scores.weatherAdaptation >= 8 ? '今天穿着也舒服' : tempConfig.advice;
  return `${names}，适合${scene || '日常'}；${colorText}，${temperatureText}。`;
}

function buildFriendlyReasoning(scene, items, scores, tempConfig) {
  if (!items.length) return buildTemplateReasoning(scene, items, scores, tempConfig);
  const style = getMainStyle(items);
  const sceneText = scene || '日常';
  const itemNames = items
    .map((item) => item.customName || item.subCategory || item.subcategory || item.category)
    .filter(Boolean)
    .slice(0, 2)
    .join('、');
  const opening =
    scores.sceneMatch >= 8
      ? `这套很贴合${sceneText}节奏，${style}感会显得自然又利落。`
      : `这套更偏轻松耐看的${style}感，用在${sceneText}也不突兀。`;
  const weatherText =
    scores.weatherAdaptation >= 8
      ? '厚薄和透气度都比较稳，今天穿起来会舒服一些。'
      : `${tempConfig.advice}，这套可以作为备选灵感。`;
  const colorText =
    scores.colorHarmony >= 8
      ? '配色干净，单品放在一起不会抢戏。'
      : '颜色有一点层次感，搭配时保持配饰简单会更清爽。';
  const itemText = itemNames ? `${itemNames}把整体气质撑起来，` : '';
  const variants = [
    `${itemText}${opening}${weatherText}`,
    `${opening}${colorText}`,
    `${itemText}${colorText}${weatherText}`,
  ];
  const index = Math.abs(
    signature(items.map((item) => item._id))
      .split('')
      .reduce((sum, char) => sum + char.charCodeAt(0), 0),
  ) % variants.length;
  return variants[index];
}

function normalizeWeather(weather) {
  if (!weather || typeof weather !== 'object') return null;
  const normalized = normalizeRecommendationWeather(weather, weather.mode || weather.weatherMode);
  return hasRealRecommendationWeather(normalized) ? toWeatherSnapshot(normalized) : null;
}

function normalizeCategory(item) {
  const category = item.category;
  if (resolveCategoryValues('top').includes(category)) return 'top';
  if (resolveCategoryValues('bottom').includes(category)) return 'bottom';
  if (resolveCategoryValues('onepiece').includes(category)) return 'onepiece';
  if (resolveCategoryValues('shoes').includes(category)) return 'shoes';
  if (resolveCategoryValues('accessory').includes(category)) return 'accessory';
  return 'other';
}

function isOuterwear(item) {
  const text = `${item.category || ''} ${item.subcategory || ''} ${item.subCategory || ''} ${item.customName || ''}`;
  return ['jacket', 'down_jacket', 'blazer', 'coat', 'trench', 'cardigan', '外套', '夹克', '西装', '羽绒服'].some((hint) => text.includes(hint));
}

function isSkirt(item) {
  const text = `${item.subcategory || ''} ${item.subCategory || ''} ${item.customName || ''}`;
  return text.includes('skirt') || text.includes('裙');
}

function getMainStyle(items) {
  const styles = items.flatMap((item) => readArray(item.styleTags));
  return styles.find(Boolean) || '日常';
}

function normalizeColors(item) {
  if (Array.isArray(item.colorPalette) && item.colorPalette.length > 0) return item.colorPalette;
  return readArray(item.colors).map((name) => ({ name, hex: '' }));
}

function readColorText(item) {
  if (!item) return '';
  const colors = normalizeColors(item).map((color) => color.name).filter(Boolean);
  return colors.join(' / ');
}

function classifyColor(value) {
  if (!value) return 'neutral';
  const colorName = String(value).trim().toLowerCase();
  if (/灰蓝|蓝灰|雾霾蓝|浅绿|灰绿|墨绿|steelblue|slateblue|olive|green|blue/.test(colorName)) return 'vivid';
  if (/黑|白|纯灰|中灰|深灰|浅灰|米白|米色|卡其|棕|咖|藏青|black|white|gray|grey|beige|khaki|brown|navy/.test(colorName)) return 'neutral';
  if (!value.startsWith('#') || value.length < 7) return 'vivid';

  const r = parseInt(value.slice(1, 3), 16) / 255;
  const g = parseInt(value.slice(3, 5), 16) / 255;
  const b = parseInt(value.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
  if (s < 0.15 || l < 0.15 || l > 0.85) return 'neutral';

  let h = 0;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  if (h < 60 || h >= 300) return 'warm';
  if (h >= 180 && h < 300) return 'cool';
  return 'vivid';
}

function readArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function readSnapshotStyleTags(items) {
  return uniqueStrings((items || []).flatMap((item) => String(item.style || '').split(/[,/，、\s]+/)));
}

function readStringArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : [];
}

function readString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function resolveInitialCacheMissReason({ isRefreshRequest, requestedCandidatePoolId }) {
  if (isRefreshRequest) {
    return requestedCandidatePoolId ? '' : 'refresh_without_pool_id';
  }
  return 'initial_request';
}

function mapCandidatePoolLoadReason(reason) {
  const value = readString(reason);
  if (value === 'not_found') return 'candidate_pool_missing';
  if (value === 'expired' || value === 'ttl_invalid') return 'candidate_pool_expired';
  if (value === 'user_mismatch' || value === 'identity_changed') return 'candidate_pool_identity_mismatch';
  return value || 'pool_corrupt';
}

function sameIdSet(a, b) {
  return signature(a) === signature(b);
}

function signature(ids) {
  return ids.slice().sort().join('_');
}

function overlapRatio(a, b) {
  const set = new Set(a);
  return b.filter((id) => set.has(id)).length / Math.max(b.length, 1);
}

function avg(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round1(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

function sanitizeScores(scores) {
  return {
    total: normalizeScore(scores.total),
    weatherAdaptation: normalizeScore(scores.weatherAdaptation),
    styleUnity: normalizeScore(scores.styleUnity),
    freshness: normalizeScore(scores.freshness),
    preference: normalizeScore(scores.preference),
    fashion: normalizeScore(scores.fashion),
    comfort: normalizeScore(scores.comfort),
    warmth: normalizeScore(scores.warmth),
    coolness: normalizeScore(scores.coolness),
    sceneMatch: normalizeScore(scores.sceneMatch),
    sceneFitScore: normalizeScore(scores.sceneFitScore ?? scores.sceneMatch),
    colorHarmony: normalizeScore(scores.colorHarmony),
  };
}

function normalizeScore(value) {
  const score = Number(value);
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(10, round1(score)));
}

function normalizeFiniteNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.round(number * 100) / 100;
}

function isWithinDays(dateText, days) {
  const time = new Date(dateText).getTime();
  if (Number.isNaN(time)) return false;
  return Date.now() - time <= days * 24 * 60 * 60 * 1000;
}

function pickOutfitItems(clothes, excludeSets, recommendationProfile) {
  const byCategory = (category) => clothes.filter((item) => resolveCategoryValues(category).includes(item.category));
  const combos = [
    [first(byCategory('top')), first(byCategory('bottom')), first(byCategory('shoes'))],
    [first(byCategory('onepiece')), first(byCategory('shoes')), first(byCategory('accessory'))],
    [first(byCategory('top')), first(byCategory('bottom')), first(byCategory('accessory'))],
  ]
    .map((items) => items.filter(Boolean))
    .filter((items) => items.length >= 2);

  const available = combos
    .map((items) => ({ items, score: scorePreferenceMatch(items, recommendationProfile) }))
    .sort((a, b) => b.score - a.score)
    .find(({ items }) => {
      const ids = items.map((item) => item._id).sort().join(',');
      return !excludeSets.some((set) => Array.isArray(set) && set.slice().sort().join(',') === ids);
    });

  return available ? available.items : [];
}

function first(items) {
  return items[0] || null;
}

function scorePreferenceMatch(items, profile) {
  const text = items
    .flatMap((item) => [
      item.category,
      item.subcategory,
      item.material,
      item.customName,
      ...(item.styleTags || []),
      ...(item.sceneTags || []),
      ...(item.colorPalette || []).map((color) => color.name),
    ])
    .filter(Boolean)
    .join(' ');

  let score = 0;
  score += countMatches(text, profile.styleTags) * 2;
  score += countMatches(text, profile.colorPreference) * 1.2;
  score -= countMatches(text, profile.avoidTags) * 1.5;
  score += scoreFitPreference(text, profile.fitPreference);
  // Recommendation direction only. This is not the user's gender identity
  // and must never exclude clothing; it only nudges ranking.
  score += scoreGenderPreference(text, profile.genderPreference);
  return score;
}

function scoreGenderPreference(text, preference) {
  if (preference === 'unknown' || preference === 'all') return 0;
  const maleHints = ['工装', '街头', '运动', '美式复古', '中性', '简约'];
  const femaleHints = ['甜美', '甜酷', '优雅', '法式', '韩系', '日系'];
  const neutralHints = ['中性', '极简', 'Clean Fit', '简约', '休闲'];
  const hints =
    preference === 'male_style'
      ? maleHints
      : preference === 'female_style'
        ? femaleHints
        : neutralHints;
  return hints.some((hint) => text.includes(hint)) ? 0.8 : 0;
}

function scoreFitPreference(text, preference) {
  if (preference === 'unknown') return 0;
  const hints = {
    loose: ['宽松', '休闲'],
    regular: ['合身', '简约', '通勤'],
    slim: ['修身', '优雅'],
    oversize: ['Oversize', '宽松', '街头'],
  };
  return (hints[preference] || []).some((hint) => text.includes(hint)) ? 0.6 : 0;
}

function countMatches(text, tags) {
  return (tags || []).filter((tag) => text.includes(tag)).length;
}

function readEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function toOutfit(item, clothes) {
  const today = new Date().toISOString().slice(0, 10);
  const clothingIds = item.clothingIds || [];
  const clothesMap = new Map((clothes || []).map((clothing) => [clothing._id, clothing]));
  const snapshotMap = new Map(normalizeSnapshotItems(item.snapshotItems).map((snapshot) => [snapshot.itemId, snapshot]));
  const snapshotItems = clothingIds.map((id) => snapshotFromClothing(clothesMap.get(id), snapshotMap.get(id), id));
  const deletedItemCount = snapshotItems.filter((snapshot) => snapshot.isDeleted || !clothesMap.has(snapshot.itemId)).length;
  const incomplete = Boolean(item.incomplete) || deletedItemCount > 0;

  return {
    id: item._id,
    outfitId: item.outfitId || item._id,
    userId: item._openid,
    title: item.title,
    userTitle: readTitle(item.userTitle) || undefined,
    displayTitle: getDisplayTitle(item, `${item.scene || '今日'}搭配`),
    clothingIds,
    outfitKey: item.outfitKey || getOutfitKey(clothingIds),
    snapshotItems,
    incomplete,
    deletedItemCount,
    items: snapshotItems.map((snapshot) => {
      const clothing = clothesMap.get(snapshot.itemId);
      const displayImageUrl = getDisplayImage(clothing) || snapshot.displayImageUrl || snapshot.imageUrl || '';
      const thumbnailUrl = getThumbnailImage(clothing) || snapshot.thumbnailUrl || displayImageUrl;
      return {
        clothingId: snapshot.itemId,
        category: clothing?.category || snapshot.category || 'other',
        subcategory: clothing?.subcategory || snapshot.name,
        imageUrl: clothing?.imageUrl || snapshot.imageUrl || displayImageUrl || thumbnailUrl,
        displayImageUrl,
        thumbnailUrl,
        colorPalette: clothing?.colorPalette || [],
        isDeleted: Boolean(snapshot.isDeleted || !clothing),
        ...pickCopyEvidenceSnapshotFields(clothing, snapshot),
      };
    }),
    scene: item.scene,
    targetDate: item.targetDate,
    timeOfDay: item.timeOfDay,
    weatherSnapshot: item.weatherSnapshot || item.weather,
    weatherMode: item.weatherMode || ((item.weatherSnapshot || item.weather) ? 'live' : 'unavailable'),
    eligibility: item.eligibility,
    eligibilityReason: cloneEligibilityReason(item.eligibilityReason),
    scores: sanitizeScores(item.scores || {}),
    aestheticEvaluation: normalizeAestheticEvaluationForStorage(item.aestheticEvaluation),
    scoreExplanations: item.scoreExplanations || [],
    generationType: item.generationType || 'auto',
    sourceItemId: item.sourceItemId,
    source: item.source || 'recommend',
    presentationPlan: item.presentationPlan,
    isFavorite: Boolean(item.isFavorite),
    favoriteOutfitId: item.favoriteOutfitId || undefined,
    favoritedAt: item.favoritedAt || undefined,
    wornAt: item.wornAt || undefined,
    wornDate: item.wornDate || undefined,
    isWornToday: Boolean(item.isWornToday) || item.wornDate === today,
    todayHistoryId: item.todayHistoryId || undefined,
    historyId: item.historyId || undefined,
    lastWornAt: item.lastWornAt || item.wornAt || undefined,
    recommendationBatchId: item.recommendationBatchId || undefined,
    generatedAt: item.generatedAt || undefined,
    styleTags: readStringArray(item.styleTags).length ? readStringArray(item.styleTags) : [],
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    reason: item.reason || item.reasoning,
    reasoning: item.reasoning || item.reason,
    reasonVersion: item.reasonVersion,
    ...pickRecommendationCopyContractFields(item),
    ...pickOutfitStoryFields(item),
    ...mapAiReviewAtBoundary(item, (value) => normalizeRecommendationAiComment(value, item)),
  };
}

function normalizeUserTitleInput(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateUserTitle(value) {
  if (!value) return;
  if (Array.from(value).length > 20) {
    throw new Error('穿搭名称最多 20 个字');
  }
}

function readTitle(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function getDisplayTitle(outfit, fallback) {
  return readTitle(outfit?.displayTitle) || readTitle(outfit?.userTitle) || readTitle(outfit?.title) || fallback;
}

function resolveCategoryValues(category) {
  const map = {
    top: ['top', '上衣', '外套'],
    bottom: ['bottom', '裤子', '裙子'],
    onepiece: ['onepiece', '连衣裙'],
    shoes: ['shoes', '鞋子'],
    accessory: ['accessory', '包', '帽子', '配饰'],
    other: ['other', '其他'],
  };
  return map[category] || [category];
}

function getDisplayImage(item) {
  if (!item) return '';
  return item.displayImageUrl
    || item.cleanImageUrl
    || item.aiSegmentImageUrl
    || item.cropImageUrl
    || item.croppedImageUrl
    || item.imageUrl
    || item.originalImageUrl
    || '';
}

function getThumbnailImage(item) {
  if (!item) return '';
  return item.thumbnailUrl || item.thumbImageUrl || getDisplayImage(item);
}

function resolveHomeLightDisplayImage(item) {
  if (!item) return '';
  return item.thumbnailUrl || item.thumbImageUrl || getDisplayImage(item);
}

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

function fail(error) {
  const errorCode = error && (error.businessCode || error.aiReviewCode);
  const data = errorCode ? { errorCode } : null;
  if (errorCode === 'OUTFIT_REFERENCE_WRITE_FAILED' && data) {
    data.debug = {
      outfitReferenceWriteFailure: getSafeOutfitReferenceCause(error.cause),
    };
  }
  return {
    code: 1,
    data,
    message: error && error.message ? error.message : 'unknown error',
  };
}

function createBusinessError(code, message) {
  const error = new Error(message);
  error.businessCode = code;
  return error;
}

if (process.env.NODE_ENV === 'test') {
  exports.__test = {
    PRESENTATION_FACT_MODEL_BUILD,
    buildOutfitSaveData,
    buildOutfitReferenceUpdatePayload,
    buildSnapshotRecordData,
    buildAiReviewGeneratingData,
    buildAiReviewReadyDocument,
    buildAiReviewStoredDocument,
    alignAiCommentSourceWithRequestedPresentation,
    canonicalizeAiCommentSource,
    createRecommendationSceneContract,
    createRecommendationDiagnostics,
    recordRecommendationStage,
    recordNarrativePlansReady,
    emitRecommendationServerDone,
    recordServerPhase,
    measureCanonicalBatchInput,
    measureHomeLightMaterialization,
    measurePlannedHomeLightMaterialization,
    buildPresentationEvidence,
    generateCandidatePoolRecommendations,
    materializeRecommendationCanonicalCopyV2,
    normalizeOutfitPayload,
    persistCanonicalCopyMaterialization,
    generateRuleRecommendations,
    buildSceneEvidenceAcceptanceDiagnostics,
    buildRankingScore,
    scoreCandidate,
    hasEvidenceAuthorizedEligibility,
    assertEligibilityReasons,
    toEligibilityReasonDiagnostic,
    toTempOutfit,
    toOutfit,
    toSnapshotOutfit,
    projectSavedOutfitListItem,
    runOutfitReferenceTransaction,
    serializeOutfitReferenceCause,
    getSafeOutfitReferenceCause,
    fail,
    ok,
    isQaAuditEnabled: isRecommendationQaAuditEnabled,
    validateCandidatePoolAvailability,
    resolveInitialCacheMissReason,
    mapCandidatePoolLoadReason,
    resolveEnrichedTitleState,
    buildRecommendationV2TodayReason,
    generateRecommendationV2,
    resolveHomeLightDisplayImage,
    normalizeGenerateOutfitEvent,
    recordStatusQueryDiagnostic,
    runProductionRecommendationRuntime,
    computeProductionRecommendationCore,
    createCandidatePoolCacheFillPlan,
    decideCandidatePoolCacheFill,
    resolveCandidatePoolCachePolicyInput,
  };
}

function projectSnapshotItemsForCardPreparation(items) {
  return (Array.isArray(items) ? items : []).map((item) => ({ itemId: item.itemId, name: item.name, category: item.category, color: item.color, imageUrl: item.imageUrl, displayImageUrl: item.displayImageUrl, thumbnailUrl: item.thumbnailUrl, isDeleted: Boolean(item.isDeleted) }));
}
