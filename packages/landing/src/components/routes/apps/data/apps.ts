import { Tool } from '@/components/atoms';
import type { IconType } from 'react-icons';
import {
  PiCodeSimple,
  PiFileText,
  PiGlobe,
  PiKey,
  PiMoon,
  PiNotePencil,
  PiQuestion,
  PiSparkle,
} from 'react-icons/pi';
import appsJson from './apps.json';

export interface AppItem {
  label: string;
  description: string;
  icon: IconType;
  toolId: string;
}

export interface AppSection {
  id: string;
  label: string;
  items: AppItem[];
}

interface BookmarkJsonItem {
  label: string;
  description: string;
  icon: string;
  badge?: string;
  href: string;
}

interface AppJsonItem {
  label: string;
  description: string;
  icon: string;
  sectionId: string;
  toolId: string;
}

type JsonItem = BookmarkJsonItem | AppJsonItem;
type JsonSection = (typeof appsJson)[number];

const isAppItem = (item: JsonItem): item is AppJsonItem =>
  (item as AppJsonItem).sectionId !== undefined && (item as AppJsonItem).toolId !== undefined;

const ICON_BY_NAME: Record<string, IconType> = {
  PiCodeSimple,
  PiFileText,
  PiGlobe,
  PiKey,
  PiMoon,
  PiNotePencil,
  PiQuestion,
  PiSparkle,
};

const resolveIcon = (name: string): IconType => {
  const icon = ICON_BY_NAME[name];
  if (!icon) {
    throw new Error(`Unknown icon: ${name}`);
  }
  return icon;
};

const toBookmarkTool = (item: BookmarkJsonItem): Tool => ({
  label: item.label,
  description: item.description,
  href: item.href,
  icon: resolveIcon(item.icon),
  ...(item.badge ? { badge: item.badge } : {}),
});

export const APP_SECTIONS: AppSection[] = appsJson
  .filter((section) => section.id)
  .map((section) => ({
    id: section.id as string,
    label: section.label,
    items: section.items.filter(isAppItem).map((t) => ({
      label: t.label,
      description: t.description,
      icon: resolveIcon(t.icon),
      toolId: t.toolId,
    })),
  }));

export const getAppSections = (): {
  id: string;
  label: string;
  items: Tool[];
}[] =>
  APP_SECTIONS.map(({ id, label, items }) => ({
    id,
    label,
    items: items.map((t) => ({
      label: t.label,
      description: t.description,
      icon: t.icon,
      href: `/apps/${id}/${t.toolId}`,
    })),
  }));

export const getHomeSections = (): {
  label: string;
  items: Tool[];
}[] =>
  appsJson.map((section: JsonSection) => ({
    label: section.label,
    items: section.items.map((item) =>
      isAppItem(item)
        ? {
            label: item.label,
            description: item.description,
            icon: resolveIcon(item.icon),
            href: `/apps/${item.sectionId}/${item.toolId}`,
          }
        : toBookmarkTool(item),
    ),
  }));
