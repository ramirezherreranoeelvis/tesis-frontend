import { ESTADOS_CUENTA, ROLES } from '@/shared/constantes'
import type { FiltroCuentas } from '../service/accesosService'

export function FiltrosCuentas({ filtro, alFiltrar }: { filtro: FiltroCuentas; alFiltrar: (f: FiltroCuentas) => void }) {
  return <div className="filtros">
    <label className="campo">Buscar<input type="search" value={filtro.busca} placeholder="Nombre o usuario" onChange={e => alFiltrar({ ...filtro, busca: e.target.value })} /></label>
    <label className="campo corto">Perfil<select value={filtro.rol} onChange={e => alFiltrar({ ...filtro, rol: e.target.value as FiltroCuentas['rol'] })}>
      <option value="todos">Todos</option>{Object.entries(ROLES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    <label className="campo corto">Estado<select value={filtro.estado} onChange={e => alFiltrar({ ...filtro, estado: e.target.value as FiltroCuentas['estado'] })}>
      <option value="todos">Todos</option>{Object.entries(ESTADOS_CUENTA).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label></div>
}
