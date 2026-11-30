import { createFileRoute } from '@tanstack/react-router';
import TeamPage from '@/components/team/team-page';

export const Route = createFileRoute('/team')({
  head: () => ({ meta: [
    { title: 'Nempo Team — Ruang Kerja Bersama' },
    { name: 'description', content: 'Masuk ke ruang kerja bersama seluruh Nempo Team menggunakan password.' },
    { property: 'og:title', content: 'Nempo Team — Ruang Kerja Bersama' },
    { property: 'og:description', content: 'Ruang kerja bersama seluruh Nempo Team.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: TeamPage,
});