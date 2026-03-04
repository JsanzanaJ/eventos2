import { ExploreTabs } from '@/components/features/explore-tabs';

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Eventos cerca tuyo</h1>
      <p className="text-sm text-slate-600">Busca en esta zona, filtra y descubre panoramas en segundos.</p>
      <ExploreTabs />
    </div>
  );
}
