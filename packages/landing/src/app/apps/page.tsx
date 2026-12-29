'use client';

import { AppsStoreTemplate } from '@/components/templates/app/AppsStoreTemplate';
import { getHomeSections } from '@/components/routes/apps/data/apps';

const sections = getHomeSections();

const AppsPage = () => <AppsStoreTemplate title='Apps' sections={sections} />;

export default AppsPage;
