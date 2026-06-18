import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';

const Overview = lazy(() => import('./routes/Overview'));
const Pedidos = lazy(() => import('./routes/Pedidos'));
const NuevoPedido = lazy(() => import('./routes/NuevoPedido'));
const Triaje = lazy(() => import('./routes/Triaje'));
const Kanban = lazy(() => import('./routes/Kanban'));
const Validaciones = lazy(() => import('./routes/Validaciones'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Overview />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="pedidos/nuevo" element={<NuevoPedido />} />
          <Route path="triaje" element={<Triaje />} />
          <Route path="kanban" element={<Kanban />} />
          <Route path="validaciones" element={<Validaciones />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
