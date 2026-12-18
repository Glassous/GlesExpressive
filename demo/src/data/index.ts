import type { ComponentDocData } from './types';
import { docsActions } from './docs-actions';
import { docsDatetime } from './docs-datetime';
import { docsNavigation } from './docs-navigation';
import { docsContainers } from './docs-containers';
import { docsOther1 } from './docs-other1';
import { docsOther2 } from './docs-other2';

export const docsMap: Record<string, ComponentDocData> = {
  ...docsActions,
  ...docsDatetime,
  ...docsNavigation,
  ...docsContainers,
  ...docsOther1,
  ...docsOther2,
};

export type { ComponentDocData } from './types';
