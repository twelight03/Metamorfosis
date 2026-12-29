import type { InsectModel } from './builders/kit';
import { buildMonarchButterfly } from './builders/monarch-butterfly';
import { buildMonarchButterflyEgg } from './builders/stages/monarch-butterfly-egg';
import { buildMonarchButterflyLarva } from './builders/stages/monarch-butterfly-larva';
import { buildMonarchButterflyPupa } from './builders/stages/monarch-butterfly-pupa';
import { buildSwallowtail } from './builders/swallowtail';
import { buildSwallowtailEgg } from './builders/stages/swallowtail-egg';
import { buildSwallowtailLarva } from './builders/stages/swallowtail-larva';
import { buildSwallowtailPupa } from './builders/stages/swallowtail-pupa';
import { buildHoneybee } from './builders/honeybee';
import { buildHoneybeeEgg } from './builders/stages/honeybee-egg';
import { buildHoneybeeLarva } from './builders/stages/honeybee-larva';
import { buildHoneybeePupa } from './builders/stages/honeybee-pupa';
import { buildLadybird } from './builders/ladybird';
import { buildLadybirdEgg } from './builders/stages/ladybird-egg';
import { buildLadybirdLarva } from './builders/stages/ladybird-larva';
import { buildLadybirdPupa } from './builders/stages/ladybird-pupa';
import { buildRhinocerosBeetle } from './builders/rhinoceros-beetle';
import { buildRhinocerosBeetleEgg } from './builders/stages/rhinoceros-beetle-egg';
import { buildRhinocerosBeetleLarva } from './builders/stages/rhinoceros-beetle-larva';
import { buildRhinocerosBeetlePupa } from './builders/stages/rhinoceros-beetle-pupa';
import { buildDragonfly } from './builders/dragonfly';
import { buildDragonflyEgg } from './builders/stages/dragonfly-egg';
import { buildDragonflyNymph } from './builders/stages/dragonfly-nymph';
import { buildMantis } from './builders/mantis';
import { buildMantisEgg } from './builders/stages/mantis-egg';
import { buildMantisNymph } from './builders/stages/mantis-nymph';
import { buildCockroach } from './builders/cockroach';
import { buildCockroachEgg } from './builders/stages/cockroach-egg';
import { buildCockroachNymph } from './builders/stages/cockroach-nymph';
import { buildLocust } from './builders/locust';
import { buildLocustEgg } from './builders/stages/locust-egg';
import { buildLocustNymph } from './builders/stages/locust-nymph';
import {
  buildFrogAdult,
  buildFrogEgg,
  buildFrogTadpole,
  buildFrogTadpoleLegs,
  buildFrogYoung,
} from './builders/frog';
import { createModelCache, type ModelLease } from './modelCache';

export type AnimalId =
  | 'monarch-butterfly'
  | 'swallowtail'
  | 'frog'
  | 'honeybee'
  | 'ladybird'
  | 'rhinoceros-beetle'
  | 'dragonfly'
  | 'mantis'
  | 'locust'
  | 'cockroach';

type BuilderFn = () => InsectModel;

const BUILDERS: Record<string, BuilderFn> = {
  'monarch-butterfly:egg': buildMonarchButterflyEgg,
  'monarch-butterfly:larva': buildMonarchButterflyLarva,
  'monarch-butterfly:pupa': buildMonarchButterflyPupa,
  'monarch-butterfly:adult': buildMonarchButterfly,

  'swallowtail:egg': buildSwallowtailEgg,
  'swallowtail:larva': buildSwallowtailLarva,
  'swallowtail:pupa': buildSwallowtailPupa,
  'swallowtail:adult': buildSwallowtail,

  'frog:egg': buildFrogEgg,
  'frog:tadpole': buildFrogTadpole,
  'frog:tadpole-legs': buildFrogTadpoleLegs,
  'frog:froglet': buildFrogYoung,
  'frog:adult': buildFrogAdult,

  'honeybee:egg': buildHoneybeeEgg,
  'honeybee:larva': buildHoneybeeLarva,
  'honeybee:pupa': buildHoneybeePupa,
  'honeybee:adult': buildHoneybee,

  'ladybird:egg': buildLadybirdEgg,
  'ladybird:larva': buildLadybirdLarva,
  'ladybird:pupa': buildLadybirdPupa,
  'ladybird:adult': buildLadybird,

  'rhinoceros-beetle:egg': buildRhinocerosBeetleEgg,
  'rhinoceros-beetle:larva': buildRhinocerosBeetleLarva,
  'rhinoceros-beetle:pupa': buildRhinocerosBeetlePupa,
  'rhinoceros-beetle:adult': buildRhinocerosBeetle,

  'dragonfly:egg': buildDragonflyEgg,
  'dragonfly:nymph': buildDragonflyNymph,
  'dragonfly:adult': buildDragonfly,

  'mantis:egg': buildMantisEgg,
  'mantis:nymph': buildMantisNymph,
  'mantis:adult': buildMantis,

  'locust:egg': buildLocustEgg,
  'locust:nymph': buildLocustNymph,
  'locust:adult': buildLocust,

  'cockroach:egg': buildCockroachEgg,
  'cockroach:nymph': buildCockroachNymph,
  'cockroach:adult': buildCockroach,
};

const animalModelCache = createModelCache(18);

export function acquireAnimalStageModel(animalId: AnimalId, stageId: string): ModelLease {
  const key = `${animalId}:${stageId}`;
  const builder = BUILDERS[key];
  if (!builder) {
    return {
      promise: Promise.reject(new Error(`Model 3D untuk ${key} tidak ditemukan`)),
      release: () => {},
    };
  }
  return animalModelCache.acquire(key, () => Promise.resolve(builder()));
}
