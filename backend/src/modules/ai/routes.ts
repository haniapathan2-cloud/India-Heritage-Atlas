import { Router } from 'express';
import {
  LANG_VALUES,
  REGION_FILTER_VALUES,
  STAY_TIER_VALUES,
  type LangCode,
  type RegionFilter,
  type StayTier,
} from '../../common/domain.js';
import { BadRequestError, NotFoundError, ServiceUnavailableError } from '../../common/errors.js';
import { sendSuccess } from '../../common/response.js';
import type { DatabaseClient } from '../../database/connection.js';
import { findDestinationById, queryDestinations } from '../destinations/repository.js';
import { listStaysForDestination, queryStays } from '../stays/repository.js';
import type { AiClient } from './client.js';

export interface AiRouterDeps {
  database: DatabaseClient;
  aiClient: AiClient | null;
  geminiModel: string;
}

const LANG_LABEL: Record<LangCode, string> = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  ta: 'Tamil',
  fr: 'French',
};

export function createAiRouter(deps: AiRouterDeps): Router {
  const router = Router();

  const requireAiClient = (): AiClient => {
    if (!deps.aiClient) {
      throw new ServiceUnavailableError(
        'Gemini AI guide is not configured. Set GEMINI_API_KEY in the backend environment.',
        'AI_NOT_CONFIGURED',
      );
    }
    return deps.aiClient;
  };

  router.get('/status', (_req, res) => {
    sendSuccess(res, 200, {
      configured: deps.aiClient !== null,
      model: deps.aiClient?.model ?? deps.geminiModel,
    });
  });

  router.post('/guide', async (req, res, next) => {
    try {
      const client = requireAiClient();
      const body = (req.body ?? {}) as Record<string, unknown>;
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
      const lang = (typeof body.lang === 'string' ? body.lang : 'en') as LangCode;

      if (question.length < 3 || question.length > 1000) {
        throw new BadRequestError('question must be between 3 and 1000 characters');
      }
      if (!LANG_VALUES.includes(lang)) {
        throw new BadRequestError(`lang must be one of ${LANG_VALUES.join(', ')}`);
      }

      const db = deps.database.getDb();
      let contextBlock = 'No specific destination selected; answer using India Heritage Atlas context.';
      let siteName: string | null = null;

      if (siteId) {
        const site = findDestinationById(db, siteId);
        if (!site) {
          throw new NotFoundError(`Destination not found: ${siteId}`);
        }
        siteName = site.name;
        const nearbyStays = listStaysForDestination(db, site.id);
        contextBlock = [
          `Destination: ${site.name} (${site.city}, ${site.state} — ${site.region})`,
          `Category: ${site.category} | Crowd: ${site.crowd} | Suggested Hours: ${site.hours} | Best Season: ${site.season}`,
          `Summary: ${site.summary}`,
          `History: ${site.historyDetail}`,
          `Timings: ${site.timings} | Closed On: ${site.closedOn} | Fees: ${site.fees}`,
          `Connectivity: Airport ${site.airport}; Rail ${site.rail}; ${site.howToReach}`,
          `Cuisine: ${site.cuisine} | Food spots: ${site.foodSpots}`,
          `Etiquette: ${site.etiquette}`,
          nearbyStays.length > 0
            ? `Nearby stays: ${nearbyStays.map((s) => `${s.name} (${s.tier}, ₹${s.price}/night)`).join('; ')}`
            : 'Nearby stays: none listed',
        ].join('\n');
      }

      const result = await client.generate({
        systemInstruction: `You are a concise, accurate heritage travel guide for India Heritage Atlas. Respond in ${LANG_LABEL[lang]}. Ground answers in the supplied destination data and remind travelers to verify live timings and fees when relevant.`,
        input: `${contextBlock}\n\nTraveler Question: ${question}`,
      });

      sendSuccess(res, 200, {
        answer: result.text,
        model: result.model,
        siteId: siteId ?? null,
        siteName,
        lang,
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/itinerary-suggest', async (req, res, next) => {
    try {
      const client = requireAiClient();
      const body = (req.body ?? {}) as Record<string, unknown>;
      const region = (typeof body.region === 'string' ? body.region : 'All') as RegionFilter;
      const days = body.days !== undefined ? Number(body.days) : 3;
      const travelers = body.travelers !== undefined ? Number(body.travelers) : 2;
      const tier = (typeof body.tier === 'string' ? body.tier : 'Mid-Range') as StayTier;
      const interests = typeof body.interests === 'string' ? body.interests.trim().slice(0, 300) : '';

      if (!REGION_FILTER_VALUES.includes(region)) {
        throw new BadRequestError(`Invalid region: ${region}`);
      }
      if (!Number.isInteger(days) || days < 1 || days > 3) {
        throw new BadRequestError('days must be 1, 2, or 3');
      }
      if (!Number.isInteger(travelers) || travelers < 1 || travelers > 10) {
        throw new BadRequestError('travelers must be an integer between 1 and 10');
      }
      if (!STAY_TIER_VALUES.includes(tier)) {
        throw new BadRequestError(`tier must be one of ${STAY_TIER_VALUES.join(', ')}`);
      }

      const db = deps.database.getDb();
      const destinations = queryDestinations(db, { region }).items;
      const stays = queryStays(db, { region, tier }).items;

      const catalogSummary = destinations
        .map((d) => `- ${d.id}: ${d.name} (${d.city}, ${d.state}, ${d.hours}h, ${d.crowd} crowd, closed: ${d.closedOn})`)
        .join('\n');
      const staysSummary = stays
        .map((s) => `- ${s.id}: ${s.name} (${s.location}, ₹${s.price}/night, near ${s.nearSite})`)
        .join('\n');

      const result = await client.generate({
        systemInstruction:
          'You are a practical trip planner for India Heritage Atlas. Suggest realistic Morning/Afternoon/Evening itineraries using ONLY destinations and stays from the provided catalog. Flag weekly closure days when relevant.',
        input: [
          `Region: ${region} | Days: ${days} | Travelers: ${travelers} | Tier: ${tier}`,
          interests ? `Interests: ${interests}` : 'Interests: balanced heritage and culture',
          '',
          'Catalog Destinations:',
          catalogSummary || '(none)',
          '',
          'Catalog Stays:',
          staysSummary || '(none)',
        ].join('\n'),
      });

      sendSuccess(res, 200, {
        suggestion: result.text,
        model: result.model,
        region,
        days,
        travelers,
        tier,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
